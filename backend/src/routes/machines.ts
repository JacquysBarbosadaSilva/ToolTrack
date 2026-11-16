import { Router } from "express";
import {
  PutCommand,
  GetCommand,
  DeleteCommand,
  ScanCommand,
  type ScanCommandInput,
} from "@aws-sdk/lib-dynamodb";
import { z } from "zod";
import { docClient } from "../config/aws";
import { TABLES } from "../db/tables";
import { requireAuth } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import { AppError } from "../middleware/errorHandler";
import type { Machine, MachineOperationalStatus } from "../types/entities";

const router = Router();

const machineStatusEnum = z.enum([
  "ativa",
  "inativa",
  "manutencao",
  "parada",
  "setup",
  "Operacional",
  "Parada",
  "Manutenção",
  "Setup",
]);

const createMachineSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  status: machineStatusEnum,
  producaoHora: z.string().optional(),
  eficienciaOEE: z.string().optional(),
  extraInfo: z.string().optional(),
  setor: z.string().optional(),
});

const updateMachineSchema = z.object({
  name: z.string().min(1).optional(),
  status: machineStatusEnum.optional(),
  producaoHora: z.string().optional(),
  eficienciaOEE: z.string().optional(),
  extraInfo: z.string().optional(),
  setor: z.string().optional(),
});

function formatMachineOutput(m: Record<string, any>) {
  const uiStatus =
    m.status === "ativa"
      ? "Operacional"
      : m.status === "inativa" || m.status === "parada"
      ? "Parada"
      : m.status === "manutencao"
      ? "Manutenção"
      : m.status === "setup"
      ? "Setup"
      : m.status;

  return {
    id: m.id,
    name: m.nome || m.name || m.id,
    nome: m.nome || m.name || m.id,
    status: uiStatus,
    producaoHora: m.producaoHora || (uiStatus === "Parada" ? "0 unid." : "1,240 unid."),
    eficienciaOEE: m.eficienciaOEE || (uiStatus === "Parada" ? "0%" : "94%"),
    extraInfo: m.extraInfo || (m.setor ? `Setor: ${m.setor}` : "Status operacional"),
    setor: m.setor,
    updatedAt: m.updatedAt,
  };
}

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const { search, status } = req.query as { search?: string; status?: string };
    const items: Record<string, any>[] = [];
    let exclusiveStartKey: Record<string, any> | undefined = undefined;

    do {
      const scanInput: ScanCommandInput = {
        TableName: TABLES.machines,
        ExclusiveStartKey: exclusiveStartKey,
      };

      const result = await docClient.send(new ScanCommand(scanInput));
      if (result.Items) {
        items.push(...result.Items);
      }
      exclusiveStartKey = result.LastEvaluatedKey;
    } while (exclusiveStartKey);

    const filtered = items
      .filter((m) => {
        if (status && m.status !== status) return false;
        if (search && search.trim()) {
          const q = search.toLowerCase().trim();
          const matchName = (m.nome || m.name || "").toLowerCase().includes(q);
          const matchId = (m.id || "").toLowerCase().includes(q);
          if (!matchName && !matchId) return false;
        }
        return true;
      })
      .map(formatMachineOutput);

    return res.json({ machines: filtered, items: filtered });
  } catch (err) {
    return next(err);
  }
});

router.get("/:id", requireAuth, async (req, res, next) => {
  try {
    const result = await docClient.send(
      new GetCommand({
        TableName: TABLES.machines,
        Key: { id: req.params.id },
      })
    );

    if (!result.Item) {
      throw new AppError(404, "MACHINE_NOT_FOUND", "Máquina não encontrada.");
    }

    const formatted = formatMachineOutput(result.Item);
    return res.json({ machine: formatted, ...formatted });
  } catch (err) {
    return next(err);
  }
});

router.post("/", requireAuth, validateBody(createMachineSchema), async (req, res, next) => {
  try {
    const now = new Date().toISOString();
    const item: Machine = {
      id: req.body.id,
      nome: req.body.name,
      name: req.body.name,
      status: req.body.status as MachineOperationalStatus,
      producaoHora: req.body.producaoHora,
      eficienciaOEE: req.body.eficienciaOEE,
      extraInfo: req.body.extraInfo,
      setor: req.body.setor,
      updatedAt: now,
    };

    await docClient.send(
      new PutCommand({
        TableName: TABLES.machines,
        Item: item,
      })
    );

    const formatted = formatMachineOutput(item);
    return res.status(201).json({ machine: formatted, ...formatted });
  } catch (err) {
    return next(err);
  }
});

router.put("/:id", requireAuth, validateBody(updateMachineSchema), async (req, res, next) => {
  try {
    const { id } = req.params;

    const existingResult = await docClient.send(
      new GetCommand({
        TableName: TABLES.machines,
        Key: { id },
      })
    );

    if (!existingResult.Item) {
      throw new AppError(404, "MACHINE_NOT_FOUND", "Máquina não encontrada.");
    }

    const updatedItem: Machine = {
      ...(existingResult.Item as Machine),
      ...req.body,
      nome: req.body.name !== undefined ? req.body.name : existingResult.Item.nome,
      updatedAt: new Date().toISOString(),
    };

    await docClient.send(
      new PutCommand({
        TableName: TABLES.machines,
        Item: updatedItem,
      })
    );

    const formatted = formatMachineOutput(updatedItem);
    return res.json({ machine: formatted, ...formatted });
  } catch (err) {
    return next(err);
  }
});

router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;

    await docClient.send(
      new DeleteCommand({
        TableName: TABLES.machines,
        Key: { id },
      })
    );

    return res.json({ ok: true, message: "Máquina removida com sucesso." });
  } catch (err) {
    return next(err);
  }
});

export default router;
