"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  ChevronRight,
  ChevronDown,
  LayoutDashboard,
  Building2,
  Users,
  Settings,
  MapPin,
  DollarSign,
  Layout,
  HardHat,
  ShoppingCart,
  BarChart3,
  FolderOpen,
  Shield,
  FileText,
  Calculator,
  BookOpen,
  Activity,
  Package,
  Megaphone,
  Truck,
  Home,
  Wrench,
  FolderOpen as FolderOpenIcon,
  CheckCircle2,
  TrendingUp,
  Building,
  UserCog,
  Plug,
  Box,
  Triangle,
  FileCheck,
  Gavel,
  FileSignature,
  ShieldCheck,
  Percent,
  Receipt,
  User,
  LogOut,
  Menu,
  X,
  ChevronLeft,
} from "lucide-react";
import { MODULES, MODULE_CATEGORIES, getModulesByCategory } from "@/config/modules";
import { useAuth } from "@/context/AuthContext";
import { useLocale, useTranslations } from "next-intl";

const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  land: MapPin,
  finance: DollarSign,
  planning: Layout,
  construction: HardHat,
  sales: ShoppingCart,
  management: Building2,
  analytics: BarChart3,
};

const moduleIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  "land-parcels": MapPin,
  "land-acquisition": FileText,
  "land-zoning": Shield,
  "finance-budget": Calculator,
  "finance-accounting": BookOpen,
  "finance-cashflow": Activity,
  "finance-invoices": Receipt,
  "finance-tax": Percent,
  "planning-master": Layout,
  "planning-permits": FileCheck,
  "planning-design": Triangle,
  "planning-bim": Box,
  "construction-tenders": Gavel,
  "construction-contracts": FileSignature,
  "construction-site": Activity,
  "construction-quality": ShieldCheck,
  "construction-procurement": Package,
  "sales-marketing": Megaphone,
  "sales-reservations": ShoppingCart,
  "sales-delivery": Truck,
  "sales-crm": Users,
  "management-leases": Home,
  "management-maintenance": Wrench,
  "management-assets": Building2,
  "documents-ged": FolderOpenIcon,
  "documents-compliance": CheckCircle2,
  "analytics-dashboard": BarChart3,
  "analytics-bi": TrendingUp,
  "admin-organizations": Building,
  "admin-users": UserCog,
  "admin-integrations": Plug,
};

export function Sidebar() {
  const pathname = usePathname();
  const { user, profile, organization, project, permissions, signOut, hasPermission } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState<string[]>(
    MODULE_CATEGORIES.map((c) => c.key)
  );
  const t = useTranslations("sidebar");
  const locale = useLocale();

  const toggleCategory = (categoryKey: string) => {
    setExpandedCategories((prev) =>
      prev.includes(categoryKey)
        ? prev.filter((c) => c !== categoryKey)
        : [...prev, categoryKey]
    );
  };

  // Sans session, le catalogue des modules reste visible pour exploration.
  // Une fois authentifié, l'accès est filtré par les permissions RBAC.
  const canFilterByPermissions = Boolean(user) && permissions.length > 0;
  const filteredModules = MODULES.filter((m) =>
    m.is_enabled &&
    (!canFilterByPermissions || m.required_permissions.every((p) => hasPermission(p)))
  );

  const modulesByCategory = MODULE_CATEGORIES.map((cat) => ({
    ...cat,
    modules: filteredModules.filter((m) => m.category === cat.key),
  })).filter((cat) => cat.modules.length > 0);

  const canManageBilling = !canFilterByPermissions || hasPermission("org:manage_billing");

  return (
    <>
      <button
        className="lg:hidden fixed top-4 left-4 z-50 h-10 w-10 rounded-[8px] border border-warm-parchment bg-walnut-shell text-warm-parchment"
        onClick={() => setMobileOpen(true)}
        aria-label={t("open_menu")}
      >
        <Menu className="h-5 w-5" />
      </button>

      <aside
        className={cn(
          "fixed lg:static inset-y-0 left-0 z-40 flex flex-col transition-all duration-300 bg-warm-parchment border-r border-obsidian/10",
          collapsed ? "w-16" : "w-64",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
        aria-label={t("main_navigation")}
      >
        <div className="flex h-16 items-center justify-between px-4 border-b border-obsidian/10">
          {!collapsed && (
            <Link href={`/${locale}/dashboard`} className="flex min-w-0 items-center" aria-label="REOS ONE — tableau de bord">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/logo-reosone-h96.png"
                alt="REOS ONE — The Complete Real Estate Operating System"
                className="h-11 w-auto max-w-full object-contain"
              />
            </Link>
          )}
          <button
            className={cn(
              "h-8 w-8 rounded-[6px] flex items-center justify-center text-walnut-shell hover:bg-obsidian/10 transition-colors",
              collapsed && "mx-auto"
            )}
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? t("expand_sidebar") : t("collapse_sidebar")}
            aria-expanded={!collapsed}
          >
            {collapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1" role="navigation" aria-label={t("modules")}>
          {!collapsed && (
            <div className="px-3 py-2 text-xs font-medium text-obsidian/50 uppercase tracking-wider">
              {t("general")}
            </div>
          )}
          <NavItem
            href={`/${locale}/dashboard`}
            icon={LayoutDashboard}
            label={t("dashboard")}
            isActive={pathname === `/${locale}/dashboard`}
            collapsed={collapsed}
          />
          <NavItem
            href={`/${locale}/dashboard`}
            icon={Building2}
            label={t("projects")}
            isActive={pathname.startsWith(`/${locale}/dashboard`)}
            collapsed={collapsed}
          />

          {modulesByCategory.map((category) => (
            <CategorySection
              key={category.key}
              category={category}
              expanded={expandedCategories.includes(category.key)}
              onToggle={() => toggleCategory(category.key)}
              pathname={pathname}
              collapsed={collapsed}
              locale={locale}
            />
          ))}

          {!collapsed && (
            <div className="pt-4 mt-4 border-t border-obsidian/10">
              <div className="px-3 py-2 text-xs font-medium text-obsidian/50 uppercase tracking-wider">
                {t("account")}
              </div>
              <NavItem
                href={`/${locale}/dashboard/my-subscription`}
                icon={User}
                label={t("profile")}
                isActive={pathname === `/${locale}/dashboard/my-subscription`}
                collapsed={collapsed}
              />
              <NavItem
                href={`/${locale}/dashboard/admin-organizations`}
                icon={Settings}
                label={t("settings")}
                isActive={pathname.startsWith(`/${locale}/dashboard/admin-organizations`)}
                collapsed={collapsed}
              />
              {canManageBilling && (
                <NavItem
                  href={`/${locale}/dashboard/admin-billing`}
                  icon={Receipt}
                  label="Facturation"
                  isActive={pathname.startsWith(`/${locale}/dashboard/admin-billing`)}
                  collapsed={collapsed}
                />
              )}
              <button
                onClick={() => signOut()}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 text-sm text-obsidian/70 hover:text-obsidian hover:bg-obsidian/5 rounded-[6px] transition-colors",
                  collapsed && "justify-center px-0"
                )}
              >
                <LogOut className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
                {!collapsed && <span>{t("sign_out")}</span>}
              </button>
            </div>
          )}
        </nav>

        {!collapsed && (
          <div className="p-3 border-t border-obsidian/10">
            {user ? (
              <div className="flex items-center gap-3 px-3 py-2">
                <div className="h-8 w-8 rounded-full bg-amber-glow flex items-center justify-center flex-shrink-0">
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt="" className="h-8 w-8 rounded-full" />
                  ) : (
                    <span className="text-walnut-shell font-medium text-sm">
                      {profile?.full_name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || "U"}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-walnut-shell truncate">
                    {profile?.full_name || user?.email}
                  </p>
                  <p className="text-xs text-obsidian/50 truncate">
                    {organization?.name || "Espace de travail"}
                  </p>
                </div>
              </div>
            ) : (
              <Link
                href={`/${locale}/auth/login`}
                className="flex items-center gap-3 rounded-[8px] px-3 py-2 transition-colors hover:bg-obsidian/5"
              >
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-obsidian/10 text-walnut-shell">
                  <User className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-walnut-shell">Invité</p>
                  <p className="truncate text-xs text-obsidian/50">Se connecter / créer un compte</p>
                </div>
              </Link>
            )}
          </div>
        )}
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-walnut-shell/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}
    </>
  );
}

interface NavItemProps {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  isActive: boolean;
  collapsed: boolean;
}

function NavItem({ href, icon: Icon, label, isActive, collapsed }: NavItemProps) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 px-3 py-2 text-sm rounded-[6px] transition-all duration-200",
        isActive
          ? "bg-walnut-shell text-warm-parchment"
          : "text-obsidian/70 hover:text-walnut-shell hover:bg-obsidian/5",
        collapsed && "justify-center px-0"
      )}
      aria-current={isActive ? "page" : undefined}
    >
      <Icon className={cn("h-5 w-5 flex-shrink-0", isActive && "text-amber-glow")} aria-hidden="true" />
      {!collapsed && <span>{label}</span>}
    </Link>
  );
}

interface CategorySectionProps {
  category: (typeof MODULE_CATEGORIES)[0] & { modules: typeof MODULES };
  expanded: boolean;
  onToggle: () => void;
  pathname: string;
  collapsed: boolean;
  locale: string;
}

function CategorySection({ category, expanded, onToggle, pathname, collapsed, locale }: CategorySectionProps) {
  const Icon = categoryIcons[category.key] || FolderOpen;
  const hasActiveChild = category.modules.some(
    (m) => pathname.startsWith(`/${locale}/dashboard/${m.key}`)
  );

  if (collapsed) return null;

  return (
    <div className="group">
      <button
        onClick={onToggle}
        className={cn(
          "w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-[6px] transition-colors",
          "text-obsidian/70 hover:text-walnut-shell hover:bg-obsidian/5"
        )}
        aria-expanded={expanded}
        aria-controls={`${category.key}-modules`}
      >
        <Icon className="h-5 w-5 flex-shrink-0 text-obsidian/50" aria-hidden="true" />
        <span className="flex-1 truncate">{category.label}</span>
        <ChevronDown
          className={cn(
            "h-4 w-4 flex-shrink-0 text-obsidian/50 transition-transform duration-200",
            expanded && "rotate-180"
          )}
          aria-hidden="true"
        />
      </button>
      <div
        id={`${category.key}-modules`}
        className={cn(
          "overflow-hidden transition-all duration-300 ease-in-out",
          expanded ? "max-h-96 opacity-100 mt-1" : "max-h-0 opacity-0"
        )}
        role="group"
        aria-label={`${category.label} modules`}
      >
        <div className="pl-6 space-y-0.5">
          {category.modules.map((module) => {
            const ModuleIcon = moduleIcons[module.key] || FolderOpen;
            const isActive = pathname.startsWith(`/${locale}/dashboard/${module.key}`);
            return (
              <Link
                key={module.key}
                href={`/${locale}/dashboard/${module.key}`}
                className={cn(
                  "flex items-center gap-2 px-2 py-1.5 text-xs rounded-[4px] transition-colors",
                  isActive
                    ? "bg-walnut-shell/10 text-walnut-shell"
                    : "text-obsidian/60 hover:text-walnut-shell hover:bg-obsidian/5"
                )}
                aria-current={isActive ? "page" : undefined}
              >
                <ModuleIcon className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                <span className="truncate">{module.name}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}