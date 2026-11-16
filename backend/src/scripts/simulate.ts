import { randomUUID } from "node:crypto";
import {
  ScanCommand,
  PutCommand,
  UpdateCommand,
  QueryCommand,
} from "@aws-sdk/lib-dynamodb";
import { assertAwsConnection, docClient } from "../config/aws";
import { TABLES } from "../db/tables";
import { calculateProductStatus } from "../services/products.service";
import { registerMovement } from "../services/movements.service";
import type {
  Product,
  ProductionEntry,
  Machine,
  Maintenance,
  ShiftType,
  IsoDateString,
  IsoDateTimeString,
} from "../types/entities";

// Parse de argumentos de linha de comando
const args = process.argv.slice(2);
const helpFlag = args.includes("--help") || args.includes("-h");

if (helpFlag) {
  console.log(`
Uso: npm run simulate [opções]

Opções:
  --interval <ms>    Intervalo entre ciclos em milissegundos (padrão: 3000)
  --iterations <n>   Número máximo de ciclos a executar (padrão: infinito)
  --help, -h         Exibe esta mensagem de ajuda
  `);
  process.exit(0);
}

const intervalIndex = args.indexOf("--interval");
const INTERVAL_MS =
  intervalIndex !== -1 && args[intervalIndex + 1]
    ? Math.max(500, parseInt(args[intervalIndex + 1], 10))
    : parseInt(process.env.SIMULATE_INTERVAL_MS || "3000", 10);

const iterationsIndex = args.indexOf("--iterations");
const MAX_ITERATIONS =
  iterationsIndex !== -1 && args[iterationsIndex + 1]
    ? parseInt(args[iterationsIndex + 1], 10)
    : Infinity;

const SETORES = ["Usinagem", "Acabamento", "Montagem"];
const CATEGORIAS = ["Torneamento", "Fresamento", "Furação", "Rosqueamento", "Canal e Corte"];
const TURNOS: ShiftType[] = ["Manhã", "Tarde", "Noite"];
const FORNECEDORES_SIMULACAO = [
  "Sandvik Coromant Brasil",
  "Kennametal Distribuidora",
  "Iscar Ferramentas",
  "Seco Tools Industrial",
];

function getTimestamp(): string {
  return new Date().toLocaleTimeString("pt-BR", { hour12: false });
}

function getTodayIso(): IsoDateString {
  return new Date().toISOString().slice(0, 10);
}

function getRandomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// 1. Simular Apontamento de Produção (tooltrack-production)
async function simulateProduction(machinesList: Machine[]): Promise<string> {
  const today = getTodayIso();
  const turno = getRandomItem(TURNOS);
  const setor = getRandomItem(SETORES);
  const categoria = getRandomItem(CATEGORIAS);
  const qtdProduzida = getRandomInt(15, 65);
  const machine = machinesList.length ? getRandomItem(machinesList) : null;
  const maquinaId = machine?.id || `MAQ-${String(getRandomInt(1, 10)).padStart(3, "0")}`;

  const id = randomUUID();
  const now: IsoDateTimeString = new Date().toISOString();

  const entry: ProductionEntry = {
    id,
    turno,
    data: today,
    dataId: `${today}#${id}`,
    setor,
    categoria,
    quantidade: qtdProduzida,
    maquinaId,
    createdAt: now,
  };

  await docClient.send(
    new PutCommand({
      TableName: TABLES.production,
      Item: entry,
    })
  );

  return `📦 [PRODUÇÃO] +${qtdProduzida} un produzidas | Turno: ${turno} | Setor: ${setor} | Máq: ${maquinaId}`;
}

// 2. Simular Desgaste ou Reposição de Pastilhas (tooltrack-products + tooltrack-movements)
async function simulateProductStock(): Promise<string> {
  const scan = await docClient.send(
    new ScanCommand({
      TableName: TABLES.products,
      Limit: 20,
    })
  );

  const items = (scan.Items || []) as Product[];
  if (items.length === 0) {
    return `⚠️ [ESTOQUE] Nenhum produto encontrado na tabela ${TABLES.products}. Execute o seed demo.`;
  }

  const prod = getRandomItem(items);
  const currentQtd = Number(prod.quantidade || 0);
  const min = Number(prod.estoqueMinimo || 100);
  const now: IsoDateTimeString = new Date().toISOString();

  // Se estiver sem saldo, crítico ou com 25% de chance, simula chegada de lote de reposição
  const shouldReplenish = currentQtd <= 0 || currentQtd <= min * 0.3 || Math.random() < 0.25;

  let newQtd: number;
  let deltaQtd: number;
  let tipoMov: "ENTRADA" | "SAIDA";
  let motivoMov: string;
  let fornecedorMov: string | undefined;
  let actionDesc: string;

  if (shouldReplenish) {
    deltaQtd = getRandomInt(150, 400);
    newQtd = currentQtd + deltaQtd;
    tipoMov = "ENTRADA";
    fornecedorMov = getRandomItem(FORNECEDORES_SIMULACAO);
    motivoMov = `Reposição automática de lote (${fornecedorMov})`;
    actionDesc = `📥 [REPOSIÇÃO] SKU ${prod.sku} | Recebido lote: +${deltaQtd} un (${currentQtd} ➔ ${newQtd})`;
  } else {
    deltaQtd = Math.max(1, Math.min(currentQtd, getRandomInt(8, 35)));
    newQtd = Math.max(0, currentQtd - deltaQtd);
    tipoMov = "SAIDA";
    motivoMov = `Consumo em operação de usinagem (${prod.setor || "Planta"})`;
    actionDesc = `⚙️ [DESGASTE/USO] SKU ${prod.sku} | Consumido: -${deltaQtd} un (${currentQtd} ➔ ${newQtd})`;
  }

  const newStatus = calculateProductStatus(newQtd, min);

  await docClient.send(
    new UpdateCommand({
      TableName: TABLES.products,
      Key: { sku: prod.sku },
      UpdateExpression: "SET #qtd = :q, #status = :s, #updatedAt = :now",
      ExpressionAttributeNames: {
        "#qtd": "quantidade",
        "#status": "status",
        "#updatedAt": "updatedAt",
      },
      ExpressionAttributeValues: {
        ":q": newQtd,
        ":s": newStatus,
        ":now": now,
      },
    })
  );

  // Grava movimentação no histórico via registerMovement com usuário "Sistema (simulação)"
  await registerMovement({
    sku: prod.sku,
    produtoNome: prod.nome || prod.sku,
    tipo: tipoMov,
    quantidade: deltaQtd,
    saldoAnterior: currentQtd,
    saldoPosterior: newQtd,
    usuarioId: "sistema-simulacao",
    usuarioNome: "Sistema (simulação)",
    fornecedor: fornecedorMov,
    motivo: motivoMov,
    descricao: motivoMov,
    criadoEm: now,
  });

  return `${actionDesc} | Novo Status: ${newStatus} | Movimentação (${tipoMov}) registrada`;
}

// 3. Simular Telemetria de Máquina / Esteira (tooltrack-machines)
async function simulateMachineTelemetry(machinesList: Machine[]): Promise<string> {
  if (machinesList.length === 0) {
    return `⚠️ [MÁQUINAS] Nenhuma máquina disponível para atualizar.`;
  }

  const machine = getRandomItem(machinesList);
  const producaoHora = getRandomInt(1100, 1380);
  const oee = getRandomInt(88, 98);
  const now: IsoDateTimeString = new Date().toISOString();

  let newStatus = machine.status;
  if (Math.random() < 0.15) {
    newStatus =
      machine.status === "ativa"
        ? Math.random() < 0.5
          ? "parada"
          : "manutencao"
        : "ativa";
    machine.status = newStatus;
  }

  await docClient.send(
    new UpdateCommand({
      TableName: TABLES.machines,
      Key: { id: machine.id },
      UpdateExpression:
        "SET #status = :s, #producaoHora = :ph, #eficienciaOEE = :oee, #updatedAt = :now",
      ExpressionAttributeNames: {
        "#status": "status",
        "#producaoHora": "producaoHora",
        "#eficienciaOEE": "eficienciaOEE",
        "#updatedAt": "updatedAt",
      },
      ExpressionAttributeValues: {
        ":s": newStatus,
        ":ph": String(producaoHora),
        ":oee": String(oee),
        ":now": now,
      },
    })
  );

  return `🤖 [MÁQUINA] ${machine.id} (${machine.name || machine.nome || "Esteira"}) | Status: ${newStatus} | OEE: ${oee}% | Produção: ${producaoHora} un/h`;
}

// 4. Simular Tarefas de Manutenção (tooltrack-maintenance)
async function simulateMaintenance(machinesList: Machine[]): Promise<string> {
  const today = getTodayIso();
  const now: IsoDateTimeString = new Date().toISOString();

  const query = await docClient.send(
    new QueryCommand({
      TableName: TABLES.maintenance,
      IndexName: "status-data-index",
      KeyConditionExpression: "#status = :status AND #dataPrevista = :data",
      ExpressionAttributeNames: {
        "#status": "status",
        "#dataPrevista": "dataPrevista",
      },
      ExpressionAttributeValues: {
        ":status": "pendente",
        ":data": today,
      },
      Limit: 5,
    })
  );

  const pendingTasks = (query.Items || []) as Maintenance[];

  if (pendingTasks.length > 0 && Math.random() < 0.5) {
    const task = getRandomItem(pendingTasks);
    await docClient.send(
      new UpdateCommand({
        TableName: TABLES.maintenance,
        Key: { id: task.id },
        UpdateExpression: "SET #status = :concluida, #updatedAt = :now",
        ExpressionAttributeNames: {
          "#status": "status",
          "#updatedAt": "updatedAt",
        },
        ExpressionAttributeValues: {
          ":concluida": "concluida",
          ":now": now,
        },
      })
    );
    return `✅ [MANUTENÇÃO] Tarefa '${task.titulo || task.id}' concluída com sucesso!`;
  } else {
    const id = randomUUID();
    const machine = machinesList.length ? getRandomItem(machinesList) : null;
    const maquinaId = machine?.id || "MAQ-001";
    const numero = getRandomInt(10, 99);

    const newTask: Maintenance = {
      id,
      titulo: `Inspeção e lubrificação preventiva #${numero}`,
      maquinaId,
      status: "pendente",
      dataPrevista: today,
      createdAt: now,
    };

    await docClient.send(
      new PutCommand({
        TableName: TABLES.maintenance,
        Item: newTask,
      })
    );
    return `📋 [MANUTENÇÃO] Nova tarefa preventiva agendada para hoje na máquina ${maquinaId}`;
  }
}

async function loadMachinesCache(): Promise<Machine[]> {
  try {
    const res = await docClient.send(
      new ScanCommand({
        TableName: TABLES.machines,
        Limit: 50,
      })
    );
    return (res.Items as Machine[]) || [];
  } catch {
    return [];
  }
}

async function ensureInitialData(): Promise<void> {
  const productsScan = await docClient.send(
    new ScanCommand({
      TableName: TABLES.products,
      Limit: 1,
    })
  );

  if ((productsScan.Items?.length ?? 0) === 0) {
    console.log("ℹ️ Tabelas parecem vazias. Recomenda-se rodar 'npm run seed -- --demo' antes.");
  }
}

async function main() {
  console.log(`\n============================================================`);
  console.log(`  🚀 ToolTrack - Simulador de Produção em Tempo Real`);
  console.log(`============================================================`);
  console.log(`📡 Conectando ao Amazon DynamoDB...`);

  await assertAwsConnection();
  console.log(`✅ Conexão DynamoDB estabelecida com sucesso!`);

  await ensureInitialData();

  console.log(`⏱️ Intervalo entre eventos: ${INTERVAL_MS} ms`);
  console.log(`💡 Abra o frontend no navegador (ex: http://localhost:5173/)`);
  console.log(`   As telas Dashboard, Movimentações e Produção atualizarão dinamicamente.`);
  console.log(`🛑 Para encerrar o simulador, pressione Ctrl+C a qualquer momento.\n`);

  let machinesCache = await loadMachinesCache();
  let iteration = 0;
  let isRunning = true;

  const shutdown = () => {
    if (!isRunning) return;
    isRunning = false;
    console.log(`\n\n🛑 Encerrando simulador... Total de ciclos executados: ${iteration}`);
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);

  while (isRunning && iteration < MAX_ITERATIONS) {
    iteration++;

    try {
      if (iteration % 20 === 1) {
        machinesCache = await loadMachinesCache();
      }

      const dice = Math.random();
      let logMsg = "";

      if (dice < 0.35) {
        logMsg = await simulateProduction(machinesCache);
      } else if (dice < 0.70) {
        logMsg = await simulateProductStock();
      } else if (dice < 0.90) {
        logMsg = await simulateMachineTelemetry(machinesCache);
      } else {
        logMsg = await simulateMaintenance(machinesCache);
      }

      console.log(`[${getTimestamp()}] #${iteration} ${logMsg}`);
    } catch (err: any) {
      console.error(`[${getTimestamp()}] ❌ Erro no ciclo #${iteration}:`, err?.message || err);
    }

    await new Promise((res) => setTimeout(res, INTERVAL_MS));
  }

  if (iteration >= MAX_ITERATIONS) {
    console.log(`\n🏁 Limite de ${MAX_ITERATIONS} ciclos atingido. Simulação concluída.`);
  }
}

main().catch((err) => {
  console.error("Falha ao iniciar simulador:", err?.message || err);
  process.exit(1);
});
