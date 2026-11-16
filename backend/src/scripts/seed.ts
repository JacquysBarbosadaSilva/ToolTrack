import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { PutCommand, QueryCommand, ScanCommand, BatchWriteCommand } from "@aws-sdk/lib-dynamodb";
import { assertAwsConnection, docClient } from "../config/aws";
import { TABLES } from "../db/tables";
import { calculateProductStatus } from "../services/products.service";
import { registerMovement } from "../services/movements.service";
import type {
  User,
  Product,
  Machine,
  Maintenance,
  ProductionEntry,
  Lookup,
  Snapshot,
  ShiftType,
  MovementType,
  IsoDateString,
  IsoDateTimeString,
} from "../types/entities";

const DEMO = process.argv.includes("--demo");

const SETORES = ["Usinagem", "Acabamento", "Montagem"];
const CATEGORIAS = ["Torneamento", "Fresamento", "Furação", "Rosqueamento", "Canal e Corte"];
const TURNOS: ShiftType[] = ["Manhã", "Tarde", "Noite"];

function isoDay(offsetDays = 0): IsoDateString {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

function isoDateTimeOffset(offsetDays: number, hourUtc = 12, minuteUtc = 0): IsoDateTimeString {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + offsetDays);
  d.setUTCHours(hourUtc, minuteUtc, 0, 0);
  return d.toISOString();
}

async function isEmpty(table: string): Promise<boolean> {
  const r = await docClient.send(new ScanCommand({ TableName: table, Limit: 1 }));
  return (r.Items?.length ?? 0) === 0;
}

async function batchPut(table: string, items: Record<string, any>[]) {
  for (let i = 0; i < items.length; i += 25) {
    await docClient.send(
      new BatchWriteCommand({
        RequestItems: {
          [table]: items.slice(i, i + 25).map((Item) => ({ PutRequest: { Item } })),
        },
      })
    );
  }
}

async function seedAdmin() {
  const email = (process.env.SEED_ADMIN_EMAIL ?? "admin@email.com").toLowerCase().trim();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!password || password.startsWith("troque")) {
    throw new Error("Defina SEED_ADMIN_PASSWORD em backend/.env (não use o valor de exemplo).");
  }
  const found = await docClient.send(
    new QueryCommand({
      TableName: TABLES.users,
      IndexName: "email-index",
      KeyConditionExpression: "email = :e",
      ExpressionAttributeValues: { ":e": email },
      Limit: 1,
    })
  );
  if (found.Items?.length) return console.log(`= admin ${email} já existe`);

  const now: IsoDateTimeString = new Date().toISOString();
  const adminUser: User = {
    id: randomUUID(),
    nome: process.env.SEED_ADMIN_NAME || "Admin",
    email,
    passwordHash: await bcrypt.hash(password, 10),
    role: "admin",
    ativo: true,
    cargo: "Administrador",
    departamento: "Gestão Industrial",
    localizacao: "Setor Norte - Planta 4",
    idFuncionario: "EMP-0001-A",
    createdAt: now,
    updatedAt: now,
  };

  await docClient.send(
    new PutCommand({
      TableName: TABLES.users,
      Item: adminUser,
    })
  );
  console.log(`+ admin ${email} criado`);
}

async function seedLookups() {
  const rows: Lookup[] = [
    ...SETORES.map((valor, ordem): Lookup => ({ tipo: "SETOR", valor, ordem, ativo: true })),
    ...CATEGORIAS.map((valor, ordem): Lookup => ({ tipo: "CATEGORIA", valor, ordem, ativo: true })),
    ...TURNOS.map((valor, ordem): Lookup => ({ tipo: "TURNO", valor, ordem, ativo: true })),
  ];
  await batchPut(TABLES.lookups, rows);
  console.log(`+ lookups gravados (${rows.length})`);
}

const DEMO_PRODUCTS: Array<{
  sku: string;
  nome: string;
  categoria: string;
  turno: ShiftType;
  setor: string;
  quantidade: number;
  estoqueMinimo: number;
  dataCadastro: IsoDateString;
  fornecedor: string;
  fabricante: string;
}> = [
  {
    sku: "ABC-001",
    nome: "Pastilha CNMG 120408 Torneamento",
    categoria: "Torneamento",
    turno: "Manhã",
    setor: "Usinagem",
    quantidade: 5368,
    estoqueMinimo: 1000,
    dataCadastro: "2026-02-08",
    fornecedor: "Sandvik Coromant Brasil",
    fabricante: "Sandvik Coromant",
  },
  {
    sku: "DEF-002",
    nome: "Pastilha APKT 1604 Fresamento",
    categoria: "Fresamento",
    turno: "Tarde",
    setor: "Usinagem",
    quantidade: 768, // Status: Baixo (768 < 1000 e > 250)
    estoqueMinimo: 1000,
    dataCadastro: "2026-02-18",
    fornecedor: "Kennametal Distribuidora",
    fabricante: "Kennametal",
  },
  {
    sku: "GHI-003",
    nome: "Pastilha SEKN 1203 Fresamento",
    categoria: "Fresamento",
    turno: "Noite",
    setor: "Acabamento",
    quantidade: 39, // Status: Crítico (39 <= 200 * 0.25 = 50)
    estoqueMinimo: 200,
    dataCadastro: "2026-02-28",
    fornecedor: "Iscar Ferramentas",
    fabricante: "Iscar",
  },
  {
    sku: "JKL-004",
    nome: "Broca Intercambiável WCMX Furação",
    categoria: "Furação",
    turno: "Manhã",
    setor: "Usinagem",
    quantidade: 1450,
    estoqueMinimo: 500,
    dataCadastro: "2026-03-04",
    fornecedor: "Seco Tools Industrial",
    fabricante: "Seco Tools",
  },
  {
    sku: "MNO-005",
    nome: "Inserto 16ER AG60 Rosqueamento",
    categoria: "Rosqueamento",
    turno: "Tarde",
    setor: "Montagem",
    quantidade: 180, // Status: Baixo (180 < 300 e > 75)
    estoqueMinimo: 300,
    dataCadastro: "2026-03-09",
    fornecedor: "Walter Tools Brasil",
    fabricante: "Walter",
  },
  {
    sku: "PQR-006",
    nome: "Lâmina N123 Canal e Corte",
    categoria: "Canal e Corte",
    turno: "Noite",
    setor: "Acabamento",
    quantidade: 920,
    estoqueMinimo: 400,
    dataCadastro: "2026-03-15",
    fornecedor: "Mitsubishi Materials",
    fabricante: "Mitsubishi",
  },
];

async function seedDemo() {
  const now: IsoDateTimeString = new Date().toISOString();

  if (await isEmpty(TABLES.products)) {
    const products: Product[] = DEMO_PRODUCTS.map((p) => ({
      sku: p.sku,
      nome: p.nome,
      categoria: p.categoria,
      turno: p.turno,
      setor: p.setor,
      quantidade: p.quantidade,
      estoqueMinimo: p.estoqueMinimo,
      unidade: "un",
      status: calculateProductStatus(p.quantidade, p.estoqueMinimo),
      dataCadastro: p.dataCadastro,
      createdAt: now,
      updatedAt: now,
    }));
    await batchPut(TABLES.products, products);
    console.log(`+ produtos demo (${products.length}, incluindo itens Baixo e Crítico)`);
  }

  if (await isEmpty(TABLES.machines)) {
    const machines: Machine[] = Array.from({ length: 135 }, (_, i) => ({
      id: `MAQ-${String(i + 1).padStart(3, "0")}`,
      nome: `Máquina ${i + 1}`,
      setor: SETORES[i % SETORES.length],
      status: i < 128 ? "ativa" : "inativa",
      updatedAt: now,
    }));
    await batchPut(TABLES.machines, machines);
    console.log("+ máquinas demo (135, 128 ativas)");
  }

  if (await isEmpty(TABLES.maintenance)) {
    const tasks: Maintenance[] = Array.from({ length: 12 }, (_, i) => ({
      id: randomUUID(),
      titulo: `Manutenção preventiva ${i + 1}`,
      maquinaId: `MAQ-${String(i + 1).padStart(3, "0")}`,
      status: "pendente",
      dataPrevista: isoDay(0),
      createdAt: now,
    }));
    await batchPut(TABLES.maintenance, tasks);
    console.log("+ tarefas de manutenção demo (12 para hoje)");
  }

  if (await isEmpty(TABLES.production)) {
    const rows: ProductionEntry[] = [];
    const volumes: Record<ShiftType, number> = { Manhã: 12918, Tarde: 14124, Noite: 7964 };
    for (const turno of TURNOS) {
      const id = randomUUID();
      const today = isoDay(0);
      rows.push({
        id,
        turno,
        data: today,
        dataId: `${today}#${id}`,
        setor: "Usinagem",
        categoria: "Torneamento",
        quantidade: volumes[turno],
        createdAt: now,
      });
    }
    await batchPut(TABLES.production, rows);
    console.log("+ produção demo (3 turnos, hoje)");
  }

  if (await isEmpty(TABLES.snapshots)) {
    const y = isoDay(-1);
    const snapshots: Snapshot[] = [
      { metric: "TOTAL_INVENTORY", data: y, valor: 13962 },
      { metric: "LOW_STOCK", data: y, valor: 4 },
      { metric: "ACTIVE_MACHINES", data: y, valor: 126 },
      { metric: "MAINTENANCE_TASKS", data: y, valor: 10 },
    ];
    await batchPut(TABLES.snapshots, snapshots);
    console.log("+ snapshots demo (ontem)");
  }

  if (await isEmpty(TABLES.movements)) {
    // Gerar 30 movimentações nos últimos 30 dias coerentes com o saldo final de cada produto
    const operators = [
      { id: "usr-op-01", nome: "Carlos Mendes (Operador)" },
      { id: "usr-op-02", nome: "Fernanda Costa (Operadora)" },
      { id: "usr-gestor-01", nome: "Roberto Almeida (Gestor)" },
      { id: "usr-admin-01", nome: "Admin" },
    ];

    // Para cada um dos 6 produtos, criamos 5 eventos ao longo dos últimos 30 dias
    // terminando exatamente no saldo atual cadastrado em DEMO_PRODUCTS (6 * 5 = 30 movimentações).
    type StepTemplate = {
      offsetDays: number;
      hour: number;
      minute: number;
      tipo: MovementType;
      delta: number; // positivo aumenta saldo, negativo reduz saldo
      motivo: string;
    };

    const productSteps: Record<string, StepTemplate[]> = {
      "ABC-001": [
        { offsetDays: -28, hour: 8, minute: 15, tipo: "ENTRADA", delta: 600, motivo: "Recebimento NF 40112 - Lote mensal" },
        { offsetDays: -21, hour: 14, minute: 30, tipo: "SAIDA", delta: -180, motivo: "Alocação na célula de Torneamento CNC 01" },
        { offsetDays: -14, hour: 10, minute: 5, tipo: "SAIDA", delta: -220, motivo: "Consumo linha Usinagem Pesada" },
        { offsetDays: -7, hour: 16, minute: 45, tipo: "ENTRADA", delta: 400, motivo: "Reposição programada NF 40890" },
        { offsetDays: -1, hour: 9, minute: 20, tipo: "SAIDA", delta: -132, motivo: "Requisição Turno Manhã - MAQ-001" },
      ],
      "DEF-002": [
        { offsetDays: -27, hour: 9, minute: 10, tipo: "ENTRADA", delta: 300, motivo: "Entrada NF 31004 - Fresamento" },
        { offsetDays: -19, hour: 15, minute: 0, tipo: "SAIDA", delta: -210, motivo: "Consumo centro de usinagem MAQ-012" },
        { offsetDays: -12, hour: 11, minute: 40, tipo: "SAIDA", delta: -140, motivo: "Substituição preventiva de insertos" },
        { offsetDays: -5, hour: 17, minute: 10, tipo: "AJUSTE", delta: -12, motivo: "Ajuste de inventário mensal - avaria em transporte" },
        { offsetDays: -2, hour: 13, minute: 50, tipo: "SAIDA", delta: -70, motivo: "Retirada para produção Turno Tarde" },
      ],
      "GHI-003": [
        { offsetDays: -26, hour: 22, minute: 10, tipo: "ENTRADA", delta: 120, motivo: "Recebimento lote Iscar NF 19200" },
        { offsetDays: -18, hour: 23, minute: 15, tipo: "SAIDA", delta: -95, motivo: "Consumo acabamento superficial Turno Noite" },
        { offsetDays: -11, hour: 21, minute: 30, tipo: "SAIDA", delta: -60, motivo: "Troca de pastilhas desgastadas MAQ-008" },
        { offsetDays: -6, hour: 10, minute: 0, tipo: "AJUSTE", delta: -6, motivo: "Conferência física de estoque - descarte por quebra" },
        { offsetDays: -1, hour: 20, minute: 45, tipo: "SAIDA", delta: -40, motivo: "Consumo urgente linha Acabamento" },
      ],
      "JKL-004": [
        { offsetDays: -25, hour: 7, minute: 50, tipo: "ENTRADA", delta: 500, motivo: "Recebimento NF 55210 Seco Tools" },
        { offsetDays: -17, hour: 10, minute: 25, tipo: "SAIDA", delta: -150, motivo: "Alocação bancada de furação" },
        { offsetDays: -10, hour: 14, minute: 15, tipo: "ENTRADA", delta: 250, motivo: "Reforço de estoque de segurança NF 55900" },
        { offsetDays: -4, hour: 8, minute: 40, tipo: "SAIDA", delta: -110, motivo: "Requisição interna Setor Usinagem" },
        { offsetDays: 0, hour: 8, minute: 10, tipo: "SAIDA", delta: -40, motivo: "Abastecimento início de turno MAQ-004" },
      ],
      "MNO-005": [
        { offsetDays: -24, hour: 13, minute: 20, tipo: "ENTRADA", delta: 150, motivo: "Entrada NF 77123 Walter Tools" },
        { offsetDays: -16, hour: 15, minute: 45, tipo: "SAIDA", delta: -85, motivo: "Consumo setor de Montagem" },
        { offsetDays: -9, hour: 16, minute: 10, tipo: "SAIDA", delta: -65, motivo: "Substituição de insertos de rosca" },
        { offsetDays: -3, hour: 14, minute: 0, tipo: "AJUSTE", delta: 10, motivo: "Estorno de peça não utilizada na ordem #402" },
        { offsetDays: -1, hour: 15, minute: 30, tipo: "SAIDA", delta: -50, motivo: "Saída para linha de montagem final" },
      ],
      "PQR-006": [
        { offsetDays: -29, hour: 19, minute: 0, tipo: "ENTRADA", delta: 400, motivo: "Recebimento NF 88301 Mitsubishi" },
        { offsetDays: -20, hour: 21, minute: 10, tipo: "SAIDA", delta: -130, motivo: "Consumo operação de canal e corte" },
        { offsetDays: -13, hour: 22, minute: 35, tipo: "SAIDA", delta: -90, motivo: "Troca de lâminas linha Acabamento" },
        { offsetDays: -8, hour: 18, minute: 20, tipo: "ENTRADA", delta: 200, motivo: "Reposição lote NF 88940" },
        { offsetDays: -2, hour: 20, minute: 5, tipo: "SAIDA", delta: -60, motivo: "Consumo turno noturno MAQ-019" },
      ],
    };

    let createdCount = 0;

    for (const prod of DEMO_PRODUCTS) {
      const steps = productSteps[prod.sku] || [];
      const totalDelta = steps.reduce((acc, s) => acc + s.delta, 0);
      let runningBalance = prod.quantidade - totalDelta;

      for (let i = 0; i < steps.length; i++) {
        const step = steps[i];
        const saldoAnterior = runningBalance;
        const saldoPosterior = runningBalance + step.delta;
        runningBalance = saldoPosterior;

        const op =
          step.tipo === "AJUSTE"
            ? operators[3] // Admin para ajustes (RN17)
            : operators[(createdCount + i) % operators.length];

        await registerMovement({
          sku: prod.sku,
          produtoNome: prod.nome,
          tipo: step.tipo,
          quantidade: Math.abs(step.delta),
          saldoAnterior,
          saldoPosterior,
          usuarioId: op.id,
          usuarioNome: op.nome,
          fornecedor: step.tipo === "ENTRADA" ? prod.fornecedor : undefined,
          fabricante: prod.fabricante,
          motivo: step.motivo,
          descricao: step.motivo,
          criadoEm: isoDateTimeOffset(step.offsetDays, step.hour, step.minute),
        });
        createdCount++;
      }
    }

    console.log(`+ movimentações demo (${createdCount} registros nos últimos 30 dias)`);
  }
}

async function main() {
  await assertAwsConnection();
  await seedAdmin();
  await seedLookups();
  if (DEMO) await seedDemo();
  console.log(DEMO ? "\nSeed completo (com dados demo)." : "\nSeed mínimo concluído.");
}

main().catch((err) => {
  console.error("\nErro no seed:", err.message ?? err);
  process.exit(1);
});
