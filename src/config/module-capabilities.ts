import type { ModuleCapability } from "./capabilities-types";
import { LAND_FINANCE_CAPABILITIES } from "./capabilities-land-finance";
import { PLANNING_CONSTRUCTION_CAPABILITIES } from "./capabilities-planning-construction";
import { SALES_OPS_CAPABILITIES } from "./capabilities-sales-ops";
import { DOCS_ANALYTICS_ADMIN_CAPABILITIES } from "./capabilities-docs-analytics-admin";

export type {
  AlertLevel,
  CapabilityGroup,
  ModuleAlert,
  ModuleAutomation,
  ModuleCapability,
  ModuleConnector,
  ModuleDocument,
  ModuleKpi,
  ModuleRecords,
  Trend,
  WorkflowStep,
} from "./capabilities-types";

export const MODULE_CAPABILITIES: Record<string, ModuleCapability> = {
  ...LAND_FINANCE_CAPABILITIES,
  ...PLANNING_CONSTRUCTION_CAPABILITIES,
  ...SALES_OPS_CAPABILITIES,
  ...DOCS_ANALYTICS_ADMIN_CAPABILITIES,
};

export const CAPABILITY_KEYS = Object.keys(MODULE_CAPABILITIES);

export function getModuleCapability(key: string): ModuleCapability | undefined {
  return MODULE_CAPABILITIES[key];
}
