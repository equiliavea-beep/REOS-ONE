"use client";

import { useEffect, useState } from "react";
import { MODULES } from "@/config/modules";
import { WORKSPACE_MODULES } from "@/config/module-workspace";
import { readSuiteJournal, readWorkspaceRows } from "@/lib/workspace-storage";

export interface DashboardStats {
  records: number;
  modulesUsed: number;
  journalActions: number;
  deadlines: number;
}

export interface ActivityItem {
  at: string;
  action: string;
  moduleKey: string;
  moduleTitle: string;
}

export interface DeadlineItem {
  date: string;
  title: string;
  moduleKey: string;
  moduleTitle: string;
  status?: string;
}

export interface DashboardData {
  stats: DashboardStats;
  activity: ActivityItem[];
  deadlines: DeadlineItem[];
}

const EMPTY: DashboardData = {
  stats: { records: 0, modulesUsed: 0, journalActions: 0, deadlines: 0 },
  activity: [],
  deadlines: [],
};

/**
 * Agrège UNIQUEMENT les données réellement saisies par l'utilisateur
 * (stockage local versionné des modules). Aucune donnée de démonstration.
 */
export function useDashboardData(): DashboardData {
  const [data, setData] = useState<DashboardData>(EMPTY);

  useEffect(() => {
    const moduleKeys = MODULES.map((module) => module.key);
    let records = 0;
    let modulesUsed = 0;
    let journalActions = 0;
    const activity: ActivityItem[] = [];
    const deadlines: DeadlineItem[] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (const key of moduleKeys) {
      const rows = readWorkspaceRows(key);
      if (rows.length > 0) modulesUsed += 1;
      records += rows.length;

      const journal = readSuiteJournal(key);
      journalActions += journal.length;
      const moduleTitle = WORKSPACE_MODULES[key]?.title ?? key;
      journal.slice(0, 10).forEach((entry) => {
        activity.push({ ...entry, moduleKey: key, moduleTitle });
      });

      const config = WORKSPACE_MODULES[key];
      if (config) {
        const dateColumns = config.columns
          .map((column, index) => ({ column, index }))
          .filter(
            ({ column }) =>
              column.type === "date" &&
              !/derni|last|naissance|birth|contact|synchro|created|création/i.test(column.label)
          );
        const statusIndex = config.columns.findIndex((column) => column.type === "select");

        rows.forEach((row) => {
          dateColumns.forEach(({ column, index }) => {
            const raw = String(row.values[index] ?? "");
            if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return;
            const date = new Date(`${raw}T00:00:00`);
            if (Number.isNaN(date.getTime()) || date < today) return;
            deadlines.push({
              date: raw,
              title: String(row.values[0] ?? column.label),
              moduleKey: key,
              moduleTitle: config.title,
              status: statusIndex >= 0 ? String(row.values[statusIndex] ?? "") : undefined,
            });
          });
        });
      }
    }

    activity.sort((a, b) => b.at.localeCompare(a.at));
    deadlines.sort((a, b) => a.date.localeCompare(b.date));

    setData({
      stats: {
        records,
        modulesUsed,
        journalActions,
        deadlines: deadlines.length,
      },
      activity: activity.slice(0, 6),
      deadlines: deadlines.slice(0, 6),
    });
  }, []);

  return data;
}
