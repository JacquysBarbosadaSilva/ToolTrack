import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth";
import { validateQuery } from "../middleware/validate";
import * as movementsService from "../services/movements.service";

const router = Router();

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

const listMovementsQuerySchema = z.object({
  sku: z.string().optional(),
  search: z.string().optional(),
  tipo: z.enum(["ENTRADA", "SAIDA", "AJUSTE"]).optional(),
  usuarioId: z.string().optional(),
  fornecedor: z.string().optional(),
  fabricante: z.string().optional(),
  dataInicio: z
    .string()
    .regex(isoDateRegex, "Data inicial deve estar no formato YYYY-MM-DD")
    .optional(),
  dataFim: z
    .string()
    .regex(isoDateRegex, "Data final deve estar no formato YYYY-MM-DD")
    .optional(),
  limit: z.coerce.number().min(1).max(100).optional(),
  cursor: z.string().optional(),
});

router.get(
  "/",
  requireAuth,
  validateQuery(listMovementsQuerySchema),
  async (req, res, next) => {
    try {
      const result = await movementsService.listMovements(req.query as any);
      return res.json(result);
    } catch (err) {
      return next(err);
    }
  }
);

router.get("/:id", requireAuth, async (req, res, next) => {
  try {
    const movement = await movementsService.getMovementById(req.params.id);
    return res.json({ movement, ...movement });
  } catch (err) {
    return next(err);
  }
});

// RN13: Movimentações de estoque são imutáveis e não podem ser alteradas ou excluídas
router.all(["/", "/:id"], (_req, res) => {
  return res.status(405).json({
    code: "METHOD_NOT_ALLOWED",
    message:
      "Movimentações de estoque são imutáveis e não podem ser alteradas ou excluídas (RN13).",
  });
});

export default router;
