/**
 * Clés de stockage local des espaces module.
 * Versionner les clés permet d'ignorer les anciennes données de démonstration
 * générées par les versions précédentes.
 */

export const WORKSPACE_STORAGE_VERSION = "v2";
export const SUITE_STORAGE_VERSION = "v1";

export function workspaceStorageKey(moduleKey: string): string {
  return `reos-one:module:${moduleKey}:${WORKSPACE_STORAGE_VERSION}`;
}

export function suiteBaseKey(moduleKey: string): string {
  return `reos-one:suite:${moduleKey}:${SUITE_STORAGE_VERSION}`;
}

export function suiteJournalKey(moduleKey: string): string {
  return `${suiteBaseKey(moduleKey)}:journal`;
}

export interface StoredRow {
  id?: string;
  values: Array<string | number>;
}

/** Lit les lignes d'un module depuis le navigateur (aucune donnée de démo). */
export function readWorkspaceRows(moduleKey: string): StoredRow[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(workspaceStorageKey(moduleKey));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((row): row is StoredRow => Boolean(row) && Array.isArray(row.values))
      .map((row, index) => ({
        id: String(row.id || `${moduleKey}-stored-${index}`),
        values: row.values,
      }));
  } catch {
    return [];
  }
}

export interface JournalEntry {
  at: string;
  action: string;
}

/** Lit le journal d'audit local d'un module. */
export function readSuiteJournal(moduleKey: string): JournalEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(suiteJournalKey(moduleKey));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is JournalEntry =>
        Boolean(entry) && typeof entry.action === "string" && typeof entry.at === "string"
    );
  } catch {
    return [];
  }
}

/** Ajoute une entrée au journal d'audit local et notifie l'interface. */
export function appendSuiteJournal(moduleKey: string, action: string): void {
  if (typeof window === "undefined") return;
  try {
    const entries = readSuiteJournal(moduleKey);
    const next: JournalEntry[] = [
      { at: new Date().toISOString(), action },
      ...entries,
    ].slice(0, 60);
    window.localStorage.setItem(suiteJournalKey(moduleKey), JSON.stringify(next));
    window.dispatchEvent(
      new CustomEvent("reos-journal-update", { detail: { moduleKey } })
    );
  } catch {
    // Stockage indisponible : le journal reste en mémoire dans les composants.
  }
}
