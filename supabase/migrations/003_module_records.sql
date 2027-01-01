-- ============================================================================
-- 003_module_records.sql
-- Persistance serveur générique des espaces de travail des 31 modules REOS ONE.
--
-- Une même table stocke les enregistrements (lignes) de tous les modules,
-- isolés par organisation (multi-tenant) et par module_key.
-- Le contenu métier d'une ligne est conservé dans `values` (tableau JSONB
-- aligné sur les colonnes déclarées dans src/config/module-workspace.ts).
--
-- Migration ADDITIVE et IDÉMPOTENTE : ne supprime aucune table existante.
-- À exécuter dans Supabase SQL Editor (projet bvocfurbbrtprqebcajp).
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS public.module_records (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  module_key      VARCHAR(64) NOT NULL,
  record_id       VARCHAR(128) NOT NULL,
  values          JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_by      UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_by      UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at      TIMESTAMPTZ,
  CONSTRAINT module_records_org_module_record_uniq
    UNIQUE (organization_id, module_key, record_id)
);

-- Indexes --------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_module_records_org_module
  ON public.module_records (organization_id, module_key)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_module_records_updated_at
  ON public.module_records (organization_id, module_key, updated_at);

CREATE INDEX IF NOT EXISTS idx_module_records_module_key
  ON public.module_records (module_key);

-- updated_at trigger ---------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_module_records_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_module_records_updated_at ON public.module_records;
CREATE TRIGGER trg_module_records_updated_at
  BEFORE UPDATE ON public.module_records
  FOR EACH ROW
  EXECUTE FUNCTION public.set_module_records_updated_at();

-- RLS ------------------------------------------------------------------------
ALTER TABLE public.module_records ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS module_records_select ON public.module_records;
CREATE POLICY module_records_select ON public.module_records
  FOR SELECT
  USING (
    deleted_at IS NULL
    AND public.is_org_member(organization_id, auth.uid())
  );

DROP POLICY IF EXISTS module_records_insert ON public.module_records;
CREATE POLICY module_records_insert ON public.module_records
  FOR INSERT
  WITH CHECK (
    public.is_org_member(organization_id, auth.uid())
  );

DROP POLICY IF EXISTS module_records_update ON public.module_records;
CREATE POLICY module_records_update ON public.module_records
  FOR UPDATE
  USING (public.is_org_member(organization_id, auth.uid()))
  WITH CHECK (public.is_org_member(organization_id, auth.uid()));

DROP POLICY IF EXISTS module_records_delete ON public.module_records;
CREATE POLICY module_records_delete ON public.module_records
  FOR DELETE
  USING (public.is_org_member(organization_id, auth.uid()));

-- Note : les routes API REOS ONE vérifient aussi l'appartenance à
-- l'organisation côté serveur (défense en profondeur) et utilisent la clé
-- service_role pour les opérations système ; RLS reste la garantie base.
