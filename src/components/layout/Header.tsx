"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Bell,
  Search,
  Globe,
  ChevronDown,
  Sun,
  Moon,
  User,
  Settings,
  LogOut,
  Building2,
  ChevronLeft,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { locales as supportedLocales, localeNames, localeFlags } from "@/i18n";

const locales = supportedLocales.map((code) => ({
  code,
  name: localeNames[code],
  flag: localeFlags[code],
}));

export function Header() {
  const { user, profile, organization, project, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const languageMenuRef = useRef<HTMLDivElement>(null);
  const t = useTranslations("header");

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
      if (languageMenuRef.current && !languageMenuRef.current.contains(event.target as Node)) {
        setShowLanguageMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("theme");
      if (saved) {
        setIsDark(saved === "dark");
      } else {
        setIsDark(window.matchMedia("(prefers-color-scheme: dark)").matches);
      }
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = !isDark;
    setIsDark(newTheme);
    localStorage.setItem("theme", newTheme ? "dark" : "light");
    document.documentElement.classList.toggle("dark", newTheme);
  };

  const currentLocale =
    locales.find((l) => l.code === (pathname?.match(/^\/([a-z]{2})/) || [])[1]) || locales[0];
  const locale = currentLocale.code;

  return (
    <header
      className="sticky top-0 z-30 h-16 bg-warm-parchment/95 backdrop-blur-sm border-b border-obsidian/10 flex items-center"
      role="banner"
    >
      <div className="flex-1 flex items-center justify-between px-4 lg:px-6">
        <div className="flex items-center gap-4 lg:hidden">
          <button
            className="h-10 w-10 rounded-[8px] border border-obsidian/10 text-walnut-shell hover:bg-obsidian/5 flex items-center justify-center"
            aria-label={t("open_sidebar")}
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <Link href={`/${locale}/dashboard`} className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-[6px] bg-walnut-shell flex items-center justify-center">
              <Building2 className="h-4 w-4 text-amber-glow" />
            </div>
            <span className="font-modernera text-lg font-bold text-walnut-shell hidden sm:block">
              REOS ONE
            </span>
          </Link>
        </div>

        <div className="flex-1 max-w-xl mx-4 hidden md:block">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-obsidian/40" aria-hidden="true" />
            <input
              type="search"
              placeholder={t("search_placeholder")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-10 pr-4 rounded-[8px] border border-obsidian/10 bg-white text-walnut-shell placeholder-obsidian/40 text-sm focus:outline-none focus:ring-2 focus:ring-amber-glow focus:border-transparent transition-all"
              aria-label={t("search")}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative" ref={languageMenuRef}>
            <button
              onClick={() => setShowLanguageMenu(!showLanguageMenu)}
              className="flex items-center gap-2 h-10 px-3 rounded-[8px] border border-obsidian/10 bg-white text-walnut-shell text-sm hover:bg-obsidian/5 transition-colors"
              aria-expanded={showLanguageMenu}
              aria-haspopup="listbox"
              aria-label={t("language")}
            >
              <span className="text-base">{currentLocale.flag}</span>
              <span className="hidden sm:inline">{currentLocale.code.toUpperCase()}</span>
              <ChevronDown className="h-4 w-4 text-obsidian/50" aria-hidden="true" />
            </button>
            {showLanguageMenu && (
              <div
                className="absolute right-0 mt-2 w-40 rounded-[8px] border border-obsidian/10 bg-white shadow-lg py-1 z-50 animate-fade-in"
                role="listbox"
                aria-label={t("select_language")}
              >
                {locales.map((locale) => (
                  <button
                    key={locale.code}
                    onClick={() => {
                      setShowLanguageMenu(false);
                      const path = pathname || "/";
                      const current = supportedLocales.find((code) =>
                        path.startsWith(`/${code}/`) || path === `/${code}`
                      );
                      if (locale.code === current) return;
                      const rest = current
                        ? path.slice(current.length + 1) || "/"
                        : path.startsWith("/")
                          ? path
                          : `/${path}`;
                      // Navigation complète pour recharger les traductions et la direction (arabe).
                      window.location.assign(`/${locale.code}${rest.startsWith("/") ? rest : `/${rest}`}`);
                    }}
                    className={cn(
                      "w-full flex items-center gap-2 px-3 py-2 text-sm text-left transition-colors",
                      locale.code === currentLocale.code
                        ? "bg-amber-glow/10 text-walnut-shell font-medium"
                        : "text-obsidian/70 hover:bg-obsidian/5"
                    )}
                    role="option"
                    aria-selected={locale.code === currentLocale.code}
                  >
                    <span>{locale.flag}</span>
                    <span>{locale.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="relative" ref={notificationsRef}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative h-10 w-10 rounded-[8px] border border-obsidian/10 bg-white text-walnut-shell flex items-center justify-center hover:bg-obsidian/5 transition-colors"
              aria-expanded={showNotifications}
              aria-haspopup="dialog"
              aria-label={t("notifications")}
            >
              <Bell className="h-5 w-5" aria-hidden="true" />
            </button>
            {showNotifications && (
              <div
                className="absolute right-0 mt-2 w-80 rounded-[8px] border border-obsidian/10 bg-white shadow-lg z-50 animate-fade-in"
                role="dialog"
                aria-label={t("notifications")}
              >
                <div className="p-3 border-b border-obsidian/10 flex items-center justify-between">
                  <h3 className="font-medium text-walnut-shell">{t("notifications")}</h3>
                  <button className="text-sm text-obsidian/50 hover:text-walnut-shell">{t("mark_all_read")}</button>
                </div>
                <div className="max-h-96 overflow-y-auto">
                  <div className="p-4 text-center text-obsidian/50 text-sm">
                    {t("no_notifications")}
                  </div>
                </div>
                <div className="p-3 border-t border-obsidian/10">
                  <Link
                    href="/notifications"
                    className="block text-center text-sm text-amber-glow hover:underline"
                  >
                    {t("view_all")}
                  </Link>
                </div>
              </div>
            )}
          </div>

          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 h-10 px-3 rounded-[8px] border border-obsidian/10 bg-white text-walnut-shell hover:bg-obsidian/5 transition-colors"
              aria-expanded={showUserMenu}
              aria-haspopup="menu"
              aria-label={t("user_menu")}
            >
              <div className="h-8 w-8 rounded-full bg-amber-glow flex items-center justify-center flex-shrink-0">
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt="" className="h-8 w-8 rounded-full" />
                ) : (
                  <span className="text-walnut-shell font-medium text-sm">
                    {profile?.full_name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || "I"}
                  </span>
                )}
              </div>
              <span className="hidden md:block text-sm font-medium truncate max-w-[120px]">
                {profile?.full_name || user?.email || "Invité"}
              </span>
              <ChevronDown className="h-4 w-4 text-obsidian/50 hidden md:block" aria-hidden="true" />
            </button>
            {showUserMenu && (
              <div
                className="absolute right-0 mt-2 w-56 rounded-[8px] border border-obsidian/10 bg-white shadow-lg py-1 z-50 animate-fade-in"
                role="menu"
                aria-label={t("user_menu")}
              >
                <div className="px-3 py-2 border-b border-obsidian/10">
                  <p className="text-sm font-medium text-walnut-shell truncate">
                    {profile?.full_name || user?.email || "Invité"}
                  </p>
                  <p className="text-xs text-obsidian/50 truncate">
                    {organization?.name || (user ? "Espace de travail" : "Non connecté")}
                  </p>
                  {project && (
                    <p className="text-xs text-amber-glow truncate mt-1">{project.name}</p>
                  )}
                </div>
                {!user && (
                  <Link
                    href={`/${locale}/auth/login`}
                    className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-walnut-shell hover:bg-obsidian/5"
                    role="menuitem"
                  >
                    <User className="h-4 w-4" aria-hidden="true" />
                    Se connecter / créer un compte
                  </Link>
                )}
                <Link
                  href="/profile"
                  className="flex items-center gap-2 px-3 py-2 text-sm text-obsidian/70 hover:bg-obsidian/5"
                  role="menuitem"
                >
                  <User className="h-4 w-4" aria-hidden="true" />
                  {t("profile")}
                </Link>
                <Link
                  href="/settings"
                  className="flex items-center gap-2 px-3 py-2 text-sm text-obsidian/70 hover:bg-obsidian/5"
                  role="menuitem"
                >
                  <Settings className="h-4 w-4" aria-hidden="true" />
                  {t("settings")}
                </Link>
                <hr className="my-1 border-obsidian/10" />
                <button
                  onClick={() => signOut()}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-obsidian/70 hover:bg-obsidian/5"
                  role="menuitem"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  {t("sign_out")}
                </button>
              </div>
            )}
          </div>

          <button
            onClick={toggleTheme}
            className="h-10 w-10 rounded-[8px] border border-obsidian/10 bg-white text-walnut-shell flex items-center justify-center hover:bg-obsidian/5 transition-colors"
            aria-label={isDark ? t("light_mode") : t("dark_mode")}
          >
            {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        </div>
      </div>
    </header>
  );
}