import {
  GetCommand,
  PutCommand,
  DeleteCommand,
  QueryCommand,
  ScanCommand,
  type QueryCommandInput,
  type ScanCommandInput,
} from "@aws-sdk/lib-dynamodb";
import { docClient } from "../config/aws";
import { TABLES } from "../db/tables";
import type {
  Product,
  ProductRecord,
  ProductStatus,
  ProductStatusFilter,
} from "../types/entities";

export type { Product, ProductRecord, ProductStatus, ProductStatusFilter };

export interface ListProductsQuery {
  setor?: string;
  turno?: string;
  categoria?: string;
  status?: ProductStatusFilter;
  search?: string;
  limit?: number;
  cursor?: string;
}

function normalizeProductRecord(raw: Record<string, any>): ProductRecord {
  return {
    ...(raw as ProductRecord),
    unidade: raw.unidade || "un",
  };
}

function encodeCursor(key?: Record<string, any>): string | null {
  if (!key) return null;
  return Buffer.from(JSON.stringify(key)).toString("base64");
}

function decodeCursor(cursor?: string): Record<string, any> | undefined {
  if (!cursor) return undefined;
  try {
    return JSON.parse(Buffer.from(cursor, "base64").toString("utf-8"));
  } catch {
    return undefined;
  }
}

export async function findBySku(sku: string): Promise<ProductRecord | null> {
  const result = await docClient.send(
    new GetCommand({
      TableName: TABLES.products,
      Key: { sku },
    })
  );

  if (!result.Item) return null;
  return normalizeProductRecord(result.Item);
}

export async function create(product: ProductRecord): Promise<ProductRecord> {
  const item: ProductRecord = {
    ...product,
    unidade: product.unidade || "un",
  };
  await docClient.send(
    new PutCommand({
      TableName: TABLES.products,
      Item: item,
      ConditionExpression: "attribute_not_exists(sku)",
    })
  );

  return item;
}

export async function update(product: ProductRecord): Promise<ProductRecord> {
  const item: ProductRecord = {
    ...product,
    unidade: product.unidade || "un",
  };
  await docClient.send(
    new PutCommand({
      TableName: TABLES.products,
      Item: item,
      ConditionExpression: "attribute_exists(sku)",
    })
  );

  return item;
}

export async function deleteBySku(sku: string): Promise<void> {
  await docClient.send(
    new DeleteCommand({
      TableName: TABLES.products,
      Key: { sku },
      ConditionExpression: "attribute_exists(sku)",
    })
  );
}

export async function list(
  params: ListProductsQuery
): Promise<{ items: ProductRecord[]; nextCursor: string | null }> {
  const limit = Math.min(Math.max(params.limit || 20, 1), 100);
  const exclusiveStartKey = decodeCursor(params.cursor);

  const filterExpressions: string[] = [];
  const expressionNames: Record<string, string> = {};
  const expressionValues: Record<string, any> = {};

  let useGsi: { name: string; keyField: string; keyValue: string } | null = null;

  if (params.status && params.status !== "ABAIXO_MINIMO") {
    useGsi = { name: "status-index", keyField: "status", keyValue: params.status };
  } else if (params.categoria) {
    useGsi = { name: "categoria-index", keyField: "categoria", keyValue: params.categoria };
  } else if (params.turno) {
    useGsi = { name: "turno-index", keyField: "turno", keyValue: params.turno };
  }

  if (params.setor) {
    filterExpressions.push("#setor = :setor");
    expressionNames["#setor"] = "setor";
    expressionValues[":setor"] = params.setor;
  }

  if (params.status === "ABAIXO_MINIMO") {
    filterExpressions.push("(#status = :statusBaixo OR #status = :statusCritico)");
    expressionNames["#status"] = "status";
    expressionValues[":statusBaixo"] = "Baixo";
    expressionValues[":statusCritico"] = "Crítico";
  } else if (params.status && useGsi?.keyField !== "status") {
    filterExpressions.push("#status = :status");
    expressionNames["#status"] = "status";
    expressionValues[":status"] = params.status;
  }

  if (params.categoria && useGsi?.keyField !== "categoria") {
    filterExpressions.push("#categoria = :categoria");
    expressionNames["#categoria"] = "categoria";
    expressionValues[":categoria"] = params.categoria;
  }

  if (params.turno && useGsi?.keyField !== "turno") {
    filterExpressions.push("#turno = :turno");
    expressionNames["#turno"] = "turno";
    expressionValues[":turno"] = params.turno;
  }

  if (params.search && params.search.trim()) {
    filterExpressions.push("(contains(#nome, :search) or contains(#sku, :search))");
    expressionNames["#nome"] = "nome";
    expressionNames["#sku"] = "sku";
    expressionValues[":search"] = params.search.trim();
  }

  const filterExpression = filterExpressions.length > 0 ? filterExpressions.join(" AND ") : undefined;

  let items: ProductRecord[] = [];
  let lastKey: Record<string, any> | undefined = undefined;

  if (useGsi) {
    expressionNames[`#${useGsi.keyField}`] = useGsi.keyField;
    expressionValues[`:${useGsi.keyField}`] = useGsi.keyValue;

    const queryInput: QueryCommandInput = {
      TableName: TABLES.products,
      IndexName: useGsi.name,
      KeyConditionExpression: `#${useGsi.keyField} = :${useGsi.keyField}`,
      ExpressionAttributeNames: expressionNames,
      ExpressionAttributeValues: expressionValues,
      Limit: limit,
      ExclusiveStartKey: exclusiveStartKey,
      ScanIndexForward: false,
    };

    if (filterExpression) {
      queryInput.FilterExpression = filterExpression;
    }

    const result = await docClient.send(new QueryCommand(queryInput));
    items = (result.Items || []).map(normalizeProductRecord);
    lastKey = result.LastEvaluatedKey;
  } else {
    const scanInput: ScanCommandInput = {
      TableName: TABLES.products,
      Limit: limit,
      ExclusiveStartKey: exclusiveStartKey,
    };

    if (filterExpression) {
      scanInput.FilterExpression = filterExpression;
      scanInput.ExpressionAttributeNames = expressionNames;
      scanInput.ExpressionAttributeValues = expressionValues;
    }

    const result = await docClient.send(new ScanCommand(scanInput));
    items = (result.Items || []).map(normalizeProductRecord);
    lastKey = result.LastEvaluatedKey;
  }

  return {
    items,
    nextCursor: encodeCursor(lastKey),
  };
}

export async function scanAll(filters?: {
  setor?: string;
  turno?: string;
  categoria?: string;
  status?: ProductStatusFilter;
}): Promise<ProductRecord[]> {
  const items: ProductRecord[] = [];
  let exclusiveStartKey: Record<string, any> | undefined = undefined;

  const filterExpressions: string[] = [];
  const expressionNames: Record<string, string> = {};
  const expressionValues: Record<string, any> = {};

  if (filters?.setor) {
    filterExpressions.push("#setor = :setor");
    expressionNames["#setor"] = "setor";
    expressionValues[":setor"] = filters.setor;
  }

  if (filters?.turno) {
    filterExpressions.push("#turno = :turno");
    expressionNames["#turno"] = "turno";
    expressionValues[":turno"] = filters.turno;
  }

  if (filters?.categoria) {
    filterExpressions.push("#categoria = :categoria");
    expressionNames["#categoria"] = "categoria";
    expressionValues[":categoria"] = filters.categoria;
  }

  if (filters?.status === "ABAIXO_MINIMO") {
    filterExpressions.push("(#status = :statusBaixo OR #status = :statusCritico)");
    expressionNames["#status"] = "status";
    expressionValues[":statusBaixo"] = "Baixo";
    expressionValues[":statusCritico"] = "Crítico";
  } else if (filters?.status) {
    filterExpressions.push("#status = :status");
    expressionNames["#status"] = "status";
    expressionValues[":status"] = filters.status;
  }

  const filterExpression = filterExpressions.length > 0 ? filterExpressions.join(" AND ") : undefined;

  do {
    const scanInput: ScanCommandInput = {
      TableName: TABLES.products,
      ExclusiveStartKey: exclusiveStartKey,
    };

    if (filterExpression) {
      scanInput.FilterExpression = filterExpression;
      scanInput.ExpressionAttributeNames = expressionNames;
      scanInput.ExpressionAttributeValues = expressionValues;
    }

    const result = await docClient.send(new ScanCommand(scanInput));
    if (result.Items) {
      items.push(...result.Items.map(normalizeProductRecord));
    }
    exclusiveStartKey = result.LastEvaluatedKey;
  } while (exclusiveStartKey);

  return items;
}
