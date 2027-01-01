"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";

export interface ModuleRow {
  id: string;
  values: Array<string | number>;
}

export type RecordsSource = "loading" | "server" | "local" | "guest";

const cacheKey = (moduleKey: string) => `reos-one:module:${moduleKey}:v2`;
const migratedKey = (moduleKey: string) => `reos-one:module:${moduleKey}:migrated-v3`;

function readCache(moduleKey: string): ModuleRow[] {
  try {
    const raw = window.localStorage.getItem(cacheKey(moduleKey));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (r): r is { id: unknown; values: unknown } =>
          Boolean(r) && typeof r === "object" && Array.isArray((r as { values?: unknown }).values)
      )
      .map((r, i) => ({
        id: String((r as { id?: unknown }).id ?? `local-${i}`),
        values: (r.values as Array<string | number>).map((v) =>
          typeof v === "number" ? v : String(v ?? "")
        ),
      }));
  } catch {
    return [];
  }
}

function writeCache(moduleKey: string, rows: ModuleRow[]) {
  try {
    window.localStorage.setItem(cacheKey(moduleKey), JSON.stringify(rows));
  } catch {
    // quota / navigation privée
  }
}

function newRowId(moduleKey: string): string {
  const rand =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  return `${moduleKey}-${rand}`;
}

interface ServerRecord {
  record_id: string;
  values: Array<string | number>;
}

/**
 * Source de données des espaces module :
 * - utilisateur connecté : API + Postgres (RLS multi-tenant), cache local de lecture ;
 * - base non migrée / réseau indisponible : repli local clairement signalé ;
 * - visiteur non connecté : localStorage (mode invité).
 */
export function useModuleRecords(moduleKey: string, columnCount: number) {
  const { user, loading: authLoading } = useAuth();
  const [rows, setRows] = useState<ModuleRow[]>([]);
  const [source, setSource] = useState<RecordsSource>("loading");
  const [banner, setBanner] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const booted = useRef(false);

  const commit = useCallback(
    (next: ModuleRow[]) => {
      setRows(next);
      writeCache(moduleKey, next);
    },
    [moduleKey]
  );

  const fetchServer = useCallback(async (): Promise<ServerRecord[]> => {
    const res = await fetch(`/api/modules/${encodeURIComponent(moduleKey)}/records`, {
      headers: { Accept: "application/json" },
    });
    if (res.status === 401) {
      const err = new Error("UNAUTHENTICATED") as Error & { code?: string };
      err.code = "UNAUTHENTICATED";
      throw err;
    }
    if (res.status === 503) {
      const err = new Error("MIGRATION_REQUIRED") as Error & { code?: string };
      err.code = "MIGRATION_REQUIRED";
      throw err;
    }
    if (!res.ok) {
      const err = new Error(`HTTP_${res.status}`) as Error & { code?: string };
      err.code = "SERVER_ERROR";
      throw err;
    }
    const json = (await res.json()) as { records?: ServerRecord[] };
    return json.records ?? [];
  }, [moduleKey]);

  // Chargement initial + synchronisation
  useEffect(() => {
    if (booted.current) return;
    // Affichage instantané du cache
    setRows(readCache(moduleKey));

    if (authLoading) return;
    booted.current = true;

    let cancelled = false;

    async function boot() {
      if (!user) {
        setSource("guest");
        setBanner("Mode invité : vos données restent dans ce navigateur. Connectez-vous pour les synchroniser.");
        return;
      }

      try {
        let serverRecords = await fetchServer();

        // Migration unique des données locales existantes vers le serveur
        if (serverRecords.length === 0 && !window.localStorage.getItem(migratedKey(moduleKey))) {
          const localRows = readCache(moduleKey).filter((r) => r.values.length === columnCount);
          if (localRows.length > 0) {
            for (const row of localRows) {
              try {
                await fetch(`/api/modules/${encodeURIComponent(moduleKey)}/records`, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ recordId: row.id, values: row.values }),
                });
              } catch {
                // une ligne peut échouer ; les autres sont tentées
              }
            }
            window.localStorage.setItem(migratedKey(moduleKey), "1");
            serverRecords = await fetchServer();
          } else {
            window.localStorage.setItem(migratedKey(moduleKey), "1");
          }
        }

        if (cancelled) return;
        const serverRows: ModuleRow[] = serverRecords.map((r) => ({ id: r.record_id, values: r.values }));
        commit(serverRows);
        setSource("server");
        setBanner(null);
      } catch (error) {
        if (cancelled) return;
        const code = (error as { code?: string })?.code;
        if (code === "UNAUTHENTICATED") {
          setSource("guest");
          setBanner("Session absente : données locales uniquement.");
        } else if (code === "MIGRATION_REQUIRED") {
          setSource("local");
          setBanner(
            "Persistance serveur en attente : exécutez la migration 003_module_records.sql dans Supabase. Vos saisies restent enregistrées dans ce navigateur."
          );
        } else {
          setSource("local");
          setBanner("Synchronisation serveur indisponible : données conservées localement.");
        }
      }
    }

    void boot();
    return () => {
      cancelled = true;
    };
  }, [authLoading, user, moduleKey, columnCount, fetchServer, commit]);

  const createRow = useCallback(
    async (values: Array<string | number>): Promise<ModuleRow> => {
      const row: ModuleRow = { id: newRowId(moduleKey), values };
      setSaving(true);
      // Mode local / invité : écriture immédiate dans le cache
      if (source !== "server") {
        commit([row, ...rows]);
        setSaving(false);
        return row;
      }
      try {
        const res = await fetch(`/api/modules/${encodeURIComponent(moduleKey)}/records`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ recordId: row.id, values }),
        });
        if (!res.ok) throw new Error(`CREATE_${res.status}`);
        const json = (await res.json()) as { record: ServerRecord };
        const saved: ModuleRow = { id: json.record.record_id, values: json.record.values };
        commit([saved, ...rows]);
        return saved;
      } finally {
        setSaving(false);
      }
    },
    [moduleKey, source, rows, commit]
  );

  const updateRow = useCallback(
    async (id: string, values: Array<string | number>): Promise<void> => {
      setSaving(true);
      const previous = rows;
      commit(rows.map((r) => (r.id === id ? { ...r, values } : r)));
      if (source !== "server") {
        setSaving(false);
        return;
      }
      try {
        const res = await fetch(
          `/api/modules/${encodeURIComponent(moduleKey)}/records/${encodeURIComponent(id)}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ values }),
          }
        );
        if (!res.ok) throw new Error(`UPDATE_${res.status}`);
        const json = (await res.json()) as { record: ServerRecord };
        commit(
          rows.map((r) => (r.id === id ? { id: json.record.record_id, values: json.record.values } : r))
        );
      } catch (error) {
        commit(previous); // rollback optimiste
        throw error;
      } finally {
        setSaving(false);
      }
    },
    [moduleKey, source, rows, commit]
  );

  const removeRow = useCallback(
    async (id: string): Promise<void> => {
      setSaving(true);
      const previous = rows;
      commit(rows.filter((r) => r.id !== id));
      if (source !== "server") {
        setSaving(false);
        return;
      }
      try {
        const res = await fetch(
          `/api/modules/${encodeURIComponent(moduleKey)}/records/${encodeURIComponent(id)}`,
          { method: "DELETE" }
        );
        if (!res.ok) throw new Error(`DELETE_${res.status}`);
      } catch (error) {
        commit(previous);
        throw error;
      } finally {
        setSaving(false);
      }
    },
    [moduleKey, source, rows, commit]
  );

  return { rows, source, banner, saving, createRow, updateRow, removeRow };
}
