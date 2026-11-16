import {
  PutCommand,
  QueryCommand,
  ScanCommand,
  type QueryCommandInput,
  type ScanCommandInput,
} from "@aws-sdk/lib-dynamodb";
import { docClient } from "../config/aws";
import { TABLES } from "../db/tables";
import type {
  Movement,
  MovementRecord,
  MovementType,
  IsoDateString,
} from "../types/entities";

export type { Movement, MovementRecord, MovementType };

export interface ListMovementsQuery {
  sku?: string;
  search?: string;
  tipo?: MovementType;
  usuarioId?: string;
  fornecedor?: string;
  fabricante?: string;
  dataInicio?: IsoDateString;
  dataFim?: IsoDateString;
  limit?: number;
  cursor?: string;
}

interface CursorPayload {
  lastDataHoraId: string;
}

function encodeCursor(payload?: CursorPayload | null): string | null {
  if (!payload) return null;
  return Buffer.from(JSON.stringify(payload)).toString("base64");
}

function decodeCursor(cursor?: string): CursorPayload | undefined {
  if (!cursor) return undefined;
  try {
    const parsed = JSON.parse(Buffer.from(cursor, "base64").toString("utf-8"));
    if (parsed && typeof parsed.lastDataHoraId === "string") {
      return parsed;
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export async function create(movement: Movement): Promise<Movement> {
  await docClient.send(
    new PutCommand({
      TableName: TABLES.movements,
      Item: movement,
    })
  );

  return movement;
}

export async function findById(id: string): Promise<Movement | null> {
  let exclusiveStartKey: Record<string, any> | undefined = undefined;

  do {
    const scanInput: ScanCommandInput = {
      TableName: TABLES.movements,
      FilterExpression: "#id = :id",
      ExpressionAttributeNames: { "#id": "id" },
      ExpressionAttributeValues: { ":id": id },
      ExclusiveStartKey: exclusiveStartKey,
    };

    const result = await docClient.send(new ScanCommand(scanInput));
    const found = result.Items?.[0] as Movement | undefined;
    if (found) return found;

    exclusiveStartKey = result.LastEvaluatedKey;
  } while (exclusiveStartKey);

  return null;
}

async function queryAllPages(input: QueryCommandInput): Promise<Movement[]> {
  const items: Movement[] = [];
  let exclusiveStartKey: Record<string, any> | undefined = undefined;

  do {
    const queryInput: QueryCommandInput = {
      ...input,
      ExclusiveStartKey: exclusiveStartKey,
    };
    const result = await docClient.send(new QueryCommand(queryInput));
    if (result.Items) {
      items.push(...(result.Items as Movement[]));
    }
    exclusiveStartKey = result.LastEvaluatedKey;
  } while (exclusiveStartKey);

  return items;
}

async function scanAllMovements(): Promise<Movement[]> {
  const items: Movement[] = [];
  let exclusiveStartKey: Record<string, any> | undefined = undefined;

  do {
    const scanInput: ScanCommandInput = {
      TableName: TABLES.movements,
      ExclusiveStartKey: exclusiveStartKey,
    };
    const result = await docClient.send(new ScanCommand(scanInput));
    if (result.Items) {
      items.push(...(result.Items as Movement[]));
    }
    exclusiveStartKey = result.LastEvaluatedKey;
  } while (exclusiveStartKey);

  return items;
}

function matchesFilters(item: Movement, params: Omit<ListMovementsQuery, "limit" | "cursor">): boolean {
  if (params.tipo && item.tipo !== params.tipo) {
    return false;
  }

  if (params.usuarioId && params.usuarioId.trim()) {
    const qUser = params.usuarioId.toLowerCase().trim();
    const matchId = (item.usuarioId || "").toLowerCase() === qUser;
    const matchName = (item.usuarioNome || "").toLowerCase().includes(qUser);
    if (!matchId && !matchName) return false;
  }

  if (params.fornecedor && params.fornecedor.trim()) {
    const qForn = params.fornecedor.toLowerCase().trim();
    if (!(item.fornecedor || "").toLowerCase().includes(qForn)) return false;
  }

  if (params.fabricante && params.fabricante.trim()) {
    const qFab = params.fabricante.toLowerCase().trim();
    if (!(item.fabricante || "").toLowerCase().includes(qFab)) return false;
  }

  const productSearch = (params.sku || params.search || "").trim();
  if (productSearch) {
    const q = productSearch.toLowerCase();
    const matchSku = (item.sku || "").toLowerCase().includes(q);
    const matchNome = (item.produtoNome || "").toLowerCase().includes(q);
    if (!matchSku && !matchNome) return false;
  }

  if (params.dataInicio && item.data < params.dataInicio) {
    return false;
  }

  if (params.dataFim && item.data > params.dataFim) {
    return false;
  }

  return true;
}

export async function listAllFiltered(
  params: Omit<ListMovementsQuery, "limit" | "cursor"> = {}
): Promise<Movement[]> {
  let candidates: Movement[] = [];

  if (params.tipo) {
    const expressionNames: Record<string, string> = { "#tipo": "tipo" };
    const expressionValues: Record<string, any> = { ":tipo": params.tipo };
    let keyCondition = "#tipo = :tipo";

    if (params.dataInicio && params.dataFim) {
      keyCondition += " AND #dataHoraId BETWEEN :start AND :end";
      expressionNames["#dataHoraId"] = "dataHoraId";
      expressionValues[":start"] = `${params.dataInicio}T00:00:00.000Z`;
      expressionValues[":end"] = `${params.dataFim}T23:59:59.999Z#\uffff`;
    } else if (params.dataInicio) {
      keyCondition += " AND #dataHoraId >= :start";
      expressionNames["#dataHoraId"] = "dataHoraId";
      expressionValues[":start"] = `${params.dataInicio}T00:00:00.000Z`;
    } else if (params.dataFim) {
      keyCondition += " AND #dataHoraId <= :end";
      expressionNames["#dataHoraId"] = "dataHoraId";
      expressionValues[":end"] = `${params.dataFim}T23:59:59.999Z#\uffff`;
    }

    candidates = await queryAllPages({
      TableName: TABLES.movements,
      IndexName: "tipo-index",
      KeyConditionExpression: keyCondition,
      ExpressionAttributeNames: expressionNames,
      ExpressionAttributeValues: expressionValues,
      ScanIndexForward: false,
    });
  } else if (params.dataInicio && params.dataFim && params.dataInicio === params.dataFim) {
    candidates = await queryAllPages({
      TableName: TABLES.movements,
      IndexName: "data-index",
      KeyConditionExpression: "#data = :data",
      ExpressionAttributeNames: { "#data": "data" },
      ExpressionAttributeValues: { ":data": params.dataInicio },
      ScanIndexForward: false,
    });
  } else if (params.sku && !params.search) {
    const exactSku = params.sku.trim().toUpperCase();
    const byExactSku = await queryAllPages({
      TableName: TABLES.movements,
      KeyConditionExpression: "#sku = :sku",
      ExpressionAttributeNames: { "#sku": "sku" },
      ExpressionAttributeValues: { ":sku": exactSku },
      ScanIndexForward: false,
    });

    if (byExactSku.length > 0) {
      candidates = byExactSku;
    } else {
      candidates = await scanAllMovements();
    }
  } else {
    candidates = await scanAllMovements();
  }

  return candidates
    .filter((item) => matchesFilters(item, params))
    .sort((a, b) => b.dataHoraId.localeCompare(a.dataHoraId));
}

export async function list(
  params: ListMovementsQuery = {}
): Promise<{ items: Movement[]; nextCursor: string | null }> {
  const limit = Math.min(Math.max(params.limit || 20, 1), 100);
  const decodedCursor = decodeCursor(params.cursor);

  const allFiltered = await listAllFiltered(params);

  let startIndex = 0;
  if (decodedCursor?.lastDataHoraId) {
    const idx = allFiltered.findIndex(
      (item) => item.dataHoraId < decodedCursor.lastDataHoraId
    );
    if (idx === -1) {
      return { items: [], nextCursor: null };
    }
    startIndex = idx;
  }

  const pageItems = allFiltered.slice(startIndex, startIndex + limit);
  const hasMore = startIndex + limit < allFiltered.length;
  const lastItem = pageItems[pageItems.length - 1];

  return {
    items: pageItems,
    nextCursor: hasMore && lastItem ? encodeCursor({ lastDataHoraId: lastItem.dataHoraId }) : null,
  };
}
