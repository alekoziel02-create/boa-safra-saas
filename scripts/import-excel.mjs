// scripts/import-excel.mjs
// Usage: node scripts/import-excel.mjs <path-to-excel.xlsx>
// Imports all 3 tabs (CADASTRO, INTEGRADO, CAMPO) from the Excel file into Supabase

import { createClient } from "@supabase/supabase-js";
import * as XLSX from "xlsx";
import { readFileSync } from "fs";

const url =
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error(
    "ERROR: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set"
  );
  process.exit(1);
}

const filePath = process.argv[2];
if (!filePath) {
  console.error("Usage: node scripts/import-excel.mjs <file.xlsx>");
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const wb = XLSX.read(readFileSync(filePath));
console.log("Abas disponíveis:", wb.SheetNames);

// ── CADASTRO ──────────────────────────────────────────────────────────────────
// NOTE: The CADASTRO sheet headers are misaligned with the actual data columns.
// The real column layout (by position) is:
//   [0] COD Fornecedor  [1] seq  [2] Nome  [3] Código postal  [4] UF
//   [5] Rua  [6] Cidade  [7] Bairro  [8] CNPJ  [9] CPF
//   [10] Inscrição Estadual  [11] CPF/CNPJ
// We use header:1 (positional) to read the data correctly.
const sheetCadastro =
  wb.Sheets["CADASTRO"] ??
  wb.Sheets["cadastro"] ??
  wb.Sheets[wb.SheetNames[0]];

if (sheetCadastro) {
  const rawRows = XLSX.utils.sheet_to_json(sheetCadastro, {
    header: 1,
    defval: null,
  });
  // Skip header row (index 0)
  const dataRows = rawRows.slice(1);
  const mapped = dataRows
    .map((r) => ({
      // Only include columns that exist in the cadastro table schema
      nome: r[2] ?? null,
      codigo_postal: r[3] ? String(r[3]) : null,
      uf: r[4] ?? null,
      rua: r[5] ?? null,
      cidade: r[6] ?? null,
      bairro: r[7] ?? null,
      inscricao_estadual: r[10] ? String(r[10]) : null,
      // cpf_cnpj: use col[11] (combined) — the unique conflict key
      cpf_cnpj: r[11] ? String(r[11]) : null,
    }))
    .filter((r) => r.nome);

  // Deduplicate by cpf_cnpj — keep last occurrence to avoid
  // "ON CONFLICT DO UPDATE command cannot affect row a second time"
  const deduped = Object.values(
    mapped.reduce((acc, r) => {
      const key = r.cpf_cnpj ?? r.nome;
      acc[key] = r;
      return acc;
    }, {})
  );

  if (deduped.length > 0) {
    const { error } = await supabase
      .from("cadastro")
      .upsert(deduped, { onConflict: "cpf_cnpj" });
    if (error) console.error("Erro CADASTRO:", error.message);
    else console.log(`✓ CADASTRO: ${deduped.length} linhas importadas (${mapped.length} no total, ${mapped.length - deduped.length} duplicatas removidas)`);
  } else {
    console.log("CADASTRO: nenhuma linha encontrada");
  }
}

// ── Helpers ────────────────────────────────────────────────────────────────────
const VALID_STATUS_PLANTIO = new Set([
  "CULTIVANDO",
  "COLHENDO",
  "COLHIDO",
  "FINALIZADO",
  "AGUARDANDO",
]);

/**
 * Normalizes a status_plantio value to a valid enum member or null.
 * Values like "SEQUEIRO" and "IRRIGADO" (which describe irrigation type,
 * not planting status) are not valid enum members and must become null.
 */
function normalizeStatusPlantio(value) {
  if (value == null) return null;
  const normalized = String(value).trim().toUpperCase();
  return VALID_STATUS_PLANTIO.has(normalized) ? normalized : null;
}

// ── INTEGRADO ─────────────────────────────────────────────────────────────────
const sheetIntegrado =
  wb.Sheets["INTEGRADO"] ??
  wb.Sheets["integrado"] ??
  wb.Sheets[wb.SheetNames[1]];

if (sheetIntegrado) {
  const rows = XLSX.utils.sheet_to_json(sheetIntegrado);
  const mapped = rows
    .map((r) => ({
      nome_produtor:
        r["NOME PRODUTOR"] ??
        r["PRODUTOR"] ??
        r["Nome Produtor"] ??
        null,
      safra: r["SAFRA"] ?? r["Safra"] ?? null,
      uf: r["UF"] ?? null,
      municipio:
        r["MUNICÍPIO"] ?? r["MUNICIPIO"] ?? r["Município"] ?? null,
      cultivar: r["CULTIVAR"] ?? r["Cultivar"] ?? null,
      area_ha:
        Number(r["ÁREA (HÁ)"] ?? r["ÁREA (HA)"] ?? r["AREA HA"] ?? r["ÁREA"] ?? 0) || null,
      status_plantio: normalizeStatusPlantio(
        r["STATUS PLANTIO"] ?? r["STATUS"] ?? r["Status"] ?? null
      ),
      tipo_campo: r["TIPO CAMPO"] ?? r["Tipo Campo"] ?? null,
      tipo_contrato: r["TIPO CONTRATO"] ?? r["Tipo Contrato"] ?? null,
      responsavel:
        r["RESPONSÁVEL"] ??
        r["RESPONSAVEL"] ??
        r["Responsável"] ??
        null,
      assistente: r["ASSISTENTE"] ?? r["Assistente"] ?? null,
      valor_total:
        Number(r["VALOR TOTAL (R$)"] ?? r["VALOR TOTAL"] ?? r["Valor Total"] ?? 0) || null,
      volume_bag:
        Number(
          r["VOLUME (BAG)"] ??
            r["VOLUME BAG"] ??
            r["Volume (bag)"] ??
            0
        ) || null,
      toneladas:
        Number(
          r["TONELADAS"] ??
            r["Toneladas"] ??
            r["TONELADA"] ??
            r["TON"] ??
            r["Ton"] ??
            0
        ) || null,
      meta_ha:
        Number(r["META (HÁ)"] ?? r["META (HA)"] ?? r["META HA"] ?? r["META"] ?? 0) || null,
      area_plantada_ha:
        Number(r["ÁREA PLANTADA (HA)"] ?? r["AREA PLANTADA"] ?? r["ÁREA PLANTADA"] ?? 0) || null,
      nr_contrato: r["NR CONTRATO"] ?? r["Nº CONTRATO"] ?? r["NR. CONTRATO"] ?? null,
      nr_pedido: r["NR PEDIDO"] ?? r["Nº PEDIDO"] ?? r["NR. PEDIDO"] ?? null,
      cod_fornecedor:
        r["COD.FORNECEDOR"] ?? r["COD. FORNECEDOR"] ?? r["CÓDIGO FORNECEDOR"] ?? null,
      codigo_coop: r["CÓDIGO COOP"] ?? r["COD COOP"] ?? null,
      renasem: r["RENASEM"] ?? null,
      local_beneficiamento:
        r["LOCAL BENEFICIAMENTO"] ??
        r["LOCAL DE BENEFICIAMENTO"] ??
        null,
      propriedade: r["PROPRIEDADE"] ?? null,
      obtentor: r["OBTENTOR"] ?? null,
      tecnologia: r["TECNOLOGIA"] ?? null,
    }))
    .filter((r) => r.nome_produtor);

  if (mapped.length > 0) {
    const { error } = await supabase.from("integrado").upsert(mapped);
    if (error) console.error("Erro INTEGRADO:", error.message);
    else
      console.log(`✓ INTEGRADO: ${mapped.length} linhas importadas`);
  } else {
    console.log("INTEGRADO: nenhuma linha encontrada");
  }
}

// ── CAMPO ─────────────────────────────────────────────────────────────────────
const sheetCampo =
  wb.Sheets["CAMPO"] ??
  wb.Sheets["campo"] ??
  wb.Sheets[wb.SheetNames[2]];

if (sheetCampo) {
  const rows = XLSX.utils.sheet_to_json(sheetCampo);
  const mapped = rows
    .map((r) => ({
      produtor: r["PRODUTOR"] ?? r["Produtor"] ?? null,
      cooperado: r["COOPERADO"] ?? r["Cooperado"] ?? null,
      cultivar: r["CULTIVAR"] ?? r["Cultivar"] ?? null,
      municipio:
        r["MUNICÍPIO"] ?? r["MUNICIPIO"] ?? r["Município"] ?? null,
      uf: r["UF"] ?? null,
      area_ha:
        Number(r["ÁREA (HÁ)"] ?? r["ÁREA (HA)"] ?? r["AREA HA"] ?? r["ÁREA"] ?? 0) || null,
      situacao:
        r["SITUAÇÃO"] ??
        r["SITUACAO"] ??
        r["Situação"] ??
        r["SITUAÇÃO"] ??
        null,
      produtividade_sc60kg:
        Number(
          r["PRODUTIVIDADE (SC 60KG)"] ??
            r["PRODUTIVIDADE"] ??
            r["Produtividade (sc 60KG)"] ??
            0
        ) || null,
      talhao: r["TALHÃO"] ?? r["TALHAO"] ?? r["Talhão"] ?? null,
      safra: r["SAFRA"] ?? r["Safra"] ?? null,
      local_beneficiamento:
        r["LOCAL DE BENEFICIAMENTO"] ??
        r["LOCAL BENEFICIAMENTO"] ??
        null,
      propriedade: r["PROPRIEDADE"] ?? r["Propriedade"] ?? null,
      codigo_coop: r["CÓDIGO COOP"] ?? r["CODIGO COOP"] ?? null,
      codigo_campo: r["CÓDIGO CAMPO"] ?? r["CODIGO CAMPO"] ?? null,
      renasem: r["RENASEM"] ?? null,
      cpf_cnpj: r["CPF/CNPJ"] ?? null,
      responsavel:
        r["RESPONSAVEL"] ??
        r["RESPONSÁVEL"] ??
        r["Responsável"] ??
        null,
      assistente: r["ASSISTENTE"] ?? r["Assistente"] ?? null,
      irrigacao: r["IRRIGAÇÃO"] ?? r["IRRIGACAO"] ?? null,
      obtentor: r["OBTENTOR"] ?? null,
      tecnologia: r["TECNOLOGIA"] ?? null,
      cat_base: r["CAT. BASE"] ?? r["CAT BASE"] ?? null,
      cat_inscricao:
        r["CAT. INSCRIÇÃO"] ?? r["CAT INSCRICAO"] ?? null,
      estande: Number(r["ESTANDE"] ?? 0) || null,
      cultura_anterior:
        r["CULTURA ANTERIOR"] ?? r["Cultura Anterior"] ?? null,
      volume_kg:
        Number(r["VOLUME (KG)"] ?? r["VOLUME KG"] ?? 0) || null,
      ciclo: r["CICLO"] ?? r["Ciclo"] ?? null,
      area_colhida:
        Number(r["ÁREA COLHIDA"] ?? r["AREA COLHIDA"] ?? 0) || null,
      area_descartada:
        Number(
          r["ÁREA DESCARTADA"] ?? r["AREA DESCARTADA"] ?? 0
        ) || null,
      nota: r["NOTA"] ? String(r["NOTA"]) : null,
      motivo: r["MOTIVO"] ?? r["Motivo"] ?? null,
      estadio_fenologico:
        r["ESTÁDIO FENOLÓGICO"] ??
        r["ESTADIO FENOLOGICO"] ??
        r["Estádio Fenológico"] ??
        null,
    }))
    .filter((r) => r.produtor);

  if (mapped.length > 0) {
    const { error } = await supabase.from("campos").upsert(mapped);
    if (error) console.error("Erro CAMPO:", error.message);
    else console.log(`✓ CAMPO: ${mapped.length} linhas importadas`);
  } else {
    console.log("CAMPO: nenhuma linha encontrada");
  }
}

console.log("\nImportação concluída.");
