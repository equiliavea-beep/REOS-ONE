export type Trend = "up" | "down" | "flat";
export type AlertLevel = "info" | "warning" | "critical";

export interface CapabilityGroup {
  group: string;
  items: string[];
}

export interface WorkflowStep {
  step: string;
  owner: string;
  duration: string;
}

export interface ModuleKpi {
  label: string;
  value: string;
  delta: string;
  trend: Trend;
}

export interface ModuleAlert {
  level: AlertLevel;
  text: string;
}

export interface ModuleAutomation {
  name: string;
  trigger: string;
  action: string;
}

export interface ModuleDocument {
  name: string;
  format: string;
  description: string;
}

export interface ModuleConnector {
  name: string;
  category: string;
  status: "connected" | "available";
}

export interface ModuleRecords {
  columns: string[];
  rows: Array<Array<string | number>>;
}

export interface ModuleCapability {
  key: string;
  title: string;
  subtitle: string;
  category: string;
  competitors: string[];
  features: CapabilityGroup[];
  workflow: WorkflowStep[];
  kpis: ModuleKpi[];
  alerts: ModuleAlert[];
  automations: ModuleAutomation[];
  documents: ModuleDocument[];
  connectors: ModuleConnector[];
  records?: ModuleRecords;
}

export function baseConnectors(extra: Array<[string, string]> = []): ModuleConnector[] {
  const base: Array<[string, string]> = [
    ["API REST & Webhooks", "Plateforme"],
    ["Microsoft 365 / SharePoint", "Documents"],
    ["Google Workspace / Drive", "Documents"],
    ["Export comptable (CSV / FEC)", "Finance"],
    ["Stockage documentaire S3", "Documents"],
  ];
  return [...base, ...extra].map(([name, category]) => ({
    name,
    category,
    status: "available" as const,
  }));
}

export function f(group: string, ...items: string[]): CapabilityGroup {
  return { group, items };
}

export function w(step: string, owner = "Équipe projet", duration = "1 j"): WorkflowStep {
  return { step, owner, duration };
}

export function k(label: string, value: string, delta: string, trend: Trend = "flat"): ModuleKpi {
  return { label, value, delta, trend };
}

export function a(level: AlertLevel, text: string): ModuleAlert {
  return { level, text };
}

export function auto(name: string, trigger: string, action: string): ModuleAutomation {
  return { name, trigger, action };
}

export function doc(name: string, format: string, description: string): ModuleDocument {
  return { name, format, description };
}
