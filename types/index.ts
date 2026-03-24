// types/index.ts

export type UserRole = "admin" | "operador" | "visualizador";

// ─── CADASTRO ────────────────────────────────────────────────
export interface Cadastro {
  id: string;
  nome: string;
  cpf_cnpj: string | null;
  codigo_postal: string | null;
  regiao: string | null;
  rua: string | null;
  cidade: string | null;
  bairro: string | null;
  uf: string | null;
  inscricao_estadual: string | null;
  created_at: string;
  updated_at: string;
}
export type CadastroInsert = Omit<Cadastro, "id" | "created_at" | "updated_at">;
export type CadastroUpdate = Partial<CadastroInsert>;

// ─── INTEGRADO ───────────────────────────────────────────────
export type StatusPlantio =
  | "CULTIVANDO"
  | "COLHENDO"
  | "COLHIDO"
  | "FINALIZADO"
  | "AGUARDANDO";

export interface Integrado {
  id: string;
  cadastro_id: string | null;
  cod_fornecedor: string | null;
  codigo: string | null;
  codigo_coop: string | null;
  renasem: string | null;
  art: string | null;
  nome_produtor: string | null;
  tipo_contrato: string | null;
  local_beneficiamento: string | null;
  safra: string | null;
  inscricao_estadual: string | null;
  integrado: string | null;
  propriedade: string | null;
  municipio: string | null;
  uf: string | null;
  cod_responsavel: string | null;
  responsavel: string | null;
  assistente: string | null;
  cultivar: string | null;
  obtentor: string | null;
  tecnologia: string | null;
  area_ha: number | null;
  meta_ha: number | null;
  area_plantada_ha: number | null;
  diferenca: number | null;
  yield_val: number | null;
  toneladas: number | null;
  status_plantio: StatusPlantio | null;
  tipo_campo: string | null;
  produtividade_est_ton: number | null;
  status_pedido: string | null;
  nr_pedido: string | null;
  nr_contrato: string | null;
  cultivar_uf: string | null;
  pop_recomendada: number | null;
  pop_plantada: number | null;
  volume_calculado_bag: number | null;
  volume_bag: number | null;
  volume_diferenca_bag: number | null;
  tratamento: string | null;
  valor_total: number | null;
  valor_ha: number | null;
  obs: string | null;
  created_at: string;
  updated_at: string;
}
export type IntegradoInsert = Omit<Integrado, "id" | "created_at" | "updated_at">;
export type IntegradoUpdate = Partial<IntegradoInsert>;

export interface IntegradoKpis {
  total_contratos: number;
  area_total: number;
  cultivando: number;
  colhendo: number;
  colhido: number;
  finalizado: number;
  aguardando: number;
  volume_total_bag: number;
  valor_total: number;
  toneladas_total: number;
}

// ─── CAMPO ───────────────────────────────────────────────────
export interface Campo {
  id: string;
  integrado_id: string | null;
  codigo_coop: string | null;
  codigo_campo: string | null;
  renasem: string | null;
  produtor: string | null;
  local_beneficiamento: string | null;
  safra: string | null;
  cooperado: string | null;
  cpf_cnpj: string | null;
  propriedade: string | null;
  inscricao_estadual: string | null;
  talhao: string | null;
  irrigacao: string | null;
  municipio: string | null;
  uf: string | null;
  responsavel: string | null;
  assistente: string | null;
  cultivar: string | null;
  obtentor: string | null;
  tecnologia: string | null;
  cat_base: string | null;
  cat_inscricao: string | null;
  area_ha: number | null;
  estande: number | null;
  cultura_anterior: string | null;
  produtividade_sc60kg: number | null;
  volume_kg: number | null;
  ciclo: string | null;
  data_base: string | null;
  data_plantio_inicio: string | null;
  data_plantio_fim: string | null;
  mes: string | null;
  semana_plantio: string | null;
  latitude: number | null;
  longitude: number | null;
  prazo_inscricao: string | null;
  prev_florescimento: string | null;
  prev_enchimento: string | null;
  estadio_fenologico: string | null;
  prev_colheita: string | null;
  prev_semana_colheita: string | null;
  situacao: string | null;
  data_colheita: string | null;
  area_colhida: number | null;
  area_descartada: number | null;
  nota: string | null;
  motivo: string | null;
  created_at: string;
  updated_at: string;
}
export type CampoInsert = Omit<Campo, "id" | "created_at" | "updated_at">;
export type CampoUpdate = Partial<CampoInsert>;

export interface CampoKpis {
  total_campos: number;
  area_total: number;
  area_colhida: number;
  volume_total_kg: number;
  produtividade_media: number;
}

// ─── USUÁRIO ─────────────────────────────────────────────────
export interface AppUser {
  id: string;
  email: string;
  nome: string;
  role: UserRole;
  created_at: string;
}
