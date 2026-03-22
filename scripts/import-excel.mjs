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
const sheetCadastro =
  wb.Sheets["CADASTRO"] ??
  wb.Sheets["cadastro"] ??
  wb.Sheets[wb.SheetNames[0]];

if (sheetCadastro) {
  const rows = XLSX.utils.sheet_to_json(sheetCadastro);
  const mapped = rows
    .map((r) => ({
      nome: r["NOME"] ?? r["Nome"] ?? r["nome"] ?? null,
      cpf_cnpj: r["CPF/CNPJ"] ?? r["CPF"] ?? r["CNPJ"] ?? null,
      cidade: r["CIDADE"] ?? r["Cidade"] ?? null,
      uf: r["UF"] ?? null,
      regiao: r["REGIÃO"] ?? r["REGIAO"] ?? r["Região"] ?? null,
      rua: r["RUA"] ?? r["Rua"] ?? r["ENDEREÇO"] ?? null,
      bairro: r["BAIRRO"] ?? r["Bairro"] ?? null,
      codigo_postal: r["CEP"] ?? null,
      inscricao_estadual:
        r["INSCRIÇÃO ESTADUAL"] ?? r["INSCRICAO ESTADUAL"] ?? null,
    }))
    .filter((r) => r.nome);

  if (mapped.length > 0) {
    const { error } = await supabase
      .from("cadastro")
      .upsert(mapped, { onConflict: "cpf_cnpj" });
    if (error) console.error("Erro CADASTRO:", error.message);
    else console.log(`✓ CADASTRO: ${mapped.length} linhas importadas`);
  } else {
    console.log("CADASTRO: nenhuma linha encontrada");
  }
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
        Number(r["ÁREA (HA)"] ?? r["AREA HA"] ?? r["ÁREA"] ?? 0) || null,
      status_plantio:
        r["STATUS PLANTIO"] ?? r["STATUS"] ?? r["Status"] ?? null,
      tipo_campo: r["TIPO CAMPO"] ?? r["Tipo Campo"] ?? null,
      tipo_contrato: r["TIPO CONTRATO"] ?? r["Tipo Contrato"] ?? null,
      responsavel:
        r["RESPONSÁVEL"] ??
        r["RESPONSAVEL"] ??
        r["Responsável"] ??
        null,
      assistente: r["ASSISTENTE"] ?? r["Assistente"] ?? null,
      valor_total:
        Number(r["VALOR TOTAL"] ?? r["Valor Total"] ?? 0) || null,
      volume_bag:
        Number(
          r["VOLUME (BAG)"] ??
            r["VOLUME BAG"] ??
            r["Volume (bag)"] ??
            0
        ) || null,
      cod_fornecedor:
        r["COD. FORNECEDOR"] ?? r["CÓDIGO FORNECEDOR"] ?? null,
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
        Number(r["ÁREA (HA)"] ?? r["AREA HA"] ?? r["ÁREA"] ?? 0) || null,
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
