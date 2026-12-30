export type UserRole =
  | "super_admin"
  | "org_admin"
  | "project_admin"
  | "project_manager"
  | "project_member"
  | "viewer";

export type OrganizationRole =
  | "owner"
  | "admin"
  | "member"
  | "viewer";

export type ProjectRole =
  | "admin"
  | "manager"
  | "member"
  | "viewer";

export type Permission =
  // Organization permissions
  | "org:read"
  | "org:write"
  | "org:delete"
  | "org:manage_members"
  | "org:manage_billing"
  | "org:manage_settings"
  // Project permissions
  | "project:read"
  | "project:write"
  | "project:delete"
  | "project:manage_members"
  | "project:manage_phases"
  | "project:manage_budget"
  | "project:manage_documents"
  // Module-specific permissions
  | "land:read"
  | "land:write"
  | "land:manage_parcels"
  | "finance:read"
  | "finance:write"
  | "finance:manage_budget"
  | "finance:manage_invoices"
  | "finance:manage_payments"
  | "documents:read"
  | "documents:write"
  | "documents:manage"
  | "contracts:read"
  | "contracts:write"
  | "contracts:manage"
  | "planning:read"
  | "planning:write"
  | "planning:manage"
  | "construction:read"
  | "construction:write"
  | "construction:manage"
  | "sales:read"
  | "sales:write"
  | "sales:manage"
  | "crm:read"
  | "crm:write"
  | "crm:manage"
  | "analytics:read"
  | "analytics:write"
  | "settings:read"
  | "settings:write"
  | "settings:manage_users"
  | "settings:manage_integrations"
  | "management:read"
  | "management:write";

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  super_admin: [
    "org:read", "org:write", "org:delete", "org:manage_members", "org:manage_billing", "org:manage_settings",
    "project:read", "project:write", "project:delete", "project:manage_members", "project:manage_phases", "project:manage_budget", "project:manage_documents",
    "land:read", "land:write", "land:manage_parcels",
    "finance:read", "finance:write", "finance:manage_budget", "finance:manage_invoices", "finance:manage_payments",
    "documents:read", "documents:write", "documents:manage",
    "contracts:read", "contracts:write", "contracts:manage",
    "planning:read", "planning:write", "planning:manage",
    "construction:read", "construction:write", "construction:manage",
    "sales:read", "sales:write", "sales:manage",
    "crm:read", "crm:write", "crm:manage",
    "analytics:read", "analytics:write",
    "settings:read", "settings:write", "settings:manage_users", "settings:manage_integrations",
    "management:read", "management:write",
  ],
  org_admin: [
    "org:read", "org:write", "org:manage_members", "org:manage_billing", "org:manage_settings",
    "project:read", "project:write", "project:manage_members", "project:manage_phases", "project:manage_budget", "project:manage_documents",
    "land:read", "land:write", "land:manage_parcels",
    "finance:read", "finance:write", "finance:manage_budget", "finance:manage_invoices", "finance:manage_payments",
    "documents:read", "documents:write", "documents:manage",
    "contracts:read", "contracts:write", "contracts:manage",
    "planning:read", "planning:write", "planning:manage",
    "construction:read", "construction:write", "construction:manage",
    "sales:read", "sales:write", "sales:manage",
    "crm:read", "crm:write", "crm:manage",
    "analytics:read", "analytics:write",
    "settings:read", "settings:write", "settings:manage_users", "settings:manage_integrations",
    "management:read", "management:write",
  ],
  project_admin: [
    "project:read", "project:write", "project:manage_members", "project:manage_phases", "project:manage_budget", "project:manage_documents",
    "land:read", "land:write", "land:manage_parcels",
    "finance:read", "finance:write", "finance:manage_budget", "finance:manage_invoices", "finance:manage_payments",
    "documents:read", "documents:write", "documents:manage",
    "contracts:read", "contracts:write", "contracts:manage",
    "planning:read", "planning:write", "planning:manage",
    "construction:read", "construction:write", "construction:manage",
    "sales:read", "sales:write", "sales:manage",
    "crm:read", "crm:write", "crm:manage",
    "analytics:read",
    "settings:read",
  ],
  project_manager: [
    "project:read", "project:write", "project:manage_phases", "project:manage_budget", "project:manage_documents",
    "land:read", "land:write",
    "finance:read", "finance:write", "finance:manage_budget", "finance:manage_invoices",
    "documents:read", "documents:write",
    "contracts:read", "contracts:write",
    "planning:read", "planning:write",
    "construction:read", "construction:write",
    "sales:read", "sales:write",
    "crm:read", "crm:write",
    "analytics:read",
    "settings:read",
  ],
  project_member: [
    "project:read",
    "land:read",
    "finance:read",
    "documents:read",
    "contracts:read",
    "planning:read",
    "construction:read",
    "sales:read",
    "crm:read",
    "analytics:read",
    "settings:read",
  ],
  viewer: [
    "project:read",
    "land:read",
    "finance:read",
    "documents:read",
    "contracts:read",
    "planning:read",
    "construction:read",
    "sales:read",
    "crm:read",
    "analytics:read",
  ],
};

export const ORG_ROLE_PERMISSIONS: Record<OrganizationRole, Permission[]> = {
  owner: [
    "org:read", "org:write", "org:delete", "org:manage_members", "org:manage_billing", "org:manage_settings",
    "project:read", "project:write", "project:delete", "project:manage_members", "project:manage_phases", "project:manage_budget", "project:manage_documents",
    "land:read", "land:write", "land:manage_parcels",
    "finance:read", "finance:write", "finance:manage_budget", "finance:manage_invoices", "finance:manage_payments",
    "documents:read", "documents:write", "documents:manage",
    "contracts:read", "contracts:write", "contracts:manage",
    "planning:read", "planning:write", "planning:manage",
    "construction:read", "construction:write", "construction:manage",
    "sales:read", "sales:write", "sales:manage",
    "crm:read", "crm:write", "crm:manage",
    "analytics:read", "analytics:write",
    "settings:read", "settings:write", "settings:manage_users", "settings:manage_integrations",
  ],
  admin: [
    "org:read", "org:write", "org:manage_members", "org:manage_billing", "org:manage_settings",
    "project:read", "project:write", "project:manage_members", "project:manage_phases", "project:manage_budget", "project:manage_documents",
    "land:read", "land:write", "land:manage_parcels",
    "finance:read", "finance:write", "finance:manage_budget", "finance:manage_invoices", "finance:manage_payments",
    "documents:read", "documents:write", "documents:manage",
    "contracts:read", "contracts:write", "contracts:manage",
    "planning:read", "planning:write", "planning:manage",
    "construction:read", "construction:write", "construction:manage",
    "sales:read", "sales:write", "sales:manage",
    "crm:read", "crm:write", "crm:manage",
    "analytics:read", "analytics:write",
    "settings:read", "settings:write", "settings:manage_users", "settings:manage_integrations",
  ],
  member: [
    "org:read",
    "project:read", "project:write",
    "land:read", "land:write",
    "finance:read", "finance:write",
    "documents:read", "documents:write",
    "contracts:read", "contracts:write",
    "planning:read", "planning:write",
    "construction:read", "construction:write",
    "sales:read", "sales:write",
    "crm:read", "crm:write",
    "analytics:read",
    "settings:read",
  ],
  viewer: [
    "org:read",
    "project:read",
    "land:read",
    "finance:read",
    "documents:read",
    "contracts:read",
    "planning:read",
    "construction:read",
    "sales:read",
    "crm:read",
    "analytics:read",
    "settings:read",
  ],
};

export function hasPermission(userPermissions: Permission[], requiredPermission: Permission): boolean {
  return userPermissions.includes(requiredPermission);
}

export function getPermissionsForRole(role: UserRole): Permission[] {
  return ROLE_PERMISSIONS[role] || [];
}

export function getPermissionsForOrgRole(role: OrganizationRole): Permission[] {
  return ORG_ROLE_PERMISSIONS[role] || [];
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string;
  locale: "fr" | "en" | "es" | "ar" | "pt" | "de" | "it" | "nl" | "zh";
  timezone: string;
  created_at: string;
  updated_at: string;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  logo_url?: string;
  primary_color?: string;
  secondary_color?: string;
  currency: string;
  default_locale: "fr" | "en" | "es" | "ar" | "pt" | "de" | "it" | "nl" | "zh";
  subscription_tier: "starter" | "professional" | "enterprise";
  subscription_status: "active" | "past_due" | "canceled" | "trialing";
  trial_ends_at?: string;
  created_at: string;
  updated_at: string;
}

export interface OrganizationMember {
  id: string;
  organization_id: string;
  user_id: string;
  role: OrganizationRole;
  invited_by: string;
  invited_at: string;
  joined_at?: string;
  status: "pending" | "active" | "inactive";
}

export interface Project {
  id: string;
  organization_id: string;
  name: string;
  code: string;
  description?: string;
  type: "residential" | "commercial" | "mixed_use" | "industrial" | "infrastructure" | "renovation";
  status: "planning" | "pre_construction" | "construction" | "completed" | "on_hold" | "canceled";
  address?: string;
  city?: string;
  country?: string;
  postal_code?: string;
  latitude?: number;
  longitude?: number;
  start_date?: string;
  end_date?: string;
  estimated_budget?: number;
  actual_cost?: number;
  currency: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectMember {
  id: string;
  project_id: string;
  user_id: string;
  role: ProjectRole;
  invited_by: string;
  invited_at: string;
  joined_at?: string;
  status: "pending" | "active" | "inactive";
}

export interface Module {
  id: string;
  name: string;
  key: string;
  description?: string;
  icon: string;
  category: "land" | "finance" | "planning" | "construction" | "sales" | "management" | "analytics";
  is_enabled?: boolean;
  required_permissions: Permission[];
  sort_order: number;
  has_ai?: boolean;
  ai_features?: string[];
  has_3d?: boolean;
  ai_3d_features?: string[];
  has_map?: boolean;
  ai_map_features?: string[];
}