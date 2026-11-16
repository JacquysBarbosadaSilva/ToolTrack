import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth";
import { validateQuery } from "../middleware/validate";
import * as dashboardService from "../services/dashboard.service";

const router = Router();

const dashboardQuerySchema = z.object({
  setor: z.string().optional(),
  turno: z.string().optional(),
  categoria: z.string().optional(),
  status: z.enum(["Normal", "Baixo", "Crítico", "ABAIXO_MINIMO"]).optional(),
  data: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Data deve estar no formato YYYY-MM-DD")
    .optional(),
});

router.get("/", requireAuth, validateQuery(dashboardQuerySchema), async (req, res, next) => {
  try {
    const data = await dashboardService.getDashboard(req.query as any);
    return res.json(data);
  } catch (err) {
    return next(err);
  }
});

export default router;
