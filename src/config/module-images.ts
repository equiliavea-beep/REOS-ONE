/**
 * Visuels réels associés à chaque module et catégorie.
 * Les fichiers sont stockés dans public/images/modules et public/images/features.
 */
export const MODULE_IMAGES: Record<string, string> = {
  "land-parcels": "/images/modules/land-parcels.jpg",
  "land-acquisition": "/images/modules/land-acquisition.jpg",
  "land-zoning": "/images/modules/land-zoning.jpg",
  "finance-budget": "/images/modules/finance-budget.jpg",
  "finance-accounting": "/images/modules/finance-accounting.jpg",
  "finance-cashflow": "/images/modules/finance-cashflow.jpg",
  "finance-invoices": "/images/modules/finance-invoices.jpg",
  "finance-tax": "/images/modules/finance-tax.jpg",
  "planning-master": "/images/modules/planning-master.jpg",
  "planning-permits": "/images/modules/planning-permits.jpg",
  "planning-design": "/images/modules/planning-design.jpg",
  "planning-bim": "/images/modules/planning-bim.jpg",
  "construction-tenders": "/images/modules/construction-tenders.jpg",
  "construction-contracts": "/images/modules/construction-contracts.jpg",
  "construction-site": "/images/modules/construction-site.jpg",
  "construction-quality": "/images/modules/construction-quality.jpg",
  "construction-procurement": "/images/modules/construction-procurement.jpg",
  "sales-marketing": "/images/modules/sales-marketing.jpg",
  "sales-reservations": "/images/modules/sales-reservations.jpg",
  "sales-delivery": "/images/modules/sales-delivery.jpg",
  "sales-crm": "/images/modules/sales-crm.jpg",
  "management-leases": "/images/modules/management-leases.jpg",
  "management-maintenance": "/images/modules/management-maintenance.jpg",
  "management-assets": "/images/modules/management-assets.jpg",
  "documents-ged": "/images/modules/documents-ged.jpg",
  "documents-compliance": "/images/modules/documents-compliance.jpg",
  "analytics-dashboard": "/images/modules/analytics-dashboard.jpg",
  "analytics-bi": "/images/modules/analytics-bi.jpg",
  "admin-organizations": "/images/modules/admin-organizations.jpg",
  "admin-users": "/images/modules/admin-users.jpg",
  "admin-integrations": "/images/modules/admin-integrations.jpg",
  "admin-billing": "/images/features/admin.jpg",
  "my-subscription": "/images/features/admin.jpg",
};

export const CATEGORY_IMAGES: Record<string, string> = {
  land: "/images/features/land.jpg",
  finance: "/images/features/finance.jpg",
  planning: "/images/features/planning.jpg",
  construction: "/images/features/construction.jpg",
  sales: "/images/features/sales.jpg",
  management: "/images/features/management.jpg",
  documents: "/images/features/documents.jpg",
  analytics: "/images/features/analytics.jpg",
  ai: "/images/features/ai.jpg",
  admin: "/images/features/admin.jpg",
};

export function getModuleImage(key: string): string {
  return MODULE_IMAGES[key] || "/images/features/analytics.jpg";
}
