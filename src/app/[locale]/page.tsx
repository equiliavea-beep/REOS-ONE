"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { CATEGORY_IMAGES, getModuleImage } from "@/config/module-images";
import { useTranslations, useLocale } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  Building2, Users, Shield, TrendingUp, Globe, ArrowRight, CheckCircle2,
  Zap, BarChart3, MapPin, FileText, Calculator, HardHat, ShoppingCart,
  Home, Wrench, FolderOpen, CheckCircle, Target, Layers, DollarSign,
  Layout, BookOpen, Receipt, Percent, FileCheck, Triangle, Box, Gavel,
  FileSignature, Activity, ShieldCheck, Package, Megaphone, Truck,
  UserCog, Plug, Sparkles, ChevronRight, Mail, Phone,
  Lock, Eye, Star, Clock, Plus, Minus, ChevronDown,
  Download, Edit, Copy, RefreshCw, Settings, Bell, Heart,
  PieChart, LineChart, BarChart2, UserPlus, Key, Wifi, Cloud, Server, Database,
  Map, Bookmark, Tag
} from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const MODULE_CATEGORIES = [
  { key: "land", icon: "MapPin", name: "Foncier", modules: [
    { key: "landParcels", dashboardKey: "land-parcels", name: "Parcelles & Foncier", desc: "Parcelles, cadastre, cartographie, évaluation" },
    { key: "landAcquisition", dashboardKey: "land-acquisition", name: "Acquisition Foncière", desc: "Processus d'acquisition, due diligence, négociation" },
    { key: "landZoning", dashboardKey: "land-zoning", name: "Zonage & Réglementation", desc: "PLU, POS, servitudes, contraintes réglementaires" },
  ]},
  { key: "finance", icon: "DollarSign", name: "Finance", modules: [
    { key: "financeBudget", dashboardKey: "finance-budget", name: "Budget & Prévisions", desc: "Budget global, prévisions annuelles, suivi par projet" },
    { key: "financeAccounting", dashboardKey: "finance-accounting", name: "Comptabilité Projet", desc: "Comptabilité analytique, imputations, rapprochements" },
    { key: "financeCashflow", dashboardKey: "finance-cashflow", name: "Trésorerie & Cash-flow", desc: "Flux de trésorerie, prévisions, lignes de crédit" },
    { key: "financeInvoices", dashboardKey: "finance-invoices", name: "Facturation & Paiements", desc: "Factures fournisseurs/clients, échéanciers, règlements" },
    { key: "financeTax", dashboardKey: "finance-tax", name: "Fiscalité & TVA", desc: "Déclarations TVA, fiscalité locale, optimisation" },
  ]},
  { key: "planning", icon: "Layout", name: "Planification", modules: [
    { key: "planningMaster", dashboardKey: "planning-master", name: "Plan Directeur", desc: "Plan masse, programmation, phasage global" },
    { key: "planningPermits", dashboardKey: "planning-permits", name: "Permis & Autorisations", desc: "Permis de construire, déclarations, autorisations" },
    { key: "planningDesign", dashboardKey: "planning-design", name: "Conception & Études", desc: "Études techniques, architecture, ingénierie" },
    { key: "planningBim", dashboardKey: "planning-bim", name: "Modélisation BIM", desc: "Modèles 3D, détection de conflits, coordination" },
  ]},
  { key: "construction", icon: "HardHat", name: "Construction", modules: [
    { key: "constructionTenders", dashboardKey: "construction-tenders", name: "Appels d'Offres", desc: "DCE, consultation, analyse d'offres, attribution" },
    { key: "constructionContracts", dashboardKey: "construction-contracts", name: "Contrats & Marchés", desc: "Gestion des marchés, avenants, réceptions" },
    { key: "constructionSite", dashboardKey: "construction-site", name: "Suivi de Chantier", desc: "Journaux de chantier, OPR, PV, planning d'exécution" },
    { key: "constructionQuality", dashboardKey: "construction-quality", name: "Qualité & Sécurité", desc: "QHSE, contrôles, non-conformités et PPSPS" },
    { key: "constructionProcurement", dashboardKey: "construction-procurement", name: "Achats & Approvisionnements", desc: "Besoins, commandes, réceptions et stocks" },
  ]},
  { key: "sales", icon: "ShoppingCart", name: "Commercialisation", modules: [
    { key: "salesMarketing", dashboardKey: "sales-marketing", name: "Marketing & Promotion", desc: "Campagnes, leads et supports commerciaux" },
    { key: "salesReservations", dashboardKey: "sales-reservations", name: "Réservations & Ventes", desc: "Grilles de vente, réservations et contrats" },
    { key: "salesDelivery", dashboardKey: "sales-delivery", name: "Livraison & SAV", desc: "Pré-livraison, livraison, garanties et SAV" },
    { key: "salesCrm", dashboardKey: "sales-crm", name: "CRM Clients", desc: "Base clients, historique, fidélisation et relances" },
  ]},
  { key: "management", icon: "Building2", name: "Gestion & Patrimoine", modules: [
    { key: "managementLeases", dashboardKey: "management-leases", name: "Baux & Locations", desc: "Baux, loyers, indexation et renouvellements" },
    { key: "managementMaintenance", dashboardKey: "management-maintenance", name: "Maintenance & Interventions", desc: "Tickets, interventions et contrats de maintenance" },
    { key: "managementAssets", dashboardKey: "management-assets", name: "Patrimoine & Actifs", desc: "Inventaire des actifs, valorisation et cessions" },
  ]},
  { key: "documents", icon: "FileText", name: "Documents", modules: [
    { key: "documentsGed", dashboardKey: "documents-ged", name: "GED & Documents", desc: "Stockage, versionning, recherche, partage" },
    { key: "documentsCompliance", dashboardKey: "documents-compliance", name: "Conformité & Audits", desc: "Traçabilité, preuves, certifications, audits" },
  ]},
  { key: "analytics", icon: "BarChart3", name: "Analytics", modules: [
    { key: "analyticsDashboard", dashboardKey: "analytics-dashboard", name: "Tableaux de Bord", desc: "KPIs, indicateurs et reporting exécutif" },
    { key: "analyticsBi", dashboardKey: "analytics-bi", name: "Business Intelligence", desc: "Analyses avancées, data mining, prédictif" },
  ]},
  { key: "admin", icon: "Settings", name: "Administration", modules: [
    { key: "adminOrganizations", dashboardKey: "admin-organizations", name: "Organisations", desc: "Multi-tenant, paramètres, facturation" },
    { key: "adminUsers", dashboardKey: "admin-users", name: "Utilisateurs & Rôles", desc: "Gestion utilisateurs, RBAC/ABAC, invitations" },
    { key: "adminIntegrations", dashboardKey: "admin-integrations", name: "Intégrations & API", desc: "Connecteurs, webhooks, API keys, SSO" },
  ]},
];

const iconMap: Record<string, any> = {
  MapPin, DollarSign, Layout, HardHat, ShoppingCart, Building2,
  BarChart3, FileText, Zap, Globe, Users, Shield, TrendingUp,
  Calculator, Home, Wrench, FolderOpen, CheckCircle, Target,
  Layers, BookOpen, Receipt, Percent, FileCheck, Triangle,
  Box, Gavel, FileSignature, Activity, ShieldCheck, Package,
  Megaphone, Truck, UserCog, Plug, Settings,
};

export default function LandingPage() {
  const t = useTranslations();
  const tLanding = useTranslations("landing");
  const locale = useLocale();
  const heroRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const subHeadlineRef = useRef<HTMLParagraphElement>(null);
  const ctaPrimaryRef = useRef<HTMLButtonElement>(null);
  const ctaSecondaryRef = useRef<HTMLButtonElement>(null);
  const trustItemsRef = useRef<HTMLDivElement[]>([]);
  const statsRef = useRef<HTMLDivElement[]>([]);
  const featureCardsRef = useRef<HTMLDivElement[]>([]);
  const moduleCardsRef = useRef<HTMLDivElement[]>([]);
  const benefitCardsRef = useRef<HTMLDivElement[]>([]);
  const testimonialCardsRef = useRef<HTMLDivElement[]>([]);
  const pricingCardsRef = useRef<HTMLDivElement[]>([]);
  const phoneMockupRef = useRef<HTMLDivElement>(null);
  const floatingOrbsRef = useRef<HTMLDivElement[]>([]);
  const magneticButtonsRef = useRef<HTMLButtonElement[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Master timeline for hero entrance
      const master = gsap.timeline({ defaults: { ease: "power3.out" } });

      // Floating orbs continuous animation
      const orbs = floatingOrbsRef.current;
      orbs.forEach((orb, i) => {
        if (!orb) return;
        gsap.to(orb, {
          x: (i % 2 === 0 ? 60 : -60) * (i % 3 + 1) * 0.3,
          y: (i % 2 === 0 ? -40 : 40) * (i % 3 + 1) * 0.3,
          rotation: 360 * (i % 2 === 0 ? 1 : -1),
          duration: 15 + i * 3,
          ease: "none",
          repeat: -1,
          yoyo: true,
        });
      });

      // Parallax background on scroll
      gsap.to(".hero-parallax", {
        yPercent: 30,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero-section",
          start: "top top",
          end: "bottom top",
          scrub: 1,
        },
      });

      // Hero entrance animation
      master
        .from(".hero-atmosphere", {
          opacity: 0,
          scale: 1.2,
          duration: 2.5,
          ease: "power4.out",
        })
        .from(".hero-badge", {
          opacity: 0,
          y: 30,
          duration: 0.8,
          ease: "power3.out",
        }, "-=1.5")
        .from(".hero-headline .char", {
          opacity: 0,
          y: 50,
          rotationX: -90,
          duration: 0.8,
          stagger: 0.02,
          ease: "power3.out",
        }, "-=1.0")
        .from(".hero-subheadline", {
          opacity: 0,
          y: 30,
          duration: 0.8,
          ease: "power3.out",
        }, "-=0.6")
        .from(".hero-cta-group > *", {
          opacity: 0,
          y: 30,
          duration: 0.6,
          stagger: 0.1,
          ease: "power3.out",
        }, "-=0.4")
        .from(".hero-trust-item", {
          opacity: 0,
          y: 20,
          duration: 0.5,
          stagger: 0.08,
          ease: "power3.out",
        }, "-=0.3")
        .from(".hero-scroll-indicator", {
          opacity: 0,
          y: 20,
          duration: 0.6,
          ease: "power3.out",
        }, "-=0.2");

      // Stats counter animation
      const stats = document.querySelectorAll(".stat-value[data-target]");
      stats.forEach((stat) => {
        const target = parseFloat(stat.getAttribute("data-target") || "0");
        const suffix = stat.getAttribute("data-suffix") || "";
        const prefix = stat.getAttribute("data-prefix") || "";
        const decimals = parseInt(stat.getAttribute("data-decimals") || "0");

        gsap.to({ value: 0 }, {
          value: target,
          duration: 2,
          ease: "power2.out",
          scrollTrigger: {
            trigger: stat,
            start: "top 80%",
          },
          onUpdate: function () {
            const val = this.targets()[0].value;
            stat.textContent = prefix + val.toFixed(decimals) + suffix;
          },
        });
      });

      // Feature cards scroll reveal
      gsap.utils.toArray<HTMLElement>(".feature-card").forEach((card, i) => {
        gsap.from(card, {
          opacity: 0,
          y: 60,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 85%",
          },
          delay: i * 0.05,
        });
      });

      // Module category cards
      gsap.utils.toArray<HTMLElement>(".module-category").forEach((cat, i) => {
        gsap.from(cat, {
          opacity: 0,
          y: 50,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: {
            trigger: cat,
            start: "top 85%",
          },
          delay: i * 0.1,
        });

        gsap.utils.toArray<HTMLElement>(cat.querySelectorAll(".module-card")).forEach((card, j) => {
          gsap.from(card, {
            opacity: 0,
            y: 30,
            duration: 0.5,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "top 90%",
            },
            delay: j * 0.03,
          });
        });
      });

      // Benefit cards
      gsap.utils.toArray<HTMLElement>(".benefit-card").forEach((card, i) => {
        gsap.from(card, {
          opacity: 0,
          y: 50,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 85%",
          },
          delay: i * 0.08,
        });
      });

      // Phone mockup animation
      const phoneMockup = phoneMockupRef.current;
      if (phoneMockup) {
        gsap.from(phoneMockup, {
          opacity: 0,
          y: 60,
          rotationY: 15,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: phoneMockup,
            start: "top 80%",
          },
        });

        // Floating animation
        gsap.to(phoneMockup, {
          y: -20,
          duration: 4,
          ease: "power2.inOut",
          repeat: -1,
          yoyo: true,
        });
      }

      // Testimonial cards
      gsap.utils.toArray<HTMLElement>(".testimonial-card").forEach((card, i) => {
        gsap.from(card, {
          opacity: 0,
          y: 50,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 85%",
          },
          delay: i * 0.1,
        });
      });

      // Pricing cards
      gsap.utils.toArray<HTMLElement>(".pricing-card").forEach((card, i) => {
        gsap.from(card, {
          opacity: 0,
          y: 60,
          scale: 0.95,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 85%",
          },
          delay: i * 0.1,
        });
      });

      // CTA section
      gsap.from(".cta-section .section-title", {
        opacity: 0,
        y: 40,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".cta-section",
          start: "top 80%",
        },
      });

      gsap.from(".cta-section .section-description", {
        opacity: 0,
        y: 30,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".cta-section",
          start: "top 80%",
        },
        delay: 0.1,
      });

      gsap.from(".cta-section .cta-buttons > *", {
        opacity: 0,
        y: 30,
        duration: 0.6,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".cta-section",
          start: "top 80%",
        },
        delay: 0.2,
      });

      // Magnetic button effect
      magneticButtonsRef.current.forEach((btn) => {
        if (!btn) return;
        btn.addEventListener("mousemove", (e) => {
          const rect = btn.getBoundingClientRect();
          const x = e.clientX - rect.left - rect.width / 2;
          const y = e.clientY - rect.top - rect.height / 2;
          gsap.to(btn, {
            x: x * 0.3,
            y: y * 0.3,
            duration: 0.3,
            ease: "power2.out",
          });
        });
        btn.addEventListener("mouseleave", () => {
          gsap.to(btn, {
            x: 0,
            y: 0,
            duration: 0.5,
            ease: "elastic.out(1, 0.5)",
          });
        });
      });

      // Scroll indicator bounce
      gsap.to(".scroll-indicator", {
        y: 10,
        duration: 1,
        ease: "power2.inOut",
        repeat: -1,
        yoyo: true,
      });

    }, heroRef);

    return () => ctx.revert();
  }, []);

  // Split headline into characters for animation
  const splitHeadline = (text: string) => {
    return text.split("").map((char, i) => (
      <span key={i} className="char inline-block">{char === " " ? "\u00A0" : char}</span>
    ));
  };

  const headlineText = tLanding("hero.title_line1") + " " + tLanding("hero.title_line2");

  return (
    <div className="min-h-screen bg-surface-950" ref={heroRef}>
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-surface-950/80 backdrop-blur-xl border-b border-surface-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href={`/${locale}`} className="flex items-center gap-2" aria-label="REOS ONE Home">
              <div className="h-8 w-8 rounded-[6px] bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center">
                <Building2 className="h-5 w-5 text-white" aria-hidden="true" />
              </div>
              <span className="font-heading text-xl font-bold text-white">REOS ONE</span>
            </Link>
            <div className="hidden md:flex items-center gap-8">
              <Link href={`/${locale}#features`} className="text-sm text-surface-400 hover:text-white transition-colors duration-200">{t("nav.features")}</Link>
              <Link href={`/${locale}#modules`} className="text-sm text-surface-400 hover:text-white transition-colors duration-200">{t("nav.modules")}</Link>
              <Link href={`/${locale}#benefits`} className="text-sm text-surface-400 hover:text-white transition-colors duration-200">{t("nav.benefits")}</Link>
              <Link href={`/${locale}#pricing`} className="text-sm text-surface-400 hover:text-white transition-colors duration-200">{t("nav.pricing")}</Link>
              <Link href={`/${locale}/about`} className="text-sm text-surface-400 hover:text-white transition-colors duration-200">{t("nav.about")}</Link>
              <Link href={`/${locale}/services`} className="text-sm text-surface-400 hover:text-white transition-colors duration-200">{t("nav.services")}</Link>
              <Link href={`/${locale}/contact`} className="text-sm text-surface-400 hover:text-white transition-colors duration-200">{t("nav.contact")}</Link>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-800/50 border border-surface-700/50">
                <Globe className="h-4 w-4 text-surface-400" aria-hidden="true" />
                <select
                  value={locale}
                  onChange={(e) => window.location.href = `/${e.target.value}`}
                  className="bg-transparent text-white text-sm font-medium appearance-none cursor-pointer"
                  aria-label="Select language"
                >
                  <option value="fr">FR</option>
                  <option value="en">EN</option>
                </select>
              </div>
              <Button variant="ghost" size="sm" asChild className="text-surface-300 hover:text-white">
                <Link href={`/${locale}/auth/login`}>{t("nav.login")}</Link>
              </Button>
              <Button size="sm" asChild className="group">
                <Link href={`/${locale}/auth/register`}>
                  {t("nav.trial")}
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero-section relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
        {/* Animated Background Orbs */}
        <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              ref={(el) => { if (el) floatingOrbsRef.current[i] = el; }}
              className="absolute rounded-full opacity-10 blur-3xl transition-opacity duration-1000"
              style={{
                width: `${120 + i * 40}px`,
                height: `${120 + i * 40}px`,
                top: `${10 + i * 15}%`,
                left: `${5 + i * 12}%`,
                background: i % 2 === 0
                  ? "radial-gradient(circle, var(--brand-500) 0%, transparent 70%)"
                  : "radial-gradient(circle, var(--brand-600) 0%, transparent 70%)",
              }}
            />
          ))}
        </div>

        {/* Grid Pattern Overlay */}
        <div className="absolute inset-0 hero-parallax bg-[url('/grid.svg')] opacity-3" aria-hidden="true" />

        {/* Atmosphere Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full hero-atmosphere bg-gradient-to-br from-brand-500/10 via-transparent to-brand-600/10 blur-3xl" aria-hidden="true" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 py-20 lg:py-32">
          <div className="text-center max-w-5xl mx-auto">
            {/* Badge */}
            <div className="hero-badge inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-800/50 border border-surface-700/50 backdrop-blur-sm text-sm font-medium text-brand-400 mb-8">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>{tLanding("hero.badge")}</span>
            </div>

            {/* Headline */}
            <h1 className="hero-headline font-heading text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-bold text-white leading-[1.05] mb-8 tracking-tight">
              {splitHeadline(headlineText)}
            </h1>

            {/* Subheadline */}
            <p className="hero-subheadline text-lg sm:text-xl lg:text-2xl text-surface-300 mb-12 max-w-3xl mx-auto leading-relaxed font-light">
              {tLanding("hero.description")}
            </p>

            {/* CTA Buttons */}
            <div className="hero-cta-group flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
              <Button
                ref={(el) => { if (el) magneticButtonsRef.current[0] = el; }}
                size="xl"
                className="group w-full sm:w-auto px-10 py-4 rounded-[10px] text-lg font-medium bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-400 hover:to-brand-500 text-white shadow-lg shadow-brand-500/25 transition-all duration-300"
                asChild
              >
                <Link href={`/${locale}/auth/register`}>
                  {tLanding("hero.cta_primary")}
                  <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              </Button>
              <Button
                ref={(el) => { if (el) magneticButtonsRef.current[1] = el; }}
                variant="outline"
                size="xl"
                className="group w-full sm:w-auto px-10 py-4 rounded-[10px] text-lg font-medium border-surface-600 text-surface-300 hover:border-brand-500 hover:text-white hover:bg-brand-500/10 transition-all duration-300"
                asChild
              >
                <Link href={`/${locale}/contact`}>
                  {tLanding("hero.cta_secondary")}
                </Link>
              </Button>
            </div>

            {/* Trust Indicators */}
            <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-8 text-sm text-surface-500">
              {[
                { icon: CheckCircle2, text: tLanding("hero.trust_1") },
                { icon: Shield, text: tLanding("hero.trust_2") },
                { icon: Globe, text: tLanding("hero.trust_3") },
                { icon: Zap, text: tLanding("hero.trust_4") },
              ].map((item, i) => (
                <div
                  key={i}
                  ref={(el) => { if (el) trustItemsRef.current[i] = el; }}
                  className="hero-trust-item flex items-center gap-2 group"
                >
                  <item.icon className="h-5 w-5 text-brand-500 group-hover:text-brand-400 transition-colors" aria-hidden="true" />
                  <span>{item.text}</span>
                </div>
              ))}
            </div>

            {/* Scroll Indicator */}
            <div className="hero-scroll-indicator absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-surface-500 animate-bounce-sm" aria-hidden="true">
              <span className="text-xs uppercase tracking-widest font-medium">{tLanding("hero.scroll_down")}</span>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="relative py-16 lg:py-24 border-y border-surface-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
            {[
              { value: 500, suffix: "+", label: tLanding("stats.projects") },
              { value: 50, suffix: "M€", label: tLanding("stats.volume") },
              { value: 15, suffix: "+", label: tLanding("stats.modules") },
              { value: 99.9, suffix: "%", label: tLanding("stats.uptime") },
            ].map((stat, i) => (
              <div
                key={i}
                ref={(el) => { if (el) statsRef.current[i] = el; }}
                className="text-center"
              >
                <div className="stat-value font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-2"
                  data-target={stat.value}
                  data-suffix={stat.suffix}
                  data-decimals={stat.value % 1 !== 0 ? 1 : 0}
                >
                  0{stat.suffix}
                </div>
                <div className="text-surface-400 text-sm font-medium uppercase tracking-wider">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="relative py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <span className="inline-block px-3 py-1 rounded-full bg-brand-500/10 text-brand-400 text-sm font-medium mb-6">
              {tLanding("features.badge")}
            </span>
            <h2 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              {tLanding("features.section_title_line1")}
              <br />
              <span className="text-brand-400">{tLanding("features.section_title_line2")}</span>
            </h2>
            <p className="text-lg sm:text-xl text-surface-400 leading-relaxed">
              {tLanding("features.section_description")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: MapPin, title: tLanding("features.land.title"), desc: tLanding("features.land.desc"), category: "land" },
              { icon: Calculator, title: tLanding("features.finance.title"), desc: tLanding("features.finance.desc"), category: "finance" },
              { icon: Layers, title: tLanding("features.planning.title"), desc: tLanding("features.planning.desc"), category: "planning" },
              { icon: HardHat, title: tLanding("features.construction.title"), desc: tLanding("features.construction.desc"), category: "construction" },
              { icon: ShoppingCart, title: tLanding("features.sales.title"), desc: tLanding("features.sales.desc"), category: "sales" },
              { icon: Home, title: tLanding("features.management.title"), desc: tLanding("features.management.desc"), category: "management" },
              { icon: FolderOpen, title: tLanding("features.documents.title"), desc: tLanding("features.documents.desc"), category: "documents" },
              { icon: BarChart3, title: tLanding("features.analytics.title"), desc: tLanding("features.analytics.desc"), category: "analytics" },
              { icon: Zap, title: tLanding("features.ai.title"), desc: tLanding("features.ai.desc"), category: "ai" },
            ].map((feature, i) => (
              <div
                key={i}
                ref={(el) => { if (el) featureCardsRef.current[i] = el; }}
                className="feature-card group relative overflow-hidden rounded-[16px] bg-surface-900/50 border border-surface-800/50 hover:border-brand-500/30 hover:bg-surface-900 transition-all duration-500"
              >
                <div className="relative h-36 overflow-hidden">
                  <Image
                    src={CATEGORY_IMAGES[feature.category] || CATEGORY_IMAGES.analytics}
                    alt={feature.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 380px"
                    className="object-cover opacity-70 transition-all duration-500 group-hover:scale-105 group-hover:opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-surface-900 via-slate-950/30 to-transparent" aria-hidden="true" />
                </div>
                <div className="p-6 lg:p-8">
                <div className="absolute inset-0 bg-gradient-to-br from-brand-500/5 via-transparent to-brand-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-[16px]" aria-hidden="true" />
                <div className="relative h-12 w-12 rounded-[10px] bg-brand-500/10 text-brand-400 flex items-center justify-center mb-6 group-hover:bg-brand-500 group-hover:text-white transition-all duration-300">
                  <feature.icon className="h-7 w-7" aria-hidden="true" />
                </div>
                <h3 className="relative font-heading text-xl font-semibold text-white mb-3">{feature.title}</h3>
                <p className="relative text-surface-400 leading-relaxed">{feature.desc}</p>
                <div className="relative mt-6 pt-6 border-t border-surface-800/50">
                  <span className="text-xs font-medium text-brand-400 uppercase tracking-wider flex items-center gap-1">
                    {feature.category}
                    <ChevronRight className="h-3 w-3 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About / Value Proposition Section */}
      <section id="about" className="relative py-20 lg:py-32 bg-surface-900/30">
        <div className="absolute inset-0 bg-gradient-to-r from-brand-500/5 via-transparent to-brand-600/5" aria-hidden="true" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-brand-500/10 text-brand-400 text-sm font-medium mb-6">
                {tLanding("about.badge")}
              </span>
              <h2 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
                {tLanding("about.section_title_line1")}
                <br />
                <span className="text-brand-400">{tLanding("about.section_title_line2")}</span>
              </h2>
              <p className="text-lg text-surface-300 mb-8 leading-relaxed max-w-xl">
                {tLanding("about.description")}
              </p>
              <div className="space-y-4 mb-10">
                {[
                  { icon: CheckCircle2, text: tLanding("about.benefit_1") },
                  { icon: CheckCircle2, text: tLanding("about.benefit_2") },
                  { icon: CheckCircle2, text: tLanding("about.benefit_3") },
                  { icon: CheckCircle2, text: tLanding("about.benefit_4") },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3 group">
                    <div className="h-6 w-6 rounded-full bg-brand-500/10 text-brand-400 flex items-center justify-center flex-shrink-0 mt-0.5 group-hover:bg-brand-500 group-hover:text-white transition-all duration-300">
                      <item.icon className="h-3.5 w-3.5" aria-hidden="true" />
                    </div>
                    <span className="text-surface-300">{item.text}</span>
                  </div>
                ))}
              </div>
              <Button size="lg" className="group" asChild>
                <Link href={`/${locale}/about`}>
                  {tLanding("about.cta")}
                  <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              </Button>
            </div>

            {/* Phone Mockup */}
            <div
              ref={phoneMockupRef}
              className="relative max-w-md mx-auto"
            >
              <div className="relative aspect-[9/19.5] rounded-[40px] bg-surface-950 border border-surface-800 shadow-[0_0_0_1px_rgba(255,255,255,0.02),0_25px_50px_-12px_rgba(0,0,0,0.5)] overflow-hidden">
                {/* Dynamic Island */}
                <div className="absolute top-4 left-1/2 -translate-x-1/2 w-[30%] h-5 rounded-full bg-surface-900 z-10" aria-hidden="true" />
                
                {/* Screen Content */}
                <div className="absolute inset-4 overflow-hidden">
                  <div className="h-full w-full bg-gradient-to-b from-surface-900 to-surface-950 p-4">
                    {/* Status Bar */}
                    <div className="flex items-center justify-between text-xs text-white mb-4">
                      <span className="font-medium">REOS ONE</span>
                      <div className="flex items-center gap-1">
                        <Wifi className="h-4 w-4" aria-hidden="true" />
                        <Battery className="h-4 w-4" aria-hidden="true" />
                      </div>
                    </div>

                    {/* Dashboard Preview */}
                    <div className="space-y-3">
                      {/* Header */}
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs text-surface-500 uppercase tracking-wider">{tLanding("about.dashboard.projects")}</p>
                          <p className="font-heading text-2xl font-bold text-white">12</p>
                        </div>
                        <div className="h-10 w-10 rounded-[10px] bg-brand-500/10 flex items-center justify-center">
                          <Plus className="h-5 w-5 text-brand-400" aria-hidden="true" />
                        </div>
                      </div>

                      {/* Project Cards */}
                      <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                        {[
                          { name: "Résidence Les Jardins", progress: 65, budget: "2.4M€", status: "En cours" },
                          { name: "Bureaux Horizon Tower", progress: 30, budget: "8.7M€", status: "Planning" },
                          { name: "Lotissement Vert Val", progress: 90, budget: "1.2M€", status: "Finalisation" },
                          { name: "Centre Commercial Atlas", progress: 15, budget: "15.3M€", status: "Permis" },
                        ].map((project, i) => (
                          <div key={i} className="p-3 rounded-[10px] bg-surface-800/50 border border-surface-700/50">
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <p className="text-sm font-medium text-white flex-1">{project.name}</p>
                              <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-brand-500/10 text-brand-400">
                                {project.status}
                              </span>
                            </div>
                            <div className="h-1.5 bg-surface-700 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-brand-500 to-brand-400 rounded-full"
                                style={{ width: `${project.progress}%` }}
                              />
                            </div>
                            <div className="flex items-center justify-between mt-2">
                              <span className="text-xs text-surface-500">{project.progress}% {tLanding("about.dashboard.complete")}</span>
                              <span className="text-xs font-medium text-brand-400">{project.budget}</span>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Quick Stats */}
                      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-surface-800/50">
                        <div className="text-center p-2 rounded-[8px] bg-surface-800/50">
                          <p className="font-heading text-xl font-bold text-white">24</p>
                          <p className="text-xs text-surface-500">{tLanding("about.dashboard.active")}</p>
                        </div>
                        <div className="text-center p-2 rounded-[8px] bg-surface-800/50">
                          <p className="font-heading text-xl font-bold text-brand-400">18.7M€</p>
                          <p className="text-xs text-surface-500">{tLanding("about.dashboard.budget")}</p>
                        </div>
                        <div className="text-center p-2 rounded-[8px] bg-surface-800/50">
                          <p className="font-heading text-xl font-bold text-white">8</p>
                          <p className="text-xs text-surface-500">{tLanding("about.dashboard.teams")}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Home Indicator */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[30%] h-1 rounded-full bg-surface-800" aria-hidden="true" />
              </div>

              {/* Floating Elements */}
              <div className="absolute -top-4 -right-4 w-16 h-16 rounded-[16px] bg-brand-500/10 border border-brand-500/20 flex items-center justify-center animate-pulse-slow" aria-hidden="true">
                <TrendingUp className="h-8 w-8 text-brand-400" />
              </div>
              <div className="absolute bottom-4 -left-4 w-12 h-12 rounded-[12px] bg-surface-800/50 border border-surface-700/50 flex items-center justify-center" aria-hidden="true">
                <Shield className="h-6 w-6 text-brand-400" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Modules Deep Dive */}
      <section id="modules" className="relative py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="inline-block px-3 py-1 rounded-full bg-brand-500/10 text-brand-400 text-sm font-medium mb-6">
              {tLanding("modules.badge")}
            </span>
            <h2 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              {tLanding("modules.section_title_line1")}
              <br />
              <span className="text-brand-400">{tLanding("modules.section_title_line2")}</span>
            </h2>
            <p className="text-lg text-surface-400 leading-relaxed">
              {tLanding("modules.section_description")}
            </p>
          </div>

          <div className="space-y-16">
            {MODULE_CATEGORIES.map((category, catIndex) => (
              <div
                key={category.key}
                className="module-category"
              >
                <div className="flex items-center gap-4 mb-8">
                  <div className="h-12 w-12 rounded-[12px] bg-brand-500/10 text-brand-400 flex items-center justify-center flex-shrink-0">
                    {React.createElement(iconMap[category.icon] || MapPin, { className: "h-6 w-6", "aria-hidden": "true" })}
                  </div>
                  <div>
                    <h3 className="font-heading text-2xl sm:text-3xl font-bold text-white">
                      {category.name}
                    </h3>
                    <p className="text-surface-400 mt-1">{category.modules.length} {tLanding("modules.modules_count")}</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {category.modules.map((mod) => (
                    <Link
                      key={mod.key}
                      href={`/${locale}/dashboard/${mod.dashboardKey}`}
                      className="module-card group flex flex-col overflow-hidden rounded-[12px] bg-surface-900/50 border border-surface-800/50 hover:border-brand-500/30 hover:bg-surface-900 transition-all duration-300"
                    >
                      <div className="relative h-32 overflow-hidden bg-surface-900">
                        <Image
                          src={getModuleImage(mod.dashboardKey)}
                          alt={mod.name}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 380px"
                          className="object-cover opacity-70 transition-all duration-500 group-hover:scale-105 group-hover:opacity-90"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" aria-hidden="true" />
                        <span className="absolute bottom-3 left-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500/90 text-white shadow">
                          {React.createElement(iconMap[category.icon] || MapPin, { className: "h-4 w-4", "aria-hidden": "true" })}
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <h4 className="font-medium text-white mb-2 flex items-center justify-between gap-2 group-hover:text-brand-400 transition-colors">
                          {mod.name}
                          <ChevronRight className="h-4 w-4 flex-shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                        </h4>
                        <p className="text-sm text-surface-500 leading-relaxed flex-1">
                          {mod.desc}
                        </p>
                        <span className="mt-3 text-xs font-medium uppercase tracking-wider text-brand-400">
                          {tLanding("modules.open_module")}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="relative py-20 lg:py-32 bg-surface-900/30">
        <div className="absolute inset-0 bg-gradient-to-r from-brand-500/5 via-transparent to-brand-600/5" aria-hidden="true" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="inline-block px-3 py-1 rounded-full bg-brand-500/10 text-brand-400 text-sm font-medium mb-6">
              {tLanding("benefits.badge")}
            </span>
            <h2 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              {tLanding("benefits.section_title_line1")}
              <br />
              <span className="text-brand-400">{tLanding("benefits.section_title_line2")}</span>
            </h2>
            <p className="text-lg text-surface-400 leading-relaxed">
              {tLanding("benefits.section_description")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Users, title: tLanding("benefits.multi_tenant"), desc: tLanding("benefits.multi_tenant_desc") },
              { icon: Globe, title: tLanding("benefits.i18n"), desc: tLanding("benefits.i18n_desc") },
              { icon: Zap, title: tLanding("benefits.api_first"), desc: tLanding("benefits.api_first_desc") },
              { icon: Shield, title: tLanding("benefits.security"), desc: tLanding("benefits.security_desc") },
              { icon: Users, title: tLanding("benefits.collaboration"), desc: tLanding("benefits.collaboration_desc") },
              { icon: TrendingUp, title: tLanding("benefits.scalable"), desc: tLanding("benefits.scalable_desc") },
            ].map((benefit, i) => (
              <div
                key={i}
                ref={(el) => { if (el) benefitCardsRef.current[i] = el; }}
                className="benefit-card group p-6 lg:p-8 rounded-[16px] bg-surface-900/50 border border-surface-800/50 hover:border-brand-500/30 hover:bg-surface-900 transition-all duration-500"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-brand-500/5 via-transparent to-brand-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-[16px]" aria-hidden="true" />
                <div className="relative h-12 w-12 rounded-[10px] bg-brand-500/10 text-brand-400 flex items-center justify-center mb-6 group-hover:bg-brand-500 group-hover:text-white transition-all duration-300">
                  <benefit.icon className="h-7 w-7" aria-hidden="true" />
                </div>
                <h3 className="relative font-heading text-xl font-semibold text-white mb-3">{benefit.title}</h3>
                <p className="relative text-surface-400 leading-relaxed">{benefit.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="relative py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="inline-block px-3 py-1 rounded-full bg-brand-500/10 text-brand-400 text-sm font-medium mb-6">
              {tLanding("testimonials.badge")}
            </span>
            <h2 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              {tLanding("testimonials.section_title_line1")}
              <br />
              <span className="text-brand-400">{tLanding("testimonials.section_title_line2")}</span>
            </h2>
            <p className="text-lg text-surface-400 leading-relaxed">
              {tLanding("testimonials.section_description")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { quote: tLanding("testimonials.1.quote"), author: tLanding("testimonials.1.author"), role: tLanding("testimonials.1.role"), company: tLanding("testimonials.1.company"), avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face" },
              { quote: tLanding("testimonials.2.quote"), author: tLanding("testimonials.2.author"), role: tLanding("testimonials.2.role"), company: tLanding("testimonials.2.company"), avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face" },
              { quote: tLanding("testimonials.3.quote"), author: tLanding("testimonials.3.author"), role: tLanding("testimonials.3.role"), company: tLanding("testimonials.3.company"), avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face" },
            ].map((testimonial, i) => (
              <div
                key={i}
                ref={(el) => { if (el) testimonialCardsRef.current[i] = el; }}
                className="testimonial-card p-6 lg:p-8 rounded-[16px] bg-surface-900/50 border border-surface-800/50 hover:border-brand-500/30 transition-all duration-300"
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} className="h-5 w-5 fill-brand-400 text-brand-400" aria-hidden="true" />
                  ))}
                </div>
                <p className="text-surface-300 mb-6 leading-relaxed italic">"{testimonial.quote}"</p>
                <div className="flex items-center gap-4">
                  <img
                    src={testimonial.avatar}
                    alt=""
                    className="h-12 w-12 rounded-full bg-surface-800"
                    loading="lazy"
                  />
                  <div>
                    <p className="font-medium text-white">{testimonial.author}</p>
                    <p className="text-sm text-surface-500">{testimonial.role}, {testimonial.company}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Teaser */}
      <section id="pricing" className="relative py-20 lg:py-32 bg-surface-900/30">
        <div className="absolute inset-0 bg-gradient-to-r from-brand-500/5 via-transparent to-brand-600/5" aria-hidden="true" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="inline-block px-3 py-1 rounded-full bg-brand-500/10 text-brand-400 text-sm font-medium mb-6">
              {tLanding("pricing.badge")}
            </span>
            <h2 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              {tLanding("pricing.section_title_line1")}
              <br />
              <span className="text-brand-400">{tLanding("pricing.section_title_line2")}</span>
            </h2>
            <p className="text-lg text-surface-400 leading-relaxed">
              {tLanding("pricing.section_description")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              { name: tLanding("pricing.trial.name"), price: "0€", period: tLanding("pricing.trial.period"), description: tLanding("pricing.trial.description"), features: tLanding.raw("pricing.trial.features"), cta: tLanding("pricing.trial.cta"), popular: false, promo: null },
              { name: tLanding("pricing.individual.name"), price: "19€", period: tLanding("pricing.individual.period"), description: tLanding("pricing.individual.description"), features: tLanding.raw("pricing.individual.features"), cta: tLanding("pricing.individual.cta"), popular: false, promo: null },
              { name: tLanding("pricing.professional.name"), price: "59€", period: tLanding("pricing.professional.period"), description: tLanding("pricing.professional.description"), features: tLanding.raw("pricing.professional.features"), cta: tLanding("pricing.professional.cta"), popular: true, promo: null },
              { name: tLanding("pricing.business.name"), price: "179€", period: tLanding("pricing.business.period"), description: tLanding("pricing.business.description"), features: tLanding.raw("pricing.business.features"), cta: tLanding("pricing.business.cta"), popular: false, promo: null },
              { name: tLanding("pricing.businessPlus.name"), price: "249,50€", period: tLanding("pricing.businessPlus.period"), description: tLanding("pricing.businessPlus.description"), features: tLanding.raw("pricing.businessPlus.features"), cta: tLanding("pricing.businessPlus.cta"), popular: false, promo: tLanding("pricing.businessPlus.promo") },
              { name: tLanding("pricing.enterprise.name"), price: tLanding("pricing.enterprise.price"), period: "", description: tLanding("pricing.enterprise.description"), features: tLanding.raw("pricing.enterprise.features"), cta: tLanding("pricing.enterprise.cta"), popular: false, promo: null },
            ].map((plan, i) => (
              <div
                key={i}
                ref={(el) => { if (el) pricingCardsRef.current[i] = el; }}
                className={`pricing-card relative p-6 lg:p-8 rounded-[16px] border transition-all duration-300 ${
                  plan.popular
                    ? "border-brand-500 bg-brand-500/5 shadow-[0_0_0_1px_rgba(56,189,248,0.2),0_25px_50px_-12px_rgba(56,189,248,0.15)]"
                    : "border-surface-800/50 bg-surface-900/50 hover:border-brand-500/30 hover:bg-surface-900"
                }`}
              >
                {plan.promo && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-brand-500 text-white text-sm font-medium rounded-full animate-pulse">
                    {plan.promo}
                  </div>
                )}
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-brand-500 text-white text-sm font-medium rounded-full">
                    {tLanding("pricing.popular")}
                  </div>
                )}
                <div className="mb-6">
                  <h3 className="font-heading text-xl font-bold text-white mb-2">{plan.name}</h3>
                  <p className="text-sm text-surface-500">{plan.description}</p>
                </div>
                <div className="mb-6">
                  <span className="font-heading text-4xl sm:text-5xl font-bold text-white">{plan.price}</span>
                  <span className="text-surface-500 ml-1">{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {(plan.features as unknown as string[]).map((feature: string, j: number) => (
                    <li key={j} className="flex items-start gap-3 text-sm text-surface-400">
                      <CheckCircle2 className="h-5 w-5 text-brand-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  className="w-full"
                  variant={plan.popular ? "default" : "outline"}
                  size="lg"
                  asChild
                >
                  <Link href={`/${locale}/auth/register`}>{plan.cta}</Link>
                </Button>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Button variant="ghost" size="lg" asChild>
              <Link href={`/${locale}/pricing`}>
                {tLanding("pricing.view_all")}
                <ArrowRight className="ml-2 h-5 w-5" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="cta-section relative py-20 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-500/10 via-transparent to-brand-600/10" aria-hidden="true" />
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-3" aria-hidden="true" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="section-title font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              {tLanding("cta.section_title_line1")}
              <br />
              <span className="text-brand-400">{tLanding("cta.section_title_line2")}</span>
            </h2>
            <p className="section-description text-lg sm:text-xl text-surface-300 mb-10 max-w-2xl mx-auto leading-relaxed">
              {tLanding("cta.section_description")}
            </p>
            <div className="cta-buttons flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="xl" className="group w-full sm:w-auto px-10 py-4 rounded-[10px] text-lg font-medium bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-400 hover:to-brand-500 text-white shadow-lg shadow-brand-500/25 transition-all duration-300" asChild>
                <Link href={`/${locale}/auth/register`}>
                  {tLanding("cta.primary")}
                  <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              </Button>
              <Button variant="outline" size="xl" className="group w-full sm:w-auto px-10 py-4 rounded-[10px] text-lg font-medium border-surface-600 text-surface-300 hover:border-brand-500 hover:text-white hover:bg-brand-500/10 transition-all duration-300" asChild>
                <Link href={`/${locale}/contact`}>
                  {tLanding("cta.secondary")}
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative border-t border-surface-800/50 bg-surface-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 lg:gap-12 mb-16">
            <div className="lg:col-span-2">
              <Link href={`/${locale}`} className="flex items-center gap-2 mb-6" aria-label="REOS ONE Home">
                <div className="h-10 w-10 rounded-[6px] bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center">
                  <Building2 className="h-6 w-6 text-white" aria-hidden="true" />
                </div>
                <span className="font-heading text-xl font-bold text-white">REOS ONE</span>
              </Link>
              <p className="text-surface-400 max-w-xs leading-relaxed mb-8">
                {tLanding("footer.description")}
              </p>
              <div className="flex items-center gap-4">
                <a href="#" className="h-10 w-10 rounded-[8px] bg-surface-800/50 border border-surface-700/50 flex items-center justify-center text-surface-400 hover:border-brand-500 hover:text-white transition-all duration-300" aria-label="Twitter">
                  <span className="h-5 w-5" aria-hidden="true" />
                </a>
                <a href="#" className="h-10 w-10 rounded-[8px] bg-surface-800/50 border border-surface-700/50 flex items-center justify-center text-surface-400 hover:border-brand-500 hover:text-white transition-all duration-300" aria-label="LinkedIn">
                  <span className="h-5 w-5" aria-hidden="true" />
                </a>
                <a href="#" className="h-10 w-10 rounded-[8px] bg-surface-800/50 border border-surface-700/50 flex items-center justify-center text-surface-400 hover:border-brand-500 hover:text-white transition-all duration-300" aria-label="GitHub">
                  <span className="h-5 w-5" aria-hidden="true" />
                </a>
                <a href="#" className="h-10 w-10 rounded-[8px] bg-surface-800/50 border border-surface-700/50 flex items-center justify-center text-surface-400 hover:border-brand-500 hover:text-white transition-all duration-300" aria-label="Email">
                  <Mail className="h-5 w-5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-white mb-4">{tLanding("footer.product")}</h4>
              <ul className="space-y-3">
                <li><Link href={`/${locale}#features`} className="text-surface-400 hover:text-brand-400 transition-colors">{t("nav.features")}</Link></li>
                <li><Link href={`/${locale}#modules`} className="text-surface-400 hover:text-brand-400 transition-colors">{t("nav.modules")}</Link></li>
                <li><Link href={`/${locale}#benefits`} className="text-surface-400 hover:text-brand-400 transition-colors">{t("nav.benefits")}</Link></li>
                <li><Link href={`/${locale}#pricing`} className="text-surface-400 hover:text-brand-400 transition-colors">{t("nav.pricing")}</Link></li>
                <li><Link href={`/${locale}/changelog`} className="text-surface-400 hover:text-brand-400 transition-colors">{tLanding("footer.changelog")}</Link></li>
                <li><Link href={`/${locale}/roadmap`} className="text-surface-400 hover:text-brand-400 transition-colors">{tLanding("footer.roadmap")}</Link></li>
                <li><Link href={`/${locale}/pricing`} className="text-surface-400 hover:text-brand-400 transition-colors">{tLanding("footer.pricing")}</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-medium text-white mb-4">{tLanding("footer.company")}</h4>
              <ul className="space-y-3">
                <li><Link href={`/${locale}/about`} className="text-surface-400 hover:text-brand-400 transition-colors">{t("nav.about")}</Link></li>
                <li><Link href={`/${locale}/blog`} className="text-surface-400 hover:text-brand-400 transition-colors">{tLanding("footer.blog")}</Link></li>
                <li><Link href={`/${locale}/careers`} className="text-surface-400 hover:text-brand-400 transition-colors">{tLanding("footer.careers")}</Link></li>
                <li><Link href={`/${locale}/press`} className="text-surface-400 hover:text-brand-400 transition-colors">{tLanding("footer.press")}</Link></li>
                <li><Link href={`/${locale}/contact`} className="text-surface-400 hover:text-brand-400 transition-colors">{t("nav.contact")}</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-medium text-white mb-4">{tLanding("footer.resources")}</h4>
              <ul className="space-y-3">
                <li><Link href={`/${locale}/docs`} className="text-surface-400 hover:text-brand-400 transition-colors">{tLanding("footer.docs")}</Link></li>
                <li><Link href={`/${locale}/api`} className="text-surface-400 hover:text-brand-400 transition-colors">{tLanding("footer.api")}</Link></li>
                <li><Link href={`/${locale}/help`} className="text-surface-400 hover:text-brand-400 transition-colors">{tLanding("footer.help")}</Link></li>
                <li><Link href={`/${locale}/community`} className="text-surface-400 hover:text-brand-400 transition-colors">{tLanding("footer.community")}</Link></li>
                <li><Link href={`/${locale}/status`} className="text-surface-400 hover:text-brand-400 transition-colors">{tLanding("footer.status")}</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-medium text-white mb-4">{tLanding("footer.legal")}</h4>
              <ul className="space-y-3">
                <li><Link href={`/${locale}/privacy`} className="text-surface-400 hover:text-brand-400 transition-colors">{tLanding("footer.privacy")}</Link></li>
                <li><Link href={`/${locale}/terms`} className="text-surface-400 hover:text-brand-400 transition-colors">{tLanding("footer.terms")}</Link></li>
                <li><Link href={`/${locale}/cookies`} className="text-surface-400 hover:text-brand-400 transition-colors">{tLanding("footer.cookies")}</Link></li>
                <li><Link href={`/${locale}/security`} className="text-surface-400 hover:text-brand-400 transition-colors">{tLanding("footer.security")}</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-surface-800/50 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-surface-500 text-sm">
              {tLanding("footer.copyright", { year: new Date().getFullYear() })}
            </p>
            <div className="flex items-center gap-6">
              <span className="text-surface-500 text-sm">
                {tLanding("footer.made_with")} <Heart className="h-4 w-4 text-red-500 inline" aria-hidden="true" /> REOS ONE
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Battery icon component
function Battery({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <rect x="1" y="6" width="18" height="12" rx="2" />
      <rect x="19" y="10" width="2" height="4" />
    </svg>
  );
}