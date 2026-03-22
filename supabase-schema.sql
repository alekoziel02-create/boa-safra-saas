-- ──────────────────────────────────────────────
-- ENUMS
-- ──────────────────────────────────────────────
CREATE TYPE status_plantio_enum AS ENUM (
  'CULTIVANDO', 'COLHENDO', 'COLHIDO', 'FINALIZADO', 'AGUARDANDO'
);

-- ──────────────────────────────────────────────
-- TABELA: cadastro
-- ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cadastro (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome             TEXT NOT NULL,
  cpf_cnpj         TEXT UNIQUE,
  codigo_postal    TEXT,
  regiao           TEXT,
  rua              TEXT,
  cidade           TEXT,
  bairro           TEXT,
  uf               TEXT,
  inscricao_estadual TEXT,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ──────────────────────────────────────────────
-- TABELA: integrado
-- ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS integrado (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cadastro_id           UUID REFERENCES cadastro(id) ON DELETE SET NULL,
  cod_fornecedor        TEXT,
  codigo                TEXT,
  codigo_coop           TEXT,
  renasem               TEXT,
  art                   TEXT,
  nome_produtor         TEXT,
  tipo_contrato         TEXT,
  local_beneficiamento  TEXT,
  safra                 TEXT,
  inscricao_estadual    TEXT,
  integrado             TEXT,
  propriedade           TEXT,
  municipio             TEXT,
  uf                    TEXT,
  cod_responsavel       TEXT,
  responsavel           TEXT,
  assistente            TEXT,
  cultivar              TEXT,
  obtentor              TEXT,
  tecnologia            TEXT,
  area_ha               NUMERIC,
  meta_ha               NUMERIC,
  area_plantada_ha      NUMERIC,
  diferenca             NUMERIC,
  yield_val             NUMERIC,
  toneladas             NUMERIC,
  status_plantio        status_plantio_enum,
  tipo_campo            TEXT,
  produtividade_est_ton NUMERIC,
  status_pedido         TEXT,
  nr_pedido             TEXT,
  nr_contrato           TEXT,
  cultivar_uf           TEXT,
  pop_recomendada       NUMERIC,
  pop_plantada          NUMERIC,
  volume_calculado_bag  NUMERIC,
  volume_bag            NUMERIC,
  volume_diferenca_bag  NUMERIC,
  tratamento            TEXT,
  valor_total           NUMERIC,
  valor_ha              NUMERIC,
  obs                   TEXT,
  created_at            TIMESTAMPTZ DEFAULT NOW(),
  updated_at            TIMESTAMPTZ DEFAULT NOW()
);

-- ──────────────────────────────────────────────
-- TABELA: campos
-- ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS campos (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  integrado_id          UUID REFERENCES integrado(id) ON DELETE SET NULL,
  codigo_coop           TEXT,
  codigo_campo          TEXT,
  renasem               TEXT,
  produtor              TEXT,
  local_beneficiamento  TEXT,
  safra                 TEXT,
  cooperado             TEXT,
  cpf_cnpj              TEXT,
  propriedade           TEXT,
  inscricao_estadual    TEXT,
  talhao                TEXT,
  irrigacao             TEXT,
  municipio             TEXT,
  uf                    TEXT,
  responsavel           TEXT,
  assistente            TEXT,
  cultivar              TEXT,
  obtentor              TEXT,
  tecnologia            TEXT,
  cat_base              TEXT,
  cat_inscricao         TEXT,
  area_ha               NUMERIC,
  estande               NUMERIC,
  cultura_anterior      TEXT,
  produtividade_sc60kg  NUMERIC,
  volume_kg             NUMERIC,
  ciclo                 TEXT,
  data_base             DATE,
  data_plantio_inicio   DATE,
  data_plantio_fim      DATE,
  mes                   TEXT,
  semana_plantio        TEXT,
  latitude              NUMERIC,
  longitude             NUMERIC,
  prazo_inscricao       DATE,
  prev_florescimento    DATE,
  prev_enchimento       DATE,
  estadio_fenologico    TEXT,
  prev_colheita         DATE,
  prev_semana_colheita  TEXT,
  situacao              TEXT,
  data_colheita         DATE,
  area_colhida          NUMERIC,
  area_descartada       NUMERIC,
  nota                  TEXT,
  motivo                TEXT,
  created_at            TIMESTAMPTZ DEFAULT NOW(),
  updated_at            TIMESTAMPTZ DEFAULT NOW()
);

-- ──────────────────────────────────────────────
-- updated_at trigger
-- ──────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_cadastro_updated_at
  BEFORE UPDATE ON cadastro
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_integrado_updated_at
  BEFORE UPDATE ON integrado
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_campos_updated_at
  BEFORE UPDATE ON campos
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ──────────────────────────────────────────────
-- ROLE FUNCTION (reads app_metadata)
-- ──────────────────────────────────────────────
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS TEXT AS $$
  SELECT COALESCE(
    (auth.jwt() -> 'app_metadata' ->> 'role'),
    'visualizador'
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- ──────────────────────────────────────────────
-- RLS
-- ──────────────────────────────────────────────
ALTER TABLE cadastro ENABLE ROW LEVEL SECURITY;
ALTER TABLE integrado ENABLE ROW LEVEL SECURITY;
ALTER TABLE campos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "leitura_autenticados" ON cadastro FOR SELECT TO authenticated USING (true);
CREATE POLICY "leitura_autenticados" ON integrado FOR SELECT TO authenticated USING (true);
CREATE POLICY "leitura_autenticados" ON campos    FOR SELECT TO authenticated USING (true);

CREATE POLICY "escrita_admin" ON cadastro  FOR INSERT TO authenticated WITH CHECK (get_user_role() = 'admin');
CREATE POLICY "escrita_admin" ON integrado FOR INSERT TO authenticated WITH CHECK (get_user_role() = 'admin');
CREATE POLICY "escrita_admin" ON campos    FOR INSERT TO authenticated WITH CHECK (get_user_role() = 'admin');

CREATE POLICY "edicao_admin" ON cadastro  FOR UPDATE TO authenticated USING (get_user_role() = 'admin');
CREATE POLICY "edicao_admin" ON integrado FOR UPDATE TO authenticated USING (get_user_role() = 'admin');
CREATE POLICY "edicao_admin" ON campos    FOR UPDATE TO authenticated USING (get_user_role() = 'admin');

-- ──────────────────────────────────────────────
-- VIEW: integrado_kpis
-- ──────────────────────────────────────────────
CREATE OR REPLACE VIEW integrado_kpis AS
SELECT
  COUNT(*)                                               AS total_contratos,
  COALESCE(SUM(area_ha), 0)                              AS area_total,
  COUNT(*) FILTER (WHERE status_plantio = 'CULTIVANDO')  AS cultivando,
  COUNT(*) FILTER (WHERE status_plantio = 'COLHENDO')    AS colhendo,
  COUNT(*) FILTER (WHERE status_plantio = 'COLHIDO')     AS colhido,
  COUNT(*) FILTER (WHERE status_plantio = 'FINALIZADO')  AS finalizado,
  COUNT(*) FILTER (WHERE status_plantio = 'AGUARDANDO')  AS aguardando,
  COALESCE(SUM(volume_bag), 0)                           AS volume_total_bag,
  COALESCE(SUM(valor_total), 0)                          AS valor_total
FROM integrado;

-- ──────────────────────────────────────────────
-- VIEW: campo_kpis
-- ──────────────────────────────────────────────
CREATE OR REPLACE VIEW campo_kpis AS
SELECT
  COUNT(*)                              AS total_campos,
  COALESCE(SUM(area_ha), 0)             AS area_total,
  COALESCE(SUM(area_colhida), 0)        AS area_colhida,
  COALESCE(SUM(volume_kg), 0)           AS volume_total_kg,
  COALESCE(AVG(produtividade_sc60kg), 0) AS produtividade_media
FROM campos;
