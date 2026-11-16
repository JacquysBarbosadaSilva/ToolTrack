import { randomUUID } from "node:crypto";
import { AppError } from "../middleware/errorHandler";
import * as movementsRepository from "../repositories/movements.repository";
import * as productsRepository from "../repositories/products.repository";
import type { ListMovementsQuery } from "../repositories/movements.repository";
import type {
  Movement,
  MovementType,
  IsoDateString,
  IsoDateTimeString,
} from "../types/entities";

export interface RegisterMovementInput {
  sku: string;
  produtoNome?: string;
  tipo: MovementType;
  quantidade: number;
  saldoAnterior: number;
  saldoPosterior: number;
  usuarioId: string;
  usuarioNome: string;
  fornecedor?: string;
  fabricante?: string;
  motivo?: string;
  descricao?: string;
  criadoEm?: IsoDateTimeString;
}

/**
 * Registra uma movimentação imutável no histórico do estoque (RN12 / RN13).
 * Pode ser reutilizada pelo simulador, seed e futuramente pelo endpoint RF02.
 */
export async function registerMovement(input: RegisterMovementInput): Promise<Movement> {
  if (input.quantidade <= 0) {
    throw new AppError(
      400,
      "INVALID_QUANTITY",
      "A quantidade movimentada deve ser maior que zero."
    );
  }

  const sku = input.sku.trim().toUpperCase();
  let produtoNome = input.produtoNome?.trim();

  if (!produtoNome) {
    const prod = await productsRepository.findBySku(sku);
    produtoNome = prod?.nome || sku;
  }

  const id = randomUUID();
  const criadoEm: IsoDateTimeString = input.criadoEm || new Date().toISOString();
  const data: IsoDateString = criadoEm.slice(0, 10);
  const dataHoraId = `${criadoEm}#${id}`;

  const motivoTexto = input.motivo?.trim() || input.descricao?.trim() || undefined;
  const descricaoTexto = input.descricao?.trim() || input.motivo?.trim() || undefined;

  const movement: Movement = {
    id,
    sku,
    dataHoraId,
    produtoNome,
    tipo: input.tipo,
    quantidade: input.quantidade,
    saldoAnterior: input.saldoAnterior,
    saldoPosterior: input.saldoPosterior,
    usuarioId: input.usuarioId.trim(),
    usuarioNome: input.usuarioNome.trim(),
    ...(input.fornecedor?.trim() ? { fornecedor: input.fornecedor.trim() } : {}),
    ...(input.fabricante?.trim() ? { fabricante: input.fabricante.trim() } : {}),
    ...(motivoTexto ? { motivo: motivoTexto } : {}),
    ...(descricaoTexto ? { descricao: descricaoTexto } : {}),
    data,
    criadoEm,
  };

  return movementsRepository.create(movement);
}

export async function listMovements(params: ListMovementsQuery = {}) {
  if (params.dataInicio && params.dataFim && params.dataInicio > params.dataFim) {
    throw new AppError(
      400,
      "INVALID_DATE_RANGE",
      "A data inicial não pode ser posterior à data final."
    );
  }

  return movementsRepository.list(params);
}

export async function getMovementById(id: string): Promise<Movement> {
  const movement = await movementsRepository.findById(id.trim());
  if (!movement) {
    throw new AppError(404, "MOVEMENT_NOT_FOUND", "Movimentação não encontrada.");
  }
  return movement;
}

export async function getMovementsForExport(
  params: Omit<ListMovementsQuery, "limit" | "cursor"> = {}
): Promise<Movement[]> {
  if (params.dataInicio && params.dataFim && params.dataInicio > params.dataFim) {
    throw new AppError(
      400,
      "INVALID_DATE_RANGE",
      "A data inicial não pode ser posterior à data final."
    );
  }

  return movementsRepository.listAllFiltered(params);
}
