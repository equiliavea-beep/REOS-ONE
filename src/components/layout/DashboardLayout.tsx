"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

function TrialBanner() {
  const params = useParams();
  const locale = (params?.locale as string) || "fr";
  const [info, setInfo] = useState<{ canWrite: boolean; trial: { hoursLeft: number | null; endsAt: string | null; status: string } | null } | null>(null);
  useEffect(() => {
    fetch("/api/billing/status").then(r => r.json()).then(setInfo).catch(() => {});
  }, []);
  if (!info?.trial) return null;
  if (info.canWrite && (info.trial.hoursLeft ?? 999) > 24) return null;
  const expired = !info.canWrite;
  return (
    <div className={cn("px-4 py-2 text-sm flex items-center justify-between gap-4", expired ? "bg-red-50 text-red-800 border-b border-red-200" : "bg-amber-50 text-amber-900 border-b border-amber-200")}>
      <span>
        {expired
          ? "Votre essai est termin?. La cr?ation/modification est bloqu?e ; vos donn?es restent consultables."
          : `Essai gratuit : ${Math.max(0, info.trial.hoursLeft ?? 0).toFixed(1)} h restantes.`}
      </span>
      <Link href={`/${locale}/pricing`} className="underline font-medium whitespace-nowrap">Choisir une formule</Link>
    </div>
  );
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  return (
    <div className="min-h-screen bg-warm-parchment dark:bg-walnut-shell">
      <Sidebar />
      <div
        className={cn(
          "flex-1 flex flex-col min-w-0 transition-all duration-300 lg:ml-0",
          sidebarCollapsed ? "lg:ml-16" : "lg:ml-64"
        )}
      >
        <Header />
        <TrialBanner />
        <main
          className="flex-1 p-4 lg:p-6 overflow-auto"
          role="main"
          id="main-content"
        >
          {children}
        </main>
      </div>
    </div>
  );
}