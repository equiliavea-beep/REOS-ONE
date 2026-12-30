-- REOS ONE - Migration complète (schéma initial + facturation CAH)
-- À coller dans Supabase > SQL Editor > New query, puis Run.
-- Ce script est ré-exécutable : il recrée les tables/objets REOS ONE.
-- ATTENTION : il supprime les tables REOS ONE existantes (ne pas lancer sur une base contenant des données à conserver).

-- REOS ONE: Initial Schema for Multi-Tenant Real Estate Platform + Billing CAH
-- Created: 2026-12-17
-- Version: 1.1.0
-- Complete, re-runnable migration for the Supabase SQL Editor.


-- Supabase rls_auto_enable event trigger tries to enable RLS on pre-existing
-- PostGIS tables (e.g. spatial_ref_sys) owned by another role. Our migration
-- enables RLS explicitly on every table, so disable the event trigger for
-- this script's duration.
DO $$
DECLARE
  v_enabled "char";
BEGIN
  SELECT evtenabled INTO v_enabled
  FROM pg_event_trigger
  WHERE evtname = 'rls_auto_enable';

  IF v_enabled IS NOT NULL THEN
    BEGIN
      ALTER EVENT TRIGGER rls_auto_enable DISABLE;
    EXCEPTION
      WHEN insufficient_privilege THEN
        RAISE NOTICE 'rls_auto_enable could not be disabled (insufficient privilege); continuing';
    END;
  END IF;
END $$;

-- ============================================================================
-- EXTENSIONS
-- ============================================================================

CREATE SCHEMA IF NOT EXISTS extensions;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS "postgis" WITH SCHEMA extensions;

-- Ensure PostGIS/extension objects resolve whether installed in public or extensions schema
SET search_path = public, extensions;

-- ============================================================================
-- CLEANUP (safe re-run: drops REOS ONE objects before recreating them)
-- ============================================================================

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP VIEW IF EXISTS project_summary CASCADE;
DROP VIEW IF EXISTS organization_summary CASCADE;
DROP TABLE IF EXISTS organizations, profiles, organization_members, projects, project_members,
  parcels, parcel_history, budgets, transactions, document_folders, documents, document_versions,
  phases, tasks, task_comments, notifications, activity_logs,
  billing_currencies, billing_tax_rules, billing_feature_catalog, billing_plans, billing_plan_features,
  billing_plan_limits, billing_promotions, billing_coupons, billing_additional_services,
  billing_customers, billing_trials, billing_trial_events, billing_subscriptions,
  billing_subscription_items, billing_subscription_history, billing_usage_records,
  billing_storage_usage, billing_ai_usage, billing_invoices, billing_payments, billing_transactions,
  billing_events CASCADE;
DROP TYPE IF EXISTS user_role, organization_role, project_role, project_status, project_type,
  parcel_status, document_type, transaction_type, budget_category, task_status, task_priority,
  notification_type CASCADE;
DROP FUNCTION IF EXISTS public.is_super_admin() CASCADE;
DROP FUNCTION IF EXISTS public.is_org_member(uuid, uuid) CASCADE;
DROP FUNCTION IF EXISTS public.is_project_member(uuid, uuid) CASCADE;
DROP FUNCTION IF EXISTS public.get_org_role(uuid, uuid) CASCADE;
DROP FUNCTION IF EXISTS public.get_project_role(uuid, uuid) CASCADE;
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;
DROP FUNCTION IF EXISTS public.log_activity(uuid, uuid, uuid, varchar, varchar, uuid, jsonb, jsonb, jsonb) CASCADE;
DROP FUNCTION IF EXISTS public.create_parcel_history() CASCADE;
DROP FUNCTION IF EXISTS public.update_updated_at_column() CASCADE;
DROP FUNCTION IF EXISTS public.set_parcel_centroid() CASCADE;
DROP FUNCTION IF EXISTS public.set_document_folder_path() CASCADE;
DROP FUNCTION IF EXISTS public.prevent_profile_role_escalation() CASCADE;

-- ============================================================================
-- ENUMS
-- ============================================================================

CREATE TYPE user_role AS ENUM (
  'super_admin',
  'org_admin',
  'project_admin',
  'member',
  'viewer'
);

CREATE TYPE organization_role AS ENUM (
  'owner',
  'admin',
  'manager',
  'member',
  'viewer'
);

CREATE TYPE project_role AS ENUM (
  'owner',
  'lead',
  'manager',
  'engineer',
  'architect',
  'contractor',
  'viewer'
);

CREATE TYPE project_status AS ENUM (
  'draft',
  'active',
  'on_hold',
  'completed',
  'cancelled'
);

CREATE TYPE project_type AS ENUM (
  'residential',
  'commercial',
  'industrial',
  'mixed_use',
  'infrastructure',
  'land_development'
);

CREATE TYPE parcel_status AS ENUM (
  'prospecting',
  'under_negotiation',
  'due_diligence',
  'acquired',
  'disposed',
  'archived'
);

CREATE TYPE document_type AS ENUM (
  'contract',
  'permit',
  'plan',
  'report',
  'correspondence',
  'financial',
  'legal',
  'technical',
  'other'
);

CREATE TYPE transaction_type AS ENUM (
  'income',
  'expense',
  'transfer',
  'adjustment'
);

CREATE TYPE budget_category AS ENUM (
  'land_acquisition',
  'design_engineering',
  'permits_approvals',
  'construction',
  'contingency',
  'marketing_sales',
  'legal_professional',
  'financing',
  'operations',
  'other'
);

CREATE TYPE task_status AS ENUM (
  'todo',
  'in_progress',
  'review',
  'done',
  'blocked',
  'cancelled'
);

CREATE TYPE task_priority AS ENUM (
  'low',
  'medium',
  'high',
  'critical'
);

CREATE TYPE notification_type AS ENUM (
  'info',
  'success',
  'warning',
  'error',
  'task_assigned',
  'task_updated',
  'document_uploaded',
  'comment_mention',
  'deadline_approaching',
  'budget_alert',
  'approval_request',
  'approval_granted',
  'approval_rejected'
);

-- ============================================================================
-- CORE TABLES
-- ============================================================================

-- Organizations (Multi-tenancy root)
CREATE TABLE organizations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  logo_url TEXT,
  primary_color VARCHAR(7) DEFAULT '#2f2116',
  secondary_color VARCHAR(7) DEFAULT '#fee197',
  address JSONB,
  phone VARCHAR(50),
  email VARCHAR(255),
  website VARCHAR(255),
  tax_id VARCHAR(100),
  registration_number VARCHAR(100),
  default_currency VARCHAR(3) DEFAULT 'EUR',
  supported_currencies VARCHAR(3)[] DEFAULT ARRAY['EUR', 'USD'],
  timezone VARCHAR(50) DEFAULT 'Europe/Paris',
  locale VARCHAR(5) DEFAULT 'fr-FR',
  settings JSONB DEFAULT '{}',
  subscription_tier VARCHAR(50) DEFAULT 'starter',
  subscription_status VARCHAR(50) DEFAULT 'trial',
  trial_ends_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

-- Users (extends Supabase auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  avatar_url TEXT,
  phone VARCHAR(50),
  job_title VARCHAR(100),
  department VARCHAR(100),
  locale VARCHAR(5) DEFAULT 'fr-FR',
  timezone VARCHAR(50) DEFAULT 'Europe/Paris',
  currency VARCHAR(3) DEFAULT 'EUR',
  role user_role DEFAULT 'member',
  is_active BOOLEAN DEFAULT TRUE,
  last_login_at TIMESTAMPTZ,
  email_verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

-- Organization Members (Many-to-Many with roles)
CREATE TABLE organization_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role organization_role DEFAULT 'member',
  permissions JSONB DEFAULT '{}',
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  invited_by UUID REFERENCES profiles(id),
  invited_at TIMESTAMPTZ,
  accepted_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(organization_id, user_id)
);

-- Projects
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  code VARCHAR(50) NOT NULL,
  description TEXT,
  type project_type DEFAULT 'residential',
  status project_status DEFAULT 'draft',
  address JSONB,
  location GEOGRAPHY(POINT, 4326),
  bounding_box GEOGRAPHY(POLYGON, 4326),
  total_area_sqm DECIMAL(12,2),
  buildable_area_sqm DECIMAL(12,2),
  floor_area_ratio DECIMAL(4,2),
  max_height_meters DECIMAL(6,2),
  start_date DATE,
  target_end_date DATE,
  actual_end_date DATE,
  budget_total DECIMAL(15,2) DEFAULT 0,
  budget_spent DECIMAL(15,2) DEFAULT 0,
  budget_currency VARCHAR(3) DEFAULT 'EUR',
  settings JSONB DEFAULT '{}',
  metadata JSONB DEFAULT '{}',
  created_by UUID NOT NULL REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  UNIQUE(organization_id, code)
);

-- Project Members (Many-to-Many with roles)
CREATE TABLE project_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role project_role DEFAULT 'viewer',
  permissions JSONB DEFAULT '{}',
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  invited_by UUID REFERENCES profiles(id),
  invited_at TIMESTAMPTZ,
  accepted_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(project_id, user_id)
);

-- ============================================================================
-- LAND & PARCELS MODULE
-- ============================================================================

-- Parcels (Land parcels with geospatial data)
CREATE TABLE parcels (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  reference VARCHAR(100) NOT NULL,
  cadastre_ref VARCHAR(100),
  address JSONB,
  geometry GEOGRAPHY(POLYGON, 4326) NOT NULL,
  centroid GEOGRAPHY(POINT, 4326),
  area_sqm DECIMAL(12,2),
  perimeter_m DECIMAL(10,2),
  status parcel_status DEFAULT 'prospecting',
  zoning JSONB,
  ownership JSONB,
  soil_study JSONB,
  topography JSONB,
  utilities JSONB,
  environmental JSONB,
  legal_constraints JSONB,
  acquisition_price DECIMAL(15,2),
  acquisition_currency VARCHAR(3) DEFAULT 'EUR',
  acquisition_date DATE,
  notary_fees DECIMAL(12,2),
  agency_fees DECIMAL(12,2),
  total_acquisition_cost DECIMAL(15,2) GENERATED ALWAYS AS (
    COALESCE(acquisition_price, 0) + COALESCE(notary_fees, 0) + COALESCE(agency_fees, 0)
  ) STORED,
  current_value DECIMAL(15,2),
  valuation_date DATE,
  valuation_method VARCHAR(100),
  tags VARCHAR(100)[],
  notes TEXT,
  documents UUID[],
  created_by UUID NOT NULL REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  UNIQUE(project_id, reference)
);

-- Parcel History (Audit trail for parcels)
CREATE TABLE parcel_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  parcel_id UUID NOT NULL REFERENCES parcels(id) ON DELETE CASCADE,
  field_name VARCHAR(100) NOT NULL,
  old_value JSONB,
  new_value JSONB,
  changed_by UUID NOT NULL REFERENCES profiles(id),
  changed_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- FINANCE MODULE
-- ============================================================================

-- Budgets
CREATE TABLE budgets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category budget_category DEFAULT 'other',
  parent_id UUID REFERENCES budgets(id) ON DELETE SET NULL,
  amount_planned DECIMAL(15,2) DEFAULT 0,
  amount_committed DECIMAL(15,2) DEFAULT 0,
  amount_spent DECIMAL(15,2) DEFAULT 0,
  currency VARCHAR(3) DEFAULT 'EUR',
  start_date DATE,
  end_date DATE,
  status VARCHAR(50) DEFAULT 'draft',
  approved_by UUID REFERENCES profiles(id),
  approved_at TIMESTAMPTZ,
  version INTEGER DEFAULT 1,
  metadata JSONB DEFAULT '{}',
  created_by UUID NOT NULL REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

-- Transactions
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  budget_id UUID REFERENCES budgets(id) ON DELETE SET NULL,
  reference VARCHAR(100) NOT NULL,
  type transaction_type NOT NULL,
  category VARCHAR(100),
  description TEXT,
  amount DECIMAL(15,2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'EUR',
  exchange_rate DECIMAL(10,6) DEFAULT 1.0,
  amount_base_currency DECIMAL(15,2) GENERATED ALWAYS AS (amount * exchange_rate) STORED,
  date DATE NOT NULL,
  due_date DATE,
  paid_date DATE,
  status VARCHAR(50) DEFAULT 'pending',
  vendor_id UUID,
  vendor_name VARCHAR(255),
  invoice_number VARCHAR(100),
  invoice_url TEXT,
  payment_method VARCHAR(50),
  bank_reference VARCHAR(100),
  approved_by UUID REFERENCES profiles(id),
  approved_at TIMESTAMPTZ,
  rejected_by UUID REFERENCES profiles(id),
  rejected_at TIMESTAMPTZ,
  rejection_reason TEXT,
  tags VARCHAR(100)[],
  metadata JSONB DEFAULT '{}',
  created_by UUID NOT NULL REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

-- ============================================================================
-- DOCUMENTS MODULE
-- ============================================================================

-- Document Folders
CREATE TABLE document_folders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES document_folders(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  path VARCHAR(1000),
  sort_order INTEGER DEFAULT 0,
  permissions JSONB DEFAULT '{}',
  created_by UUID NOT NULL REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

-- Documents
CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  folder_id UUID REFERENCES document_folders(id) ON DELETE SET NULL,
  name VARCHAR(255) NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  type document_type DEFAULT 'other',
  mime_type VARCHAR(100),
  size_bytes BIGINT,
  storage_path TEXT NOT NULL,
  storage_bucket VARCHAR(100) DEFAULT 'documents',
  checksum VARCHAR(64),
  version INTEGER DEFAULT 1,
  parent_document_id UUID REFERENCES documents(id) ON DELETE SET NULL,
  description TEXT,
  tags VARCHAR(100)[],
  metadata JSONB DEFAULT '{}',
  is_confidential BOOLEAN DEFAULT FALSE,
  requires_approval BOOLEAN DEFAULT FALSE,
  approved_by UUID REFERENCES profiles(id),
  approved_at TIMESTAMPTZ,
  uploaded_by UUID NOT NULL REFERENCES profiles(id),
  uploaded_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

-- Document Versions
CREATE TABLE document_versions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  version INTEGER NOT NULL,
  storage_path TEXT NOT NULL,
  size_bytes BIGINT,
  checksum VARCHAR(64),
  changelog TEXT,
  created_by UUID NOT NULL REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(document_id, version)
);

-- ============================================================================
-- PLANNING & SCHEDULING MODULE
-- ============================================================================

-- Phases
CREATE TABLE phases (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  sort_order INTEGER DEFAULT 0,
  start_date DATE,
  end_date DATE,
  actual_start_date DATE,
  actual_end_date DATE,
  status VARCHAR(50) DEFAULT 'planned',
  progress_pct DECIMAL(5,2) DEFAULT 0,
  budget_allocated DECIMAL(15,2) DEFAULT 0,
  budget_spent DECIMAL(15,2) DEFAULT 0,
  color VARCHAR(7),
  created_by UUID NOT NULL REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

-- Tasks
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  phase_id UUID REFERENCES phases(id) ON DELETE SET NULL,
  parent_task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
  assignee_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  reporter_id UUID NOT NULL REFERENCES profiles(id),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  status task_status DEFAULT 'todo',
  priority task_priority DEFAULT 'medium',
  sort_order INTEGER DEFAULT 0,
  start_date DATE,
  due_date DATE,
  completed_date DATE,
  estimated_hours DECIMAL(6,2),
  actual_hours DECIMAL(6,2) DEFAULT 0,
  progress_pct DECIMAL(5,2) DEFAULT 0,
  tags VARCHAR(100)[],
  dependencies UUID[],
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

-- Task Comments
CREATE TABLE task_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  mentions UUID[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

-- ============================================================================
-- COLLABORATION & COMMUNICATION
-- ============================================================================

-- Notifications
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type notification_type NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT,
  related_entity_type VARCHAR(50),
  related_entity_id UUID,
  action_url TEXT,
  action_label VARCHAR(100),
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMPTZ,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Activity Log (Audit trail)
CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(50) NOT NULL,
  entity_id UUID NOT NULL,
  old_values JSONB,
  new_values JSONB,
  metadata JSONB DEFAULT '{}',
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================================

-- Organizations
CREATE INDEX idx_organizations_slug ON organizations(slug);
CREATE INDEX idx_organizations_deleted_at ON organizations(deleted_at) WHERE deleted_at IS NULL;

-- Profiles
CREATE INDEX idx_profiles_email ON profiles(email);
CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_profiles_is_active ON profiles(is_active);
CREATE INDEX idx_profiles_deleted_at ON profiles(deleted_at) WHERE deleted_at IS NULL;

-- Organization Members
CREATE INDEX idx_org_members_org_id ON organization_members(organization_id);
CREATE INDEX idx_org_members_user_id ON organization_members(user_id);
CREATE INDEX idx_org_members_is_active ON organization_members(is_active);

-- Projects
CREATE INDEX idx_projects_org_id ON projects(organization_id);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_type ON projects(type);
CREATE INDEX idx_projects_location ON projects USING GIST(location);
CREATE INDEX idx_projects_bounding_box ON projects USING GIST(bounding_box);
CREATE INDEX idx_projects_deleted_at ON projects(deleted_at) WHERE deleted_at IS NULL;

-- Project Members
CREATE INDEX idx_project_members_project_id ON project_members(project_id);
CREATE INDEX idx_project_members_user_id ON project_members(user_id);
CREATE INDEX idx_project_members_is_active ON project_members(is_active);

-- Parcels
CREATE INDEX idx_parcels_project_id ON parcels(project_id);
CREATE INDEX idx_parcels_org_id ON parcels(organization_id);
CREATE INDEX idx_parcels_status ON parcels(status);
CREATE INDEX idx_parcels_geometry ON parcels USING GIST(geometry);
CREATE INDEX idx_parcels_cadastre_ref ON parcels(cadastre_ref);
CREATE INDEX idx_parcels_deleted_at ON parcels(deleted_at) WHERE deleted_at IS NULL;

-- Parcel History
CREATE INDEX idx_parcel_history_parcel_id ON parcel_history(parcel_id);
CREATE INDEX idx_parcel_history_changed_at ON parcel_history(changed_at);

-- Budgets
CREATE INDEX idx_budgets_project_id ON budgets(project_id);
CREATE INDEX idx_budgets_parent_id ON budgets(parent_id);
CREATE INDEX idx_budgets_category ON budgets(category);
CREATE INDEX idx_budgets_deleted_at ON budgets(deleted_at) WHERE deleted_at IS NULL;

-- Transactions
CREATE INDEX idx_transactions_project_id ON transactions(project_id);
CREATE INDEX idx_transactions_budget_id ON transactions(budget_id);
CREATE INDEX idx_transactions_type ON transactions(type);
CREATE INDEX idx_transactions_date ON transactions(date);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_deleted_at ON transactions(deleted_at) WHERE deleted_at IS NULL;

-- Document Folders
CREATE INDEX idx_doc_folders_project_id ON document_folders(project_id);
CREATE INDEX idx_doc_folders_parent_id ON document_folders(parent_id);

-- Documents
CREATE INDEX idx_documents_project_id ON documents(project_id);
CREATE INDEX idx_documents_folder_id ON documents(folder_id);
CREATE INDEX idx_documents_type ON documents(type);
CREATE INDEX idx_documents_deleted_at ON documents(deleted_at) WHERE deleted_at IS NULL;

-- Document Versions
CREATE INDEX idx_doc_versions_document_id ON document_versions(document_id);

-- Phases
CREATE INDEX idx_phases_project_id ON phases(project_id);
CREATE INDEX idx_phases_status ON phases(status);

-- Tasks
CREATE INDEX idx_tasks_project_id ON tasks(project_id);
CREATE INDEX idx_tasks_phase_id ON tasks(phase_id);
CREATE INDEX idx_tasks_assignee_id ON tasks(assignee_id);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_priority ON tasks(priority);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);
CREATE INDEX idx_tasks_deleted_at ON tasks(deleted_at) WHERE deleted_at IS NULL;

-- Task Comments
CREATE INDEX idx_task_comments_task_id ON task_comments(task_id);

-- Notifications
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at);

-- Activity Logs
CREATE INDEX idx_activity_logs_org_id ON activity_logs(organization_id);
CREATE INDEX idx_activity_logs_project_id ON activity_logs(project_id);
CREATE INDEX idx_activity_logs_user_id ON activity_logs(user_id);
CREATE INDEX idx_activity_logs_entity ON activity_logs(entity_type, entity_id);
CREATE INDEX idx_activity_logs_created_at ON activity_logs(created_at);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE organization_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE parcels ENABLE ROW LEVEL SECURITY;
ALTER TABLE parcel_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE phases ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- Helper: super admin check (SECURITY DEFINER to avoid RLS recursion on profiles)
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'super_admin'
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

-- Helper function to check organization membership
CREATE OR REPLACE FUNCTION public.is_org_member(p_org_id UUID, p_user_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.organization_members om
    WHERE om.organization_id = p_org_id
      AND om.user_id = p_user_id
      AND om.is_active = TRUE
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

-- Helper function to check project membership
CREATE OR REPLACE FUNCTION public.is_project_member(p_proj_id UUID, p_user_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.project_members pm
    WHERE pm.project_id = p_proj_id
      AND pm.user_id = p_user_id
      AND pm.is_active = TRUE
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

-- Helper function to get user's organization role
CREATE OR REPLACE FUNCTION public.get_org_role(p_org_id UUID, p_user_id UUID)
RETURNS organization_role AS $$
  SELECT role FROM public.organization_members
  WHERE organization_id = p_org_id
    AND user_id = p_user_id
    AND is_active = TRUE
  LIMIT 1;
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

-- Helper function to get user's project role
CREATE OR REPLACE FUNCTION public.get_project_role(p_proj_id UUID, p_user_id UUID)
RETURNS project_role AS $$
  SELECT role FROM public.project_members
  WHERE project_id = p_proj_id
    AND user_id = p_user_id
    AND is_active = TRUE
  LIMIT 1;
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

-- ============================================================================
-- RLS POLICIES - Organizations
-- ============================================================================

-- Super admins can see all organizations
CREATE POLICY "super_admin_all_orgs" ON organizations
  FOR ALL USING (
    public.is_super_admin()
  );

-- Users can see organizations they are members of
CREATE POLICY "org_member_select" ON organizations
  FOR SELECT USING (
    is_org_member(id, auth.uid())
  );

-- Org owners/admins can update their organization
CREATE POLICY "org_admin_update" ON organizations
  FOR UPDATE USING (
    get_org_role(id, auth.uid()) IN ('owner', 'admin')
  );

-- Org owners can delete
CREATE POLICY "org_owner_delete" ON organizations
  FOR DELETE USING (
    get_org_role(id, auth.uid()) = 'owner'
  );

-- ============================================================================
-- RLS POLICIES - Profiles
-- ============================================================================

-- Users can see their own profile
CREATE POLICY "own_profile_select" ON profiles
  FOR SELECT USING (
    id = auth.uid()
  );

-- Users in same organization can see each other
CREATE POLICY "org_member_profile_select" ON profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM organization_members om1
      JOIN organization_members om2 ON om1.organization_id = om2.organization_id
      WHERE om1.user_id = auth.uid()
      AND om2.user_id = profiles.id
      AND om1.is_active = TRUE
      AND om2.is_active = TRUE
    )
  );

-- Super admins can see all profiles
CREATE POLICY "super_admin_profiles" ON profiles
  FOR ALL USING (
    public.is_super_admin()
  );

-- Users can update their own profile
CREATE POLICY "own_profile_update" ON profiles
  FOR UPDATE USING (
    id = auth.uid()
  );

-- ============================================================================
-- RLS POLICIES - Organization Members
-- ============================================================================

-- Members can see other members in same org
CREATE POLICY "org_members_select" ON organization_members
  FOR SELECT USING (
    is_org_member(organization_id, auth.uid())
  );

-- Org admins can manage members
CREATE POLICY "org_admin_manage_members" ON organization_members
  FOR ALL USING (
    get_org_role(organization_id, auth.uid()) IN ('owner', 'admin')
  );

-- ============================================================================
-- RLS POLICIES - Projects
-- ============================================================================

-- Super admins can see all projects
CREATE POLICY "super_admin_all_projects" ON projects
  FOR ALL USING (
    public.is_super_admin()
  );

-- Project members can see projects they belong to
CREATE POLICY "project_member_select" ON projects
  FOR SELECT USING (
    is_project_member(id, auth.uid())
  );

-- Org members can see projects in their org
CREATE POLICY "org_member_project_select" ON projects
  FOR SELECT USING (
    is_org_member(organization_id, auth.uid())
  );

-- Project admins/leads can update projects
CREATE POLICY "project_admin_update" ON projects
  FOR UPDATE USING (
    get_project_role(id, auth.uid()) IN ('owner', 'lead', 'manager')
  );

-- Org admins can create projects
CREATE POLICY "org_admin_create_project" ON projects
  FOR INSERT WITH CHECK (
    get_org_role(organization_id, auth.uid()) IN ('owner', 'admin', 'manager')
  );

-- ============================================================================
-- RLS POLICIES - Project Members
-- ============================================================================

-- Project members can see other members
CREATE POLICY "project_members_select" ON project_members
  FOR SELECT USING (
    is_project_member(project_id, auth.uid())
  );

-- Project owners/leads can manage members
CREATE POLICY "project_lead_manage_members" ON project_members
  FOR ALL USING (
    get_project_role(project_id, auth.uid()) IN ('owner', 'lead')
  );

-- Org admins can manage project members
CREATE POLICY "org_admin_manage_project_members" ON project_members
  FOR ALL USING (
    get_org_role(
      (SELECT organization_id FROM projects WHERE id = project_id),
      auth.uid()
    ) IN ('owner', 'admin')
  );

-- ============================================================================
-- RLS POLICIES - Parcels
-- ============================================================================

-- Super admins can see all parcels
CREATE POLICY "super_admin_all_parcels" ON parcels
  FOR ALL USING (
    public.is_super_admin()
  );

-- Project members can see parcels in their projects
CREATE POLICY "project_member_parcels_select" ON parcels
  FOR SELECT USING (
    is_project_member(project_id, auth.uid())
  );

-- Org members can see parcels in their org
CREATE POLICY "org_member_parcels_select" ON parcels
  FOR SELECT USING (
    is_org_member(organization_id, auth.uid())
  );

-- Project leads/managers can manage parcels
CREATE POLICY "project_lead_parcels_manage" ON parcels
  FOR ALL USING (
    get_project_role(project_id, auth.uid()) IN ('owner', 'lead', 'manager')
  );

-- Parcel history: readable by project members
CREATE POLICY "super_admin_all_parcel_history" ON parcel_history
  FOR ALL USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

CREATE POLICY "project_member_parcel_history_select" ON parcel_history
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM parcels p
      WHERE p.id = parcel_history.parcel_id
        AND is_project_member(p.project_id, auth.uid())
    )
  );

-- ============================================================================
-- RLS POLICIES - Budgets
-- ============================================================================

CREATE POLICY "super_admin_all_budgets" ON budgets
  FOR ALL USING (
    public.is_super_admin()
  );

CREATE POLICY "project_member_budgets_select" ON budgets
  FOR SELECT USING (
    is_project_member(project_id, auth.uid())
  );

CREATE POLICY "org_member_budgets_select" ON budgets
  FOR SELECT USING (
    is_org_member(organization_id, auth.uid())
  );

CREATE POLICY "project_lead_budgets_manage" ON budgets
  FOR ALL USING (
    get_project_role(project_id, auth.uid()) IN ('owner', 'lead', 'manager')
  );

-- ============================================================================
-- RLS POLICIES - Transactions
-- ============================================================================

CREATE POLICY "super_admin_all_transactions" ON transactions
  FOR ALL USING (
    public.is_super_admin()
  );

CREATE POLICY "project_member_transactions_select" ON transactions
  FOR SELECT USING (
    is_project_member(project_id, auth.uid())
  );

CREATE POLICY "org_member_transactions_select" ON transactions
  FOR SELECT USING (
    is_org_member(organization_id, auth.uid())
  );

CREATE POLICY "project_lead_transactions_manage" ON transactions
  FOR ALL USING (
    get_project_role(project_id, auth.uid()) IN ('owner', 'lead', 'manager')
  );

-- ============================================================================
-- RLS POLICIES - Documents
-- ============================================================================

CREATE POLICY "super_admin_all_documents" ON documents
  FOR ALL USING (
    public.is_super_admin()
  );

CREATE POLICY "project_member_documents_select" ON documents
  FOR SELECT USING (
    is_project_member(project_id, auth.uid())
    AND (NOT is_confidential OR uploaded_by = auth.uid() OR get_project_role(project_id, auth.uid()) IN ('owner', 'lead', 'manager'))
  );

CREATE POLICY "org_member_documents_select" ON documents
  FOR SELECT USING (
    is_org_member(organization_id, auth.uid())
    AND (NOT is_confidential OR uploaded_by = auth.uid() OR get_org_role(organization_id, auth.uid()) IN ('owner', 'admin'))
  );

CREATE POLICY "project_member_documents_manage" ON documents
  FOR ALL USING (
    is_project_member(project_id, auth.uid())
  );

-- Document versions
CREATE POLICY "super_admin_all_document_versions" ON document_versions
  FOR ALL USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

CREATE POLICY "project_member_document_versions_select" ON document_versions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM documents d
      WHERE d.id = document_versions.document_id
        AND is_project_member(d.project_id, auth.uid())
    )
  );

CREATE POLICY "project_member_document_versions_manage" ON document_versions
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM documents d
      WHERE d.id = document_versions.document_id
        AND is_project_member(d.project_id, auth.uid())
    )
  );

-- ============================================================================
-- RLS POLICIES - Document Folders
-- ============================================================================

CREATE POLICY "project_member_folders_select" ON document_folders
  FOR SELECT USING (
    is_project_member(project_id, auth.uid())
  );

CREATE POLICY "project_member_folders_manage" ON document_folders
  FOR ALL USING (
    is_project_member(project_id, auth.uid())
  );

-- ============================================================================
-- RLS POLICIES - Phases
-- ============================================================================

CREATE POLICY "super_admin_all_phases" ON phases
  FOR ALL USING (
    public.is_super_admin()
  );

CREATE POLICY "project_member_phases_select" ON phases
  FOR SELECT USING (
    is_project_member(project_id, auth.uid())
  );

CREATE POLICY "project_lead_phases_manage" ON phases
  FOR ALL USING (
    get_project_role(project_id, auth.uid()) IN ('owner', 'lead', 'manager')
  );

-- ============================================================================
-- RLS POLICIES - Tasks
-- ============================================================================

CREATE POLICY "super_admin_all_tasks" ON tasks
  FOR ALL USING (
    public.is_super_admin()
  );

CREATE POLICY "project_member_tasks_select" ON tasks
  FOR SELECT USING (
    is_project_member(project_id, auth.uid())
  );

CREATE POLICY "project_member_tasks_manage" ON tasks
  FOR ALL USING (
    is_project_member(project_id, auth.uid())
    AND (
      assignee_id = auth.uid()
      OR reporter_id = auth.uid()
      OR get_project_role(project_id, auth.uid()) IN ('owner', 'lead', 'manager')
    )
  );

-- ============================================================================
-- RLS POLICIES - Task Comments
-- ============================================================================

CREATE POLICY "project_member_task_comments_select" ON task_comments
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM tasks
      WHERE id = task_comments.task_id
      AND is_project_member(project_id, auth.uid())
    )
  );

CREATE POLICY "project_member_task_comments_manage" ON task_comments
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM tasks
      WHERE id = task_comments.task_id
      AND is_project_member(project_id, auth.uid())
    )
  );

-- ============================================================================
-- RLS POLICIES - Notifications
-- ============================================================================

CREATE POLICY "own_notifications" ON notifications
  FOR ALL USING (
    user_id = auth.uid()
  );

-- ============================================================================
-- RLS POLICIES - Activity Logs
-- ============================================================================

CREATE POLICY "super_admin_all_activity" ON activity_logs
  FOR SELECT USING (
    public.is_super_admin()
  );

CREATE POLICY "org_member_activity_select" ON activity_logs
  FOR SELECT USING (
    is_org_member(organization_id, auth.uid())
  );

CREATE POLICY "project_member_activity_select" ON activity_logs
  FOR SELECT USING (
    project_id IS NOT NULL AND is_project_member(project_id, auth.uid())
  );

-- ============================================================================
-- TRIGGERS FOR UPDATED_AT
-- ============================================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Compute parcel centroid/area/perimeter on insert/update
CREATE OR REPLACE FUNCTION public.set_parcel_centroid()
RETURNS TRIGGER AS $$
BEGIN
  NEW.centroid := ST_Centroid(NEW.geometry::geometry)::geography;
  NEW.area_sqm := ST_Area(NEW.geometry::geometry);
  NEW.perimeter_m := ST_Perimeter(NEW.geometry::geometry);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public, extensions;

CREATE TRIGGER set_parcel_centroid_trigger
  BEFORE INSERT OR UPDATE OF geometry ON parcels
  FOR EACH ROW EXECUTE FUNCTION public.set_parcel_centroid();

-- Compute document folder path from parent folder
CREATE OR REPLACE FUNCTION public.set_document_folder_path()
RETURNS TRIGGER AS $$
DECLARE
  v_parent_path TEXT;
BEGIN
  IF NEW.parent_id IS NOT NULL THEN
    SELECT path INTO v_parent_path FROM public.document_folders WHERE id = NEW.parent_id;
  END IF;
  NEW.path := COALESCE(v_parent_path, '') || '/' || NEW.name;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER set_document_folder_path_trigger
  BEFORE INSERT OR UPDATE OF name, parent_id ON document_folders
  FOR EACH ROW EXECUTE FUNCTION public.set_document_folder_path();

-- Prevent privilege escalation: only super admins (or service role) can change a profile role
CREATE OR REPLACE FUNCTION public.prevent_profile_role_escalation()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    IF auth.uid() IS NOT NULL AND NOT public.is_super_admin() THEN
      RAISE EXCEPTION 'Only super admins can change profile roles';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER prevent_profile_role_escalation_trigger
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_profile_role_escalation();

-- Apply updated_at triggers
CREATE TRIGGER update_organizations_updated_at BEFORE UPDATE ON organizations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_organization_members_updated_at BEFORE UPDATE ON organization_members
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_project_members_updated_at BEFORE UPDATE ON project_members
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_parcels_updated_at BEFORE UPDATE ON parcels
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_budgets_updated_at BEFORE UPDATE ON budgets
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_transactions_updated_at BEFORE UPDATE ON transactions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_document_folders_updated_at BEFORE UPDATE ON document_folders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_documents_updated_at BEFORE UPDATE ON documents
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_phases_updated_at BEFORE UPDATE ON phases
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_task_comments_updated_at BEFORE UPDATE ON task_comments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- FUNCTION: Auto-create profile on user signup
-- ============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, first_name, last_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data->>'first_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'last_name', ''),
    'member'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- FUNCTION: Log activity
-- ============================================================================

CREATE OR REPLACE FUNCTION log_activity(
  p_organization_id UUID,
  p_project_id UUID,
  p_user_id UUID,
  p_action VARCHAR,
  p_entity_type VARCHAR,
  p_entity_id UUID,
  p_old_values JSONB DEFAULT NULL,
  p_new_values JSONB DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}'
)
RETURNS VOID AS $$
BEGIN
  INSERT INTO public.activity_logs (
    organization_id, project_id, user_id, action, entity_type, entity_id,
    old_values, new_values, metadata
  ) VALUES (
    p_organization_id, p_project_id, p_user_id, p_action, p_entity_type, p_entity_id,
    p_old_values, p_new_values, p_metadata
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- ============================================================================
-- FUNCTION: Create parcel history entry
-- ============================================================================

CREATE OR REPLACE FUNCTION create_parcel_history()
RETURNS TRIGGER AS $$
DECLARE
  v_field TEXT;
  v_old JSONB;
  v_new JSONB;
BEGIN
  IF TG_OP = 'INSERT' THEN
    RETURN NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    FOR v_field IN SELECT jsonb_object_keys(to_jsonb(NEW) - to_jsonb(OLD))
    LOOP
      v_old := to_jsonb(OLD)->v_field;
      v_new := to_jsonb(NEW)->v_field;
      IF v_old IS DISTINCT FROM v_new THEN
        INSERT INTO public.parcel_history (parcel_id, field_name, old_value, new_value, changed_by)
        VALUES (NEW.id, v_field, v_old, v_new, NEW.created_by);
      END IF;
    END LOOP;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER parcel_history_trigger
  AFTER INSERT OR UPDATE OR DELETE ON parcels
  FOR EACH ROW EXECUTE FUNCTION create_parcel_history();

-- ============================================================================
-- VIEW: Project Summary with Stats
-- ============================================================================

CREATE VIEW project_summary WITH (security_invoker = true) AS
SELECT
  p.id,
  p.organization_id,
  p.name,
  p.code,
  p.type,
  p.status,
  p.location,
  p.budget_total,
  p.budget_spent,
  p.budget_currency,
  p.start_date,
  p.target_end_date,
  p.created_at,
  COUNT(DISTINCT pm.user_id) AS member_count,
  COUNT(DISTINCT par.id) AS parcel_count,
  COUNT(DISTINCT t.id) AS task_count,
  COUNT(DISTINCT t.id) FILTER (WHERE t.status = 'done') AS completed_tasks,
  COALESCE(SUM(par.area_sqm), 0) AS total_parcel_area,
  COALESCE(SUM(b.amount_planned), 0) AS total_budget_planned,
  COALESCE(SUM(b.amount_spent), 0) AS total_budget_spent
FROM projects p
LEFT JOIN project_members pm ON p.id = pm.project_id AND pm.is_active = TRUE
LEFT JOIN parcels par ON p.id = par.project_id AND par.deleted_at IS NULL
LEFT JOIN tasks t ON p.id = t.project_id AND t.deleted_at IS NULL
LEFT JOIN budgets b ON p.id = b.project_id AND b.deleted_at IS NULL
WHERE p.deleted_at IS NULL
GROUP BY p.id;

-- ============================================================================
-- VIEW: Organization Summary
-- ============================================================================

CREATE VIEW organization_summary WITH (security_invoker = true) AS
SELECT
  o.id,
  o.name,
  o.slug,
  o.subscription_tier,
  o.subscription_status,
  o.default_currency,
  o.created_at,
  COUNT(DISTINCT om.user_id) AS member_count,
  COUNT(DISTINCT p.id) AS project_count,
  COUNT(DISTINCT p.id) FILTER (WHERE p.status = 'active') AS active_projects
FROM organizations o
LEFT JOIN organization_members om ON o.id = om.organization_id AND om.is_active = TRUE
LEFT JOIN projects p ON o.id = p.organization_id AND p.deleted_at IS NULL
WHERE o.deleted_at IS NULL
GROUP BY o.id;

-- ============================================================================
-- GRANT PERMISSIONS
-- ============================================================================

GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO postgres, authenticated, service_role;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO postgres, authenticated, service_role;

-- ============================================================================
-- DEFAULT DATA
-- ============================================================================

-- Insert default document folder structure template
INSERT INTO document_folders (id, project_id, organization_id, name, description, sort_order, created_by)
SELECT
  uuid_generate_v4(),
  p.id,
  p.organization_id,
  folder.name,
  folder.description,
  folder.sort_order,
  p.created_by
FROM projects p
CROSS JOIN (VALUES
  ('01-Administratif', 'Documents administratifs et juridiques', 1),
  ('02-Financier', 'Budgets, factures, suivis financiers', 2),
  ('03-Technique', 'Plans, études, notes de calcul', 3),
  ('04-Commercial', 'Brochures, contrats de vente, marketing', 4),
  ('05-Juridique', 'Permis, autorisations, contentieux', 5),
  ('06-Correspondance', 'Emails, courriers, comptes-rendus', 6)
) AS folder(name, description, sort_order)
WHERE p.deleted_at IS NULL
ON CONFLICT DO NOTHING;

-- ============================================================================
-- 002_billing.sql
-- ============================================================================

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

-- Restore Supabase auto-RLS event trigger if it exists
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_event_trigger WHERE evtname = 'rls_auto_enable') THEN
    BEGIN
      ALTER EVENT TRIGGER rls_auto_enable ENABLE;
    EXCEPTION
      WHEN insufficient_privilege THEN
        RAISE NOTICE 'rls_auto_enable could not be enabled (insufficient privilege)';
    END;
  END IF;
END $$;

-- ============================================================================
-- COMPATIBILITY PATCH — aligns schema with application data layer
-- Idempotent: safe to re-run.
-- ============================================================================

-- profiles.full_name is used throughout the app (embeds, auth, dashboard)
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS full_name text;

UPDATE public.profiles
SET full_name = trim(coalesce(first_name, '') || ' ' || coalesce(last_name, ''))
WHERE full_name IS NULL;

-- parcels.updated_by is written by the parcels data layer and embedded as
-- updated_by_user:profiles!parcels_updated_by_fkey(...)
ALTER TABLE public.parcels ADD COLUMN IF NOT EXISTS updated_by uuid;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'parcels_updated_by_fkey'
  ) THEN
    ALTER TABLE public.parcels
      ADD CONSTRAINT parcels_updated_by_fkey
      FOREIGN KEY (updated_by) REFERENCES public.profiles(id) ON DELETE SET NULL;
  END IF;
END $$;

NOTIFY pgrst, 'reload schema';
