import { Router } from "express";
import ExcelJS from "exceljs";
import PDFDocument from "pdfkit";
import { z } from "zod";
import { requireAuth } from "../middleware/auth";
import { validateQuery } from "../middleware/validate";
import * as productsRepository from "../repositories/products.repository";
import * as movementsService from "../services/movements.service";
import type { ProductRecord, Movement } from "../types/entities";

const router = Router();

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

const exportQuerySchema = z.object({
  setor: z.string().optional(),
  turno: z.string().optional(),
  categoria: z.string().optional(),
  status: z.enum(["Normal", "Baixo", "Crítico", "ABAIXO_MINIMO"]).optional(),
  search: z.string().optional(),
});

const exportMovementsQuerySchema = z.object({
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
});

function formatIsoDateToBr(isoDate?: string): string {
  if (!isoDate) return "-";
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) return `${match[3]}/${match[2]}/${match[1]}`;
  return isoDate;
}

function formatIsoDateTimeToBr(isoDateTime?: string): string {
  if (!isoDateTime) return "-";
  const d = new Date(isoDateTime);
  if (Number.isNaN(d.getTime())) return isoDateTime;
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  return `${day}/${month}/${year} ${hours}:${minutes}`;
}

function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (str.includes(";") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

async function getFilteredProducts(
  query: z.infer<typeof exportQuerySchema>
): Promise<ProductRecord[]> {
  const all = await productsRepository.scanAll({
    setor: query.setor,
    turno: query.turno,
    categoria: query.categoria,
    status: query.status,
  });

  return all.filter((p) => {
    if (query.status === "ABAIXO_MINIMO") {
      if (p.status !== "Baixo" && p.status !== "Crítico") return false;
    } else if (query.status && p.status !== query.status) {
      return false;
    }
    if (query.search && query.search.trim()) {
      const q = query.search.toLowerCase().trim();
      const matchSku = p.sku.toLowerCase().includes(q);
      const matchNome = (p.nome || "").toLowerCase().includes(q);
      if (!matchSku && !matchNome) return false;
    }
    return true;
  });
}

router.get(
  "/products.xlsx",
  requireAuth,
  validateQuery(exportQuerySchema),
  async (req, res, next) => {
    try {
      const products = await getFilteredProducts(req.query as any);

      const workbook = new ExcelJS.Workbook();
      workbook.creator = "ToolTrack";
      workbook.created = new Date();

      const worksheet = workbook.addWorksheet("Produtos");

      worksheet.columns = [
        { header: "SKU", key: "sku", width: 14 },
        { header: "Nome", key: "nome", width: 32 },
        { header: "Categoria", key: "categoria", width: 20 },
        { header: "Turno", key: "turno", width: 14 },
        { header: "Setor", key: "setor", width: 20 },
        { header: "Quantidade", key: "quantidade", width: 14 },
        { header: "Estoque Mínimo", key: "estoqueMinimo", width: 16 },
        { header: "Status", key: "status", width: 14 },
        { header: "Data Cadastro", key: "dataCadastro", width: 16 },
      ];

      const headerRow = worksheet.getRow(1);
      headerRow.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 11 };
      headerRow.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF111B2E" },
      };
      headerRow.alignment = { vertical: "middle", horizontal: "center" };
      headerRow.height = 24;

      products.forEach((p) => {
        const row = worksheet.addRow({
          sku: p.sku,
          nome: p.nome,
          categoria: p.categoria,
          turno: p.turno,
          setor: p.setor,
          quantidade: p.quantidade,
          estoqueMinimo: p.estoqueMinimo,
          status: p.status,
          dataCadastro: formatIsoDateToBr(p.dataCadastro),
        });

        row.getCell("sku").alignment = { horizontal: "center" };
        row.getCell("turno").alignment = { horizontal: "center" };
        row.getCell("status").alignment = { horizontal: "center" };
        row.getCell("dataCadastro").alignment = { horizontal: "center" };
        row.getCell("quantidade").alignment = { horizontal: "right" };
        row.getCell("estoqueMinimo").alignment = { horizontal: "right" };
      });

      res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      );
      res.setHeader("Content-Disposition", 'attachment; filename="produtos.xlsx"');

      await workbook.xlsx.write(res);
      res.end();
    } catch (err) {
      return next(err);
    }
  }
);

router.get(
  "/products.pdf",
  requireAuth,
  validateQuery(exportQuerySchema),
  async (req, res, next) => {
    try {
      const products = await getFilteredProducts(req.query as any);

      const doc = new PDFDocument({ margin: 40, size: "A4" });

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", 'attachment; filename="produtos.pdf"');

      doc.pipe(res);

      doc.rect(0, 0, doc.page.width, 54).fill("#111B2E");
      doc
        .fillColor("#FFFFFF")
        .fontSize(16)
        .font("Helvetica-Bold")
        .text("ToolTrack - Relatório de Estoque", 40, 18);

      doc.fillColor("#475569").fontSize(9).font("Helvetica");
      doc.text(`Gerado em: ${formatIsoDateTimeToBr(new Date().toISOString())}`, 40, 68);
      doc.text(`Total de produtos: ${products.length}`, 40, 82);

      let y = 105;

      doc.rect(40, y, doc.page.width - 80, 20).fill("#2F4A85");
      doc.fillColor("#FFFFFF").fontSize(8).font("Helvetica-Bold");
      doc.text("SKU", 45, y + 6, { width: 70 });
      doc.text("Nome", 115, y + 6, { width: 135 });
      doc.text("Categoria", 250, y + 6, { width: 80 });
      doc.text("Turno", 330, y + 6, { width: 55 });
      doc.text("Qtd.", 385, y + 6, { width: 45, align: "right" });
      doc.text("Mín.", 435, y + 6, { width: 45, align: "right" });
      doc.text("Status", 485, y + 6, { width: 65, align: "center" });

      y += 22;
      doc.font("Helvetica").fontSize(8);

      products.forEach((p, index) => {
        if (y > 770) {
          doc.addPage();
          y = 40;
        }

        if (index % 2 === 1) {
          doc.rect(40, y - 2, doc.page.width - 80, 16).fill("#F8FAFC");
        }

        doc.fillColor("#1E293B");
        doc.text(p.sku, 45, y + 2, { width: 70 });
        doc.text(p.nome, 115, y + 2, { width: 135 });
        doc.text(p.categoria, 250, y + 2, { width: 80 });
        doc.text(p.turno, 330, y + 2, { width: 55 });
        doc.text(String(p.quantidade), 385, y + 2, { width: 45, align: "right" });
        doc.text(String(p.estoqueMinimo), 435, y + 2, { width: 45, align: "right" });

        const statusColor =
          p.status === "Crítico" ? "#DC2626" : p.status === "Baixo" ? "#D97706" : "#16A34A";
        doc
          .fillColor(statusColor)
          .font("Helvetica-Bold")
          .text(p.status, 485, y + 2, { width: 65, align: "center" });
        doc.font("Helvetica");

        y += 16;
      });

      doc.end();
    } catch (err) {
      return next(err);
    }
  }
);

router.get(
  "/movements.csv",
  requireAuth,
  validateQuery(exportMovementsQuerySchema),
  async (req, res, next) => {
    try {
      const movements: Movement[] = await movementsService.getMovementsForExport(req.query as any);

      const headers = [
        "ID",
        "Data/Hora",
        "Data",
        "SKU",
        "Produto",
        "Tipo",
        "Quantidade",
        "Saldo Anterior",
        "Saldo Posterior",
        "Usuário",
        "Fornecedor",
        "Fabricante",
        "Motivo/Descrição",
      ];

      const lines = [headers.join(";")];

      for (const m of movements) {
        const row = [
          m.id,
          formatIsoDateTimeToBr(m.criadoEm),
          formatIsoDateToBr(m.data),
          m.sku,
          m.produtoNome,
          m.tipo,
          m.quantidade,
          m.saldoAnterior,
          m.saldoPosterior,
          m.usuarioNome,
          m.fornecedor || "",
          m.fabricante || "",
          m.motivo || m.descricao || "",
        ].map(escapeCsvCell);

        lines.push(row.join(";"));
      }

      // BOM UTF-8 (\uFEFF) para abrir acentuação e colunas corretamente no Excel pt-BR
      const csvContent = "\uFEFF" + lines.join("\r\n");

      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", 'attachment; filename="movimentacoes.csv"');
      return res.send(csvContent);
    } catch (err) {
      return next(err);
    }
  }
);

router.get(
  "/movements.pdf",
  requireAuth,
  validateQuery(exportMovementsQuerySchema),
  async (req, res, next) => {
    try {
      const movements: Movement[] = await movementsService.getMovementsForExport(req.query as any);

      const doc = new PDFDocument({ margin: 40, size: "A4" });

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", 'attachment; filename="movimentacoes.pdf"');

      doc.pipe(res);

      doc.rect(0, 0, doc.page.width, 54).fill("#111B2E");
      doc
        .fillColor("#FFFFFF")
        .fontSize(16)
        .font("Helvetica-Bold")
        .text("ToolTrack - Histórico de Movimentações", 40, 18);

      doc.fillColor("#475569").fontSize(9).font("Helvetica");
      doc.text(`Gerado em: ${formatIsoDateTimeToBr(new Date().toISOString())}`, 40, 68);
      doc.text(`Total de movimentações: ${movements.length}`, 40, 82);

      let y = 105;

      doc.rect(40, y, doc.page.width - 80, 20).fill("#2F4A85");
      doc.fillColor("#FFFFFF").fontSize(8).font("Helvetica-Bold");
      doc.text("Data/Hora", 45, y + 6, { width: 85 });
      doc.text("SKU", 130, y + 6, { width: 55 });
      doc.text("Produto", 185, y + 6, { width: 115 });
      doc.text("Tipo", 300, y + 6, { width: 50, align: "center" });
      doc.text("Qtd.", 350, y + 6, { width: 40, align: "right" });
      doc.text("Saldo Ant. -> Post.", 395, y + 6, { width: 75, align: "center" });
      doc.text("Usuário", 475, y + 6, { width: 75 });

      y += 22;
      doc.font("Helvetica").fontSize(8);

      movements.forEach((m, index) => {
        if (y > 770) {
          doc.addPage();
          y = 40;
        }

        if (index % 2 === 1) {
          doc.rect(40, y - 2, doc.page.width - 80, 16).fill("#F8FAFC");
        }

        doc.fillColor("#1E293B");
        doc.text(formatIsoDateTimeToBr(m.criadoEm), 45, y + 2, { width: 85 });
        doc.text(m.sku, 130, y + 2, { width: 55 });
        doc.text(m.produtoNome, 185, y + 2, { width: 115 });

        const tipoColor =
          m.tipo === "ENTRADA" ? "#16A34A" : m.tipo === "SAIDA" ? "#DC2626" : "#D97706";
        doc
          .fillColor(tipoColor)
          .font("Helvetica-Bold")
          .text(m.tipo, 300, y + 2, { width: 50, align: "center" });
        doc.font("Helvetica");

        doc.fillColor("#1E293B");
        doc.text(String(m.quantidade), 350, y + 2, { width: 40, align: "right" });
        doc.text(`${m.saldoAnterior} -> ${m.saldoPosterior}`, 395, y + 2, {
          width: 75,
          align: "center",
        });
        doc.text(m.usuarioNome, 475, y + 2, { width: 75 });

        y += 16;
      });

      doc.end();
    } catch (err) {
      return next(err);
    }
  }
);

export default router;
