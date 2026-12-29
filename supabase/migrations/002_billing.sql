-- ============================================================================
-- REOS ONE — Module Tarification et Abonnements (CAH)
-- Nouvelles tables: plans, plan_features, plan_limits, subscriptions,
-- subscription_items, trials, trial_events, promotions, coupons,
-- invoices, payments, transactions, usage_records, storage_usage,
-- ai_usage, additional_services, billing_customers, billing_events,
-- currencies, tax_rules, subscription_history.
-- La formule FREE permanente est supprimée ; l'essai gratuit dure 72 h.
-- ============================================================================

-- Helper: super admin check (same pattern as 001_initial_schema)
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'super_admin'
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

-- ============================================================================
-- DEVises et règles de TVA
-- ============================================================================

-- billing_currencies
DROP TABLE IF EXISTS "billing_currencies" CASCADE;
CREATE TABLE billing_currencies (
  code VARCHAR(3) PRIMARY KEY,
  name VARCHAR(50) NOT NULL,
  symbol VARCHAR(8) NOT NULL,
  decimal_places INTEGER NOT NULL DEFAULT 2,
  exchange_rate NUMERIC(12,6) NOT NULL DEFAULT 1.0, -- units of `code` per 1 EUR
  is_base BOOLEAN NOT NULL DEFAULT FALSE
);

INSERT INTO billing_currencies (code, name, symbol, decimal_places, exchange_rate, is_base) VALUES
  ('EUR', 'Euro', '€', 2, 1.0, TRUE),
  ('USD', 'Dollar US', '$', 2, 0.92, FALSE),
  ('GBP', 'Livre sterling', '£', 2, 0.79, FALSE),
  ('CAD', 'Dollar canadien', 'CA$', 2, 1.36, FALSE);

-- billing_tax_rules
DROP TABLE IF EXISTS "billing_tax_rules" CASCADE;
CREATE TABLE billing_tax_rules (
  country_code VARCHAR(2) PRIMARY KEY,
  country_name VARCHAR(50) NOT NULL,
  tax_rate NUMERIC(5,2) NOT NULL DEFAULT 20.00, -- e.g. 20.00 => 20%
  is_default BOOLEAN NOT NULL DEFAULT FALSE
);

INSERT INTO billing_tax_rules (country_code, country_name, tax_rate) VALUES
  ('FR', 'France', 20.00),
  ('DE', 'Allemagne', 19.00),
  ('IT', 'Italie', 22.00),
  ('GB', 'Royaume-Uni', 20.00),
  ('US', 'États-Unis', 0.00);

-- ============================================================================
-- Catalogue de fonctionnalités
-- ============================================================================

-- billing_feature_catalog
DROP TABLE IF EXISTS "billing_feature_catalog" CASCADE;
CREATE TABLE billing_feature_catalog (
  feature_key VARCHAR(100) PRIMARY KEY,
  feature_name TEXT NOT NULL
);

INSERT INTO billing_feature_catalog (feature_key, feature_name) VALUES
  ('core-ownership', 'Gestion des terrains et propriétés'),
  ('core-documents', 'Gestion documentaire'),
  ('core-budget', 'Estimation budgétaire'),
  ('core-tasks', 'Suivi des travaux'),
  ('core-expenses', 'Gestion des dépenses'),
  ('core-pdf-reports', 'Rapports PDF standards'),
  ('ai-limited', 'Assistant IA avec quota limité'),
  ('email-support', 'Support par email'),
  ('land-advanced', 'Gestion foncière avancée'),
  ('feasibility', 'Études de faisabilité'),
  ('admin', 'Gestion administrative'),
  ('architectural', 'Gestion des plans et documents architecturaux'),
  ('materials', 'Gestion des matériaux et fournisseurs'),
  ('quotes', 'Devis et demandes de prix'),
  ('gantt', 'Planning Gantt'),
  ('sites', 'Gestion des chantiers'),
  ('quality', 'Contrôle qualité'),
  ('finishes', 'Gestion des finitions'),
  ('crm-professional', 'CRM professionnel'),
  ('custom-reports', 'Rapports personnalisés'),
  ('ai-advanced', 'Assistant IA avancé'),
  ('automations-std', 'Automatisations standards'),
  ('priority-support', 'Support prioritaire'),
  ('multi-projects', 'Gestion multi-projets'),
  ('teams', 'Gestion des équipes'),
  ('subcontractors', 'Gestion des sous-traitants'),
  ('procurement', 'Gestion des achats et commandes'),
  ('stocks', 'Gestion des stocks'),
  ('finance-advanced', 'Gestion financière avancée'),
  ('contracts', 'Gestion des contrats'),
  ('incidents', 'Gestion des incidents et litiges'),
  ('suppliers', 'Gestion des fournisseurs'),
  ('immobilier', 'Gestion immobilière'),
  ('crm-advanced', 'CRM avancé'),
  ('workflows', 'Workflows automatisés'),
  ('api-standard', 'API standard'),
  ('finance-dashboards', 'Tableaux de bord financiers'),
  ('multi-orgs', 'Gestion multi-organisations et multi-filiales'),
  ('multi-countries', 'Gestion multi-pays'),
  ('multi-currencies', 'Gestion multi-devises'),
  ('investments', 'Gestion avancée des investissements'),
  ('patrimoine', 'Gestion du patrimoine immobilier'),
  ('bim', 'BIM et visualisation via intégrations compatibles'),
  ('sites-advanced', 'Gestion avancée des chantiers'),
  ('risks', 'Gestion des risques et contentieux'),
  ('finance-consolidated', 'Gestion financière consolidée'),
  ('ai-specialists', 'Agents IA spécialisés'),
  ('automations-advanced', 'Automatisations avancées'),
  ('api-advanced', 'API avancée'),
  ('permissions', 'Permissions personnalisées'),
  ('consolidated-reporting', 'Reporting consolidé'),
  ('priority-support-2', 'Support prioritaire renforcé'),
  ('custom-users', 'Utilisateurs personnalisés'),
  ('custom-projects', 'Projets personnalisés'),
  ('sso', 'SSO et authentification avancée'),
  ('api-custom', 'API personnalisées'),
  ('integrations', 'Intégrations ERP, CRM, BIM et comptabilité'),
  ('security', 'Sécurité renforcée'),
  ('sla', 'SLA contractuel'),
  ('dedicated-support', 'Support dédié'),
  ('training', 'Formation'),
  ('data-migration', 'Migration de données'),
  ('customization', 'Personnalisation de la plateforme');

-- ============================================================================
-- PLANS (6 offres)
-- ============================================================================

-- billing_plans
DROP TABLE IF EXISTS "billing_plans" CASCADE;
CREATE TABLE billing_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  billing_cycle VARCHAR(20) NOT NULL DEFAULT 'monthly'
    CHECK (billing_cycle IN ('monthly', 'annual', 'custom', 'trial')),
  price_monthly NUMERIC(12,2),
  price_annual NUMERIC(12,2),   -- annual = 10 x monthly (2 months free)
  old_price_monthly NUMERIC(12,2), -- struck-through old price (Business Plus: 499)
  trial_days INTEGER,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO billing_plans (code, name, description, billing_cycle, price_monthly, price_annual, old_price_monthly, trial_days, sort_order) VALUES
  ('trial', 'Essai gratuit', 'Accès temporaire aux fonctionnalités de découverte (72 heures)', 'trial', 0.00, NULL, NULL, 3, 0),
  ('individual', 'Individual', 'Idéal pour particuliers et petits cabinets', 'monthly', 19.00, 190.00, NULL, NULL, 1),
  ('professional', 'Professional', 'Pour professionnels de l’immobilier', 'monthly', 59.00, 590.00, NULL, NULL, 2),
  ('business', 'Business', 'Pour entreprises en croissance', 'monthly', 179.00, 1790.00, NULL, NULL, 3),
  ('business_plus', 'Business Plus', 'Offre premium avec tous les modules avancés (promotion -50 %)', 'monthly', 249.50, 2495.00, 499.00, NULL, 4),
  ('enterprise', 'Enterprise', 'Solution sur mesure pour grandes organisations', 'custom', NULL, NULL, NULL, NULL, 5)
ON CONFLICT (code) DO UPDATE
  SET name = EXCLUDED.name,
      description = EXCLUDED.description,
      billing_cycle = EXCLUDED.billing_cycle,
      price_monthly = EXCLUDED.price_monthly,
      price_annual = EXCLUDED.price_annual,
      old_price_monthly = EXCLUDED.old_price_monthly,
      trial_days = EXCLUDED.trial_days;

-- ============================================================================
-- plan_features / plan_limits
-- ============================================================================

-- billing_plan_features
DROP TABLE IF EXISTS "billing_plan_features" CASCADE;
CREATE TABLE billing_plan_features (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL REFERENCES billing_plans(id) ON DELETE CASCADE,
  feature_key VARCHAR(100) NOT NULL REFERENCES billing_feature_catalog(feature_key),
  sort_order INTEGER NOT NULL DEFAULT 0,
  UNIQUE (plan_id, feature_key)
);

-- billing_plan_limits
DROP TABLE IF EXISTS "billing_plan_limits" CASCADE;
CREATE TABLE billing_plan_limits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL REFERENCES billing_plans(id) ON DELETE CASCADE,
  limit_key VARCHAR(50) NOT NULL
    CHECK (limit_key IN ('max_users', 'max_projects', 'max_storage_gb', 'max_ai_credits')),
  limit_value NUMERIC(12,2),
  UNIQUE (plan_id, limit_key)
);

-- Essai (découverte): fonctionnalités de base
INSERT INTO billing_plan_features (plan_id, feature_key, sort_order)
SELECT p.id, f.feature_key,
       (SELECT COUNT(*) FROM billing_feature_catalog c WHERE c.feature_key < f.feature_key)
FROM billing_plans p
JOIN billing_feature_catalog f
  ON f.feature_key = ANY (ARRAY[
    'core-ownership','core-documents','core-budget','core-tasks','core-expenses',
    'core-pdf-reports','ai-limited','email-support'
  ])
WHERE p.code = 'trial';

-- Individual: même jeu de fonctionnalités que l'essai
INSERT INTO billing_plan_features (plan_id, feature_key, sort_order)
SELECT p.id, f.feature_key,
       (SELECT COUNT(*) FROM billing_feature_catalog c WHERE c.feature_key < f.feature_key)
FROM billing_plans p
JOIN billing_feature_catalog f
  ON f.feature_key = ANY (ARRAY[
    'core-ownership','core-documents','core-budget','core-tasks','core-expenses',
    'core-pdf-reports','ai-limited','email-support'
  ])
WHERE p.code = 'individual';

-- Professional: base + modules avancés
INSERT INTO billing_plan_features (plan_id, feature_key, sort_order)
SELECT p.id, f.feature_key,
       (SELECT COUNT(*) FROM billing_feature_catalog c WHERE c.feature_key < f.feature_key)
FROM billing_plans p
JOIN billing_feature_catalog f
  ON f.feature_key = ANY (ARRAY[
    'core-ownership','core-documents','core-budget','core-tasks','core-expenses',
    'core-pdf-reports','ai-limited','email-support',
    'land-advanced','feasibility','admin','architectural','materials','quotes',
    'gantt','sites','quality','finishes','crm-professional','custom-reports',
    'ai-advanced','automations-std','priority-support'
  ])
WHERE p.code = 'professional';

-- Business: Professional + modules Business
INSERT INTO billing_plan_features (plan_id, feature_key, sort_order)
SELECT p.id, f.feature_key,
       (SELECT COUNT(*) FROM billing_feature_catalog c WHERE c.feature_key < f.feature_key)
FROM billing_plans p
JOIN billing_feature_catalog f
  ON f.feature_key = ANY (ARRAY[
    'core-ownership','core-documents','core-budget','core-tasks','core-expenses',
    'core-pdf-reports','ai-limited','email-support',
    'land-advanced','feasibility','admin','architectural','materials','quotes',
    'gantt','sites','quality','finishes','crm-professional','custom-reports',
    'ai-advanced','automations-std','priority-support',
    'multi-projects','teams','subcontractors','procurement','stocks',
    'finance-advanced','contracts','incidents','suppliers','immobilier',
    'crm-advanced','workflows','api-standard','finance-dashboards'
  ])
WHERE p.code = 'business';

-- Business Plus: Business + modules avancés
INSERT INTO billing_plan_features (plan_id, feature_key, sort_order)
SELECT p.id, f.feature_key,
       (SELECT COUNT(*) FROM billing_feature_catalog c WHERE c.feature_key < f.feature_key)
FROM billing_plans p
JOIN billing_feature_catalog f
  ON f.feature_key = ANY (ARRAY[
    'core-ownership','core-documents','core-budget','core-tasks','core-expenses',
    'core-pdf-reports','ai-limited','email-support',
    'land-advanced','feasibility','admin','architectural','materials','quotes',
    'gantt','sites','quality','finishes','crm-professional','custom-reports',
    'ai-advanced','automations-std','priority-support',
    'multi-projects','teams','subcontractors','procurement','stocks',
    'finance-advanced','contracts','incidents','suppliers','immobilier',
    'crm-advanced','workflows','api-standard','finance-dashboards',
    'multi-orgs','multi-countries','multi-currencies','investments','patrimoine',
    'bim','sites-advanced','risks','finance-consolidated','ai-specialists',
    'automations-advanced','api-advanced','permissions','consolidated-reporting',
    'priority-support-2'
  ])
WHERE p.code = 'business_plus';

-- Enterprise: tous les modules REOS ONE avancés + personnalisations
INSERT INTO billing_plan_features (plan_id, feature_key, sort_order)
SELECT p.id, f.feature_key,
       (SELECT COUNT(*) FROM billing_feature_catalog c WHERE c.feature_key < f.feature_key)
FROM billing_plans p
JOIN billing_feature_catalog f
  ON f.feature_key = ANY (ARRAY[
    'core-ownership','core-documents','core-budget','core-tasks','core-expenses',
    'core-pdf-reports','ai-limited','email-support',
    'land-advanced','feasibility','admin','architectural','materials','quotes',
    'gantt','sites','quality','finishes','crm-professional','custom-reports',
    'ai-advanced','automations-std','priority-support',
    'multi-projects','teams','subcontractors','procurement','stocks',
    'finance-advanced','contracts','incidents','suppliers','immobilier',
    'crm-advanced','workflows','api-standard','finance-dashboards',
    'multi-orgs','multi-countries','multi-currencies','investments','patrimoine',
    'bim','sites-advanced','risks','finance-consolidated','ai-specialists',
    'automations-advanced','api-advanced','permissions','consolidated-reporting',
    'priority-support-2',
    'custom-users','custom-projects','sso','api-custom','integrations',
    'security','sla','dedicated-support','training','data-migration','customization'
  ])
WHERE p.code = 'enterprise';

-- Quotas (null = illimité)
INSERT INTO billing_plan_limits (plan_id, limit_key, limit_value)
SELECT p.id, m.limit_key, m.limit_value
FROM billing_plans p
JOIN (VALUES
  ('trial',     'max_users',        NULL),
  ('trial',     'max_projects',    NULL),
  ('trial',     'max_storage_gb',  NULL),
  ('trial',     'max_ai_credits',  NULL),
  ('individual','max_users',        1),
  ('individual','max_projects',    3),
  ('individual','max_storage_gb', 5),
  ('individual','max_ai_credits', 500),
  ('professional','max_users',     3),
  ('professional','max_projects',  10),
  ('professional','max_storage_gb', 25),
  ('professional','max_ai_credits', 5000),
  ('business',   'max_users',      10),
  ('business',   'max_projects',   30),
  ('business',   'max_storage_gb', 100),
  ('business',   'max_ai_credits', 50000),
  ('business_plus','max_users',    30),
  ('business_plus','max_projects', 100),
  ('business_plus','max_storage_gb', 500),
  ('business_plus','max_ai_credits', 100000)
) AS m(plan_code, limit_key, limit_value)
ON p.code = m.plan_code;

-- ============================================================================
-- Promotions et coupons
-- ============================================================================

-- billing_promotions
DROP TABLE IF EXISTS "billing_promotions" CASCADE;
CREATE TABLE billing_promotions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(50) UNIQUE NOT NULL,
  description TEXT,
  plan_id UUID NOT NULL REFERENCES billing_plans(id) ON DELETE CASCADE,
  old_price NUMERIC(12,2) NOT NULL,
  promo_price NUMERIC(12,2) NOT NULL,
  discount_percent NUMERIC(5,2) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  redeemed_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Promotion Business Plus : ancien prix 499 € barré, nouveau prix 249,50 € (-50 %)
INSERT INTO billing_promotions (code, description, plan_id, old_price, promo_price, discount_percent, start_date, end_date, is_active)
SELECT 'BUSINESS_PLUS_PROMO', 'Réduction commerciale de 50 % sur Business Plus', p.id, 499.00, 249.50, 50.00, '2026-01-01', '2027-12-31', TRUE
FROM billing_plans p
WHERE p.code = 'business_plus';

-- billing_coupons
DROP TABLE IF EXISTS "billing_coupons" CASCADE;
CREATE TABLE billing_coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(50) UNIQUE NOT NULL,
  description TEXT,
  discount_type VARCHAR(20) NOT NULL
    CHECK (discount_type IN ('percent', 'fixed', 'none')),
  discount_value NUMERIC(12,2),
  valid_from DATE,
  valid_to DATE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  redeemed_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Services additionnels (utilisateurs supplémentaires, stockage supplémentaire, crédits IA)
-- billing_additional_services
DROP TABLE IF EXISTS "billing_additional_services" CASCADE;
CREATE TABLE billing_additional_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(100) UNIQUE NOT NULL,
  name TEXT NOT NULL,
  unit_price NUMERIC(12,2) NOT NULL DEFAULT 0
);

INSERT INTO billing_additional_services (code, name, unit_price) VALUES
  ('extra_user', 'Utilisateur supplémentaire', 15.00),
  ('extra_storage_gb', 'Go de stockage supplémentaire', 10.00),
  ('extra_ai_credit', 'Crédit IA supplémentaire', 5.00);

-- ============================================================================
-- Clients facturation, abonnements, essais
-- ============================================================================

-- billing_customers
DROP TABLE IF EXISTS "billing_customers" CASCADE;
CREATE TABLE billing_customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  country VARCHAR(2) NOT NULL DEFAULT 'FR',
  currency_code VARCHAR(3) NOT NULL DEFAULT 'EUR',
  tax_id VARCHAR(100),
  organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- billing_trials
DROP TABLE IF EXISTS "billing_trials" CASCADE;
CREATE TABLE billing_trials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES billing_customers(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'expired', 'converted', 'canceled')),
  started_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  plan_code VARCHAR(50),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- billing_trial_events
DROP TABLE IF EXISTS "billing_trial_events" CASCADE;
CREATE TABLE billing_trial_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trial_id UUID NOT NULL REFERENCES billing_trials(id) ON DELETE CASCADE,
  event VARCHAR(50) NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- billing_subscriptions
DROP TABLE IF EXISTS "billing_subscriptions" CASCADE;
CREATE TABLE billing_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES billing_customers(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
  plan_id UUID REFERENCES billing_plans(id),
  status VARCHAR(20) NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'trialing', 'canceled', 'past_due', 'suspended', 'expired')),
  billing_cycle VARCHAR(20) NOT NULL DEFAULT 'monthly'
    CHECK (billing_cycle IN ('monthly', 'annual')),
  current_period_start TIMESTAMPTZ NOT NULL,
  current_period_end TIMESTAMPTZ,
  next_billing_date TIMESTAMPTZ,
  trial_id UUID REFERENCES billing_trials(id) ON DELETE SET NULL,
  price_paid NUMERIC(12,2) NOT NULL DEFAULT 0,
  currency_code VARCHAR(3) NOT NULL DEFAULT 'EUR',
  canceled_at TIMESTAMPTZ,
  canceled_reason TEXT,
  reactivated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Lignes d'ajustement (utilisateurs supplémentaires, stockage, crédits IA)
-- billing_subscription_items
DROP TABLE IF EXISTS "billing_subscription_items" CASCADE;
CREATE TABLE billing_subscription_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subscription_id UUID NOT NULL REFERENCES billing_subscriptions(id) ON DELETE CASCADE,
  service_code VARCHAR(100) NOT NULL REFERENCES billing_additional_services(code),
  quantity INTEGER NOT NULL DEFAULT 1,
  unit_price NUMERIC(12,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Historique des abonnements
-- billing_subscription_history
DROP TABLE IF EXISTS "billing_subscription_history" CASCADE;
CREATE TABLE billing_subscription_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subscription_id UUID NOT NULL REFERENCES billing_subscriptions(id) ON DELETE CASCADE,
  action VARCHAR(50) NOT NULL
    CHECK (action IN ('created', 'plan_changed', 'canceled', 'resumed', 'renewed', 'expired')),
  from_plan_id UUID REFERENCES billing_plans(id) ON DELETE SET NULL,
  to_plan_id UUID REFERENCES billing_plans(id) ON DELETE SET NULL,
  effective_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  details JSONB NOT NULL DEFAULT '{}'::jsonb
);

-- Utilisation (quotas réels)
-- billing_usage_records
DROP TABLE IF EXISTS "billing_usage_records" CASCADE;
CREATE TABLE billing_usage_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subscription_id UUID NOT NULL REFERENCES billing_subscriptions(id) ON DELETE CASCADE,
  metric VARCHAR(50) NOT NULL
    CHECK (metric IN ('users', 'projects', 'storage_gb', 'ai_credits')),
  period_start DATE,
  period_end DATE,
  value NUMERIC(12,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- billing_storage_usage
DROP TABLE IF EXISTS "billing_storage_usage" CASCADE;
CREATE TABLE billing_storage_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subscription_id UUID NOT NULL REFERENCES billing_subscriptions(id) ON DELETE CASCADE,
  storage_gb NUMERIC(12,2) NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- billing_ai_usage
DROP TABLE IF EXISTS "billing_ai_usage" CASCADE;
CREATE TABLE billing_ai_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subscription_id UUID NOT NULL REFERENCES billing_subscriptions(id) ON DELETE CASCADE,
  credits NUMERIC(12,2) NOT NULL DEFAULT 0,
  period_start DATE,
  period_end DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Facturation (invoices, payments, transactions)
-- billing_invoices
DROP TABLE IF EXISTS "billing_invoices" CASCADE;
CREATE TABLE billing_invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subscription_id UUID REFERENCES billing_subscriptions(id) ON DELETE SET NULL,
  customer_id UUID REFERENCES billing_customers(id) ON DELETE SET NULL,
  number VARCHAR(50) UNIQUE NOT NULL,
  issue_date DATE NOT NULL,
  due_date DATE,
  amount NUMERIC(12,2) NOT NULL,
  currency_code VARCHAR(3) NOT NULL DEFAULT 'EUR',
  status VARCHAR(20) NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'sent', 'paid', 'overdue', 'credit', 'void')),
  line_items JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- billing_payments
DROP TABLE IF EXISTS "billing_payments" CASCADE;
CREATE TABLE billing_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID REFERENCES billing_invoices(id) ON DELETE SET NULL,
  subscription_id UUID REFERENCES billing_subscriptions(id) ON DELETE SET NULL,
  amount NUMERIC(12,2) NOT NULL,
  currency_code VARCHAR(3) NOT NULL DEFAULT 'EUR',
  status VARCHAR(20) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'succeeded', 'failed', 'refunded', 'void')),
  method VARCHAR(50),
  provider VARCHAR(50),
  transaction_reference TEXT,
  paid_at TIMESTAMPTZ,
  failure_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- billing_transactions
DROP TABLE IF EXISTS "billing_transactions" CASCADE;
CREATE TABLE billing_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type VARCHAR(20) NOT NULL
    CHECK (type IN ('payment', 'refund', 'adjustment', 'credit')),
  reference TEXT,
  amount NUMERIC(12,2) NOT NULL,
  currency_code VARCHAR(3) NOT NULL DEFAULT 'EUR',
  status VARCHAR(20) NOT NULL DEFAULT 'completed'
    CHECK (status IN ('completed', 'pending', 'failed')),
  related_invoice_id UUID REFERENCES billing_invoices(id) ON DELETE SET NULL,
  related_subscription_id UUID REFERENCES billing_subscriptions(id) ON DELETE SET NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Événements de facturation (audit)
-- billing_events
DROP TABLE IF EXISTS "billing_events" CASCADE;
CREATE TABLE billing_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type VARCHAR(50),
  entity_id UUID,
  action VARCHAR(100) NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- INDEXES
-- ============================================================================

CREATE INDEX idx_billing_plans_code ON billing_plans(code);
CREATE INDEX idx_billing_plan_features_plan ON billing_plan_features(plan_id);
CREATE INDEX idx_billing_plan_limits_plan ON billing_plan_limits(plan_id);
CREATE INDEX idx_billing_promotions_plan ON billing_promotions(plan_id);
CREATE INDEX idx_billing_subscription_customer ON billing_subscriptions(customer_id);
CREATE INDEX idx_billing_subscription_plan ON billing_subscriptions(plan_id);
CREATE INDEX idx_billing_subscription_items_subscription ON billing_subscription_items(subscription_id);
CREATE INDEX idx_billing_usage_subscription_metric ON billing_usage_records(subscription_id, metric);
CREATE INDEX idx_billing_invoices_subscription ON billing_invoices(subscription_id);
CREATE INDEX idx_billing_invoices_customer ON billing_invoices(customer_id);
CREATE INDEX idx_billing_payments_invoice ON billing_payments(invoice_id);
CREATE INDEX idx_billing_transactions_related_invoice ON billing_transactions(related_invoice_id);
CREATE INDEX idx_billing_subscription_history_subscription ON billing_subscription_history(subscription_id);

-- ============================================================================
-- SÉCURITÉ : RLS (mêmes principes que la migration initiale)
-- ============================================================================

ALTER TABLE billing_currencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing_tax_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing_feature_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing_plan_features ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing_plan_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing_promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing_coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing_additional_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing_customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing_trials ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing_trial_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing_subscription_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing_subscription_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing_usage_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing_storage_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing_ai_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing_invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing_events ENABLE ROW LEVEL SECURITY;

-- Catalogue public (lecture pour la page Pricing)
CREATE POLICY "billing_feature_catalog_select" ON billing_feature_catalog
  FOR SELECT USING (TRUE);

-- Plans publics en lecture (page Pricing)
CREATE POLICY "billing_plans_select" ON billing_plans
  FOR SELECT USING (TRUE);

-- Toutes les autres tables: accès super admin ou ressource propriétaire
CREATE POLICY "billing_plans_super_admin_all" ON billing_plans
  FOR ALL USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

CREATE POLICY "billing_plan_features_admin" ON billing_plan_features
  FOR ALL USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

CREATE POLICY "billing_plan_limits_admin" ON billing_plan_limits
  FOR ALL USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

CREATE POLICY "billing_promotions_admin" ON billing_promotions
  FOR ALL USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

CREATE POLICY "billing_coupons_admin" ON billing_coupons
  FOR ALL USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

CREATE POLICY "billing_additional_services_admin" ON billing_additional_services
  FOR ALL USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

CREATE POLICY "billing_customers_admin" ON billing_customers
  FOR ALL USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

CREATE POLICY "billing_trials_admin" ON billing_trials
  FOR ALL USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

CREATE POLICY "billing_trial_events_admin" ON billing_trial_events
  FOR ALL USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

CREATE POLICY "billing_subscriptions_select_own" ON billing_subscriptions
  FOR SELECT USING (
    customer_id IN (
      SELECT id FROM public.billing_customers
      WHERE email = (SELECT email FROM public.profiles WHERE id = auth.uid())
    )
  );

CREATE POLICY "billing_subscriptions_admin" ON billing_subscriptions
  FOR ALL USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

CREATE POLICY "billing_subscription_items_admin" ON billing_subscription_items
  FOR ALL USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

CREATE POLICY "billing_subscription_history_admin" ON billing_subscription_history
  FOR ALL USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

CREATE POLICY "billing_usage_records_admin" ON billing_usage_records
  FOR ALL USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

CREATE POLICY "billing_storage_usage_admin" ON billing_storage_usage
  FOR ALL USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

CREATE POLICY "billing_ai_usage_admin" ON billing_ai_usage
  FOR ALL USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

CREATE POLICY "billing_invoices_admin" ON billing_invoices
  FOR ALL USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

CREATE POLICY "billing_payments_admin" ON billing_payments
  FOR ALL USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

CREATE POLICY "billing_transactions_admin" ON billing_transactions
  FOR ALL USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

CREATE POLICY "billing_events_admin" ON billing_events
  FOR ALL USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- ============================================================================
-- RLS : lecture publique du catalogue tarifaire + accès propriétaire
-- ============================================================================

CREATE POLICY "billing_currencies_select" ON billing_currencies
  FOR SELECT USING (TRUE);

CREATE POLICY "billing_tax_rules_select" ON billing_tax_rules
  FOR SELECT USING (TRUE);

CREATE POLICY "billing_plan_features_select" ON billing_plan_features
  FOR SELECT USING (TRUE);

CREATE POLICY "billing_plan_limits_select" ON billing_plan_limits
  FOR SELECT USING (TRUE);

CREATE POLICY "billing_promotions_select" ON billing_promotions
  FOR SELECT USING (TRUE);

CREATE POLICY "billing_additional_services_select" ON billing_additional_services
  FOR SELECT USING (TRUE);

-- Un utilisateur authentifié voit et crée sa propre fiche client (email = profil)
CREATE POLICY "billing_customers_select_own" ON billing_customers
  FOR SELECT USING (
    email = (SELECT email FROM public.profiles WHERE id = auth.uid())
  );

CREATE POLICY "billing_customers_insert_own" ON billing_customers
  FOR INSERT WITH CHECK (
    email = (SELECT email FROM public.profiles WHERE id = auth.uid())
  );

-- Essais : l'utilisateur voit/crée ses propres essais
CREATE POLICY "billing_trials_select_own" ON billing_trials
  FOR SELECT USING (
    customer_id IN (
      SELECT id FROM public.billing_customers
      WHERE email = (SELECT email FROM public.profiles WHERE id = auth.uid())
    )
  );

CREATE POLICY "billing_trials_insert_own" ON billing_trials
  FOR INSERT WITH CHECK (
    customer_id IN (
      SELECT id FROM public.billing_customers
      WHERE email = (SELECT email FROM public.profiles WHERE id = auth.uid())
    )
  );

CREATE POLICY "billing_trial_events_select_own" ON billing_trial_events
  FOR SELECT USING (
    trial_id IN (
      SELECT t.id FROM public.billing_trials t
      JOIN public.billing_customers c ON c.id = t.customer_id
      WHERE c.email = (SELECT email FROM public.profiles WHERE id = auth.uid())
    )
  );

CREATE POLICY "billing_trial_events_insert_own" ON billing_trial_events
  FOR INSERT WITH CHECK (
    trial_id IN (
      SELECT t.id FROM public.billing_trials t
      JOIN public.billing_customers c ON c.id = t.customer_id
      WHERE c.email = (SELECT email FROM public.profiles WHERE id = auth.uid())
    )
  );

-- Abonnements : création en essai uniquement, mise à jour limitée à l'annulation
CREATE POLICY "billing_subscriptions_insert_own" ON billing_subscriptions
  FOR INSERT WITH CHECK (
    customer_id IN (
      SELECT id FROM public.billing_customers
      WHERE email = (SELECT email FROM public.profiles WHERE id = auth.uid())
    )
    AND status = 'trialing'
    AND price_paid = 0
  );

CREATE POLICY "billing_subscriptions_update_own" ON billing_subscriptions
  FOR UPDATE USING (
    customer_id IN (
      SELECT id FROM public.billing_customers
      WHERE email = (SELECT email FROM public.profiles WHERE id = auth.uid())
    )
  )
  WITH CHECK (
    customer_id IN (
      SELECT id FROM public.billing_customers
      WHERE email = (SELECT email FROM public.profiles WHERE id = auth.uid())
    )
    AND status = 'canceled'
  );

CREATE POLICY "billing_subscription_items_select_own" ON billing_subscription_items
  FOR SELECT USING (
    subscription_id IN (
      SELECT s.id FROM public.billing_subscriptions s
      JOIN public.billing_customers c ON c.id = s.customer_id
      WHERE c.email = (SELECT email FROM public.profiles WHERE id = auth.uid())
    )
  );

CREATE POLICY "billing_subscription_history_select_own" ON billing_subscription_history
  FOR SELECT USING (
    subscription_id IN (
      SELECT s.id FROM public.billing_subscriptions s
      JOIN public.billing_customers c ON c.id = s.customer_id
      WHERE c.email = (SELECT email FROM public.profiles WHERE id = auth.uid())
    )
  );

CREATE POLICY "billing_subscription_history_insert_own" ON billing_subscription_history
  FOR INSERT WITH CHECK (
    subscription_id IN (
      SELECT s.id FROM public.billing_subscriptions s
      JOIN public.billing_customers c ON c.id = s.customer_id
      WHERE c.email = (SELECT email FROM public.profiles WHERE id = auth.uid())
    )
  );

CREATE POLICY "billing_events_insert_own" ON billing_events
  FOR INSERT WITH CHECK (
    entity_type = 'customer'
    AND entity_id IN (
      SELECT id FROM public.billing_customers
      WHERE email = (SELECT email FROM public.profiles WHERE id = auth.uid())
    )
  );

CREATE POLICY "billing_invoices_select_own" ON billing_invoices
  FOR SELECT USING (
    customer_id IN (
      SELECT id FROM public.billing_customers
      WHERE email = (SELECT email FROM public.profiles WHERE id = auth.uid())
    )
  );

CREATE POLICY "billing_payments_select_own" ON billing_payments
  FOR SELECT USING (
    subscription_id IN (
      SELECT s.id FROM public.billing_subscriptions s
      JOIN public.billing_customers c ON c.id = s.customer_id
      WHERE c.email = (SELECT email FROM public.profiles WHERE id = auth.uid())
    )
  );

-- ============================================================================
-- GRANT PERMISSIONS (après création des tables billing)
-- ============================================================================

GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO postgres, authenticated, service_role;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO postgres, authenticated, service_role;
