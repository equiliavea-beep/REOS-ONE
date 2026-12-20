import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useTranslations, useLocale } from "next-intl";
import { Building2, Users, Shield, TrendingUp, Globe, ArrowRight, CheckCircle2, Zap, BarChart3, MapPin, FileText, Calculator, HardHat, ShoppingCart, Home, Wrench, FolderOpen, CheckCircle, Target, Layers, DollarSign, Layout, BookOpen, Receipt, Percent, FileCheck, Triangle, Box, Gavel, FileSignature, Activity, ShieldCheck, Package, Megaphone, Truck, UserCog, Plug } from "lucide-react";
import { MODULE_CATEGORIES, getModulesByCategory } from "@/config/modules";

export default function LandingPage() {
  const t = useTranslations();
  const tLanding = useTranslations("landing");
  const locale = useLocale();

  const iconMap: Record<string, any> = {
    MapPin,
    DollarSign,
    Layout,
    HardHat,
    ShoppingCart,
    Building2,
    BarChart3,
  };

  const features = [
    { icon: MapPin, title: t("features.land.title"), desc: t("features.land.desc") },
    { icon: Calculator, title: t("features.finance.title"), desc: t("features.finance.desc") },
    { icon: Layers, title: t("features.planning.title"), desc: t("features.planning.desc") },
    { icon: HardHat, title: t("features.construction.title"), desc: t("features.construction.desc") },
    { icon: ShoppingCart, title: t("features.sales.title"), desc: t("features.sales.desc") },
    { icon: Home, title: t("features.management.title"), desc: t("features.management.desc") },
    { icon: FolderOpen, title: t("features.documents.title"), desc: t("features.documents.desc") },
    { icon: BarChart3, title: t("features.analytics.title"), desc: t("features.analytics.desc") },
    { icon: Target, title: t("features.ai.title"), desc: t("features.ai.desc") },
  ];

  const benefits = [
    { icon: CheckCircle2, title: t("benefits.multi_tenant"), desc: t("benefits.multi_tenant_desc") },
    { icon: Globe, title: t("benefits.i18n"), desc: t("benefits.i18n_desc") },
    { icon: Zap, title: t("benefits.api_first"), desc: t("benefits.api_first_desc") },
    { icon: Shield, title: t("benefits.security"), desc: t("benefits.security_desc") },
    { icon: Users, title: t("benefits.collaboration"), desc: t("benefits.collaboration_desc") },
    { icon: TrendingUp, title: t("benefits.scalable"), desc: t("benefits.scalable_desc") },
  ];

  const testimonials = [
    { quote: t("testimonials.1.quote"), author: t("testimonials.1.author"), role: t("testimonials.1.role"), company: t("testimonials.1.company") },
    { quote: t("testimonials.2.quote"), author: t("testimonials.2.author"), role: t("testimonials.2.role"), company: t("testimonials.2.company") },
    { quote: t("testimonials.3.quote"), author: t("testimonials.3.author"), role: t("testimonials.3.role"), company: t("testimonials.3.company") },
  ];

  const pricingPlans = [
    {
      name: "Starter",
      price: "29€",
      period: "/mois/utilisateur",
      description: "Idéal pour les petites équipes",
      features: ["Jusqu'à 10 projets", "5 modules au choix", "Support email", "API de base", "1 Go stockage"],
      cta: "Commencer",
      popular: false,
    },
    {
      name: "Professional",
      price: "79€",
      period: "/mois/utilisateur",
      description: "Pour les équipes en croissance",
      features: ["Projets illimités", "Tous les modules", "Support prioritaire", "API complète", "50 Go stockage", "SSO & RBAC avancé", "Rapports personnalisés"],
      cta: "Essayer 14 jours",
      popular: true,
    },
    {
      name: "Enterprise",
      price: "Sur devis",
      period: "",
      description: "Pour les grandes organisations",
      features: ["Tout dans Professional", "Déploiement dédié", "SLA 99.9%", "Support 24/7", "Stockage illimité", "Intégrations sur mesure", "Formation incluse", "Manager dédié"],
      cta: "Contacter les ventes",
      popular: false,
    },
  ];

  return (
    <div className="min-h-screen bg-warm-parchment">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-warm-parchment/95 backdrop-blur-sm border-b border-obsidian/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-[6px] bg-walnut-shell flex items-center justify-center">
                <Building2 className="h-5 w-5 text-amber-glow" />
              </div>
              <span className="font-modernera text-xl font-bold text-walnut-shell">REOS ONE</span>
            </Link>
            <div className="hidden md:flex items-center gap-8">
              <Link href="#features" className="text-sm text-obsidian/70 hover:text-walnut-shell transition-colors">{t("nav.features")}</Link>
              <Link href="#modules" className="text-sm text-obsidian/70 hover:text-walnut-shell transition-colors">{t("nav.modules")}</Link>
              <Link href="#benefits" className="text-sm text-obsidian/70 hover:text-walnut-shell transition-colors">{t("nav.benefits")}</Link>
              <Link href="#pricing" className="text-sm text-obsidian/70 hover:text-walnut-shell transition-colors">{t("nav.pricing")}</Link>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" asChild>
                <Link href={`/${locale}/auth/login`}>{t("nav.login")}</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href={`/${locale}/auth/register`}>{t("nav.trial")}</Link>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        <div className="absolute inset-0 bg-[url('/hero-pattern.svg')] opacity-5" aria-hidden="true" />
        <div className="absolute inset-0 bg-gradient-to-b from-amber-glow/10 to-transparent" aria-hidden="true" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-4xl mx-auto">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-glow/20 text-amber-glow text-sm font-medium mb-6">
              <Zap className="h-4 w-4" aria-hidden="true" />
              <span>{t("hero.badge")}</span>
            </span>
            <h1 className="font-modernera text-5xl lg:text-7xl font-bold text-walnut-shell leading-tight mb-6">
              {t("hero.title_line1")}
              <br />
              <span className="text-amber-glow">{t("hero.title_line2")}</span>
            </h1>
            <p className="text-xl text-obsidian/70 mb-10 max-w-2xl mx-auto leading-relaxed">
              {t("hero.description")}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
              <Button size="xl" asChild className="w-full sm:w-auto">
                <Link href={`/${locale}/auth/register`}>
                  {t("hero.cta_primary")}
                  <ArrowRight className="ml-2 h-5 w-5" aria-hidden="true" />
                </Link>
              </Button>
              <Button variant="outline" size="xl" asChild className="w-full sm:w-auto">
                <Link href="#demo">{t("hero.cta_secondary")}</Link>
              </Button>
            </div>
            <div className="flex items-center justify-center gap-8 text-sm text-obsidian/60">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-amber-glow" aria-hidden="true" />
                <span>{t("hero.trust_1")}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-amber-glow" aria-hidden="true" />
                <span>{t("hero.trust_2")}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-amber-glow" aria-hidden="true" />
                <span>{t("hero.trust_3")}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="py-20 lg:py-32 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="font-modernera text-4xl lg:text-5xl font-bold text-walnut-shell mb-4">
              {t("features.section_title_line1")}
              <br />
              <span className="text-amber-glow">{t("features.section_title_line2")}</span>
            </h2>
            <p className="text-lg text-obsidian/60">{t("features.section_description")}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <div key={i} className="group p-6 rounded-[12px] border border-obsidian/10 bg-warm-parchment/50 hover:border-amber-glow/50 hover:bg-white transition-all duration-300">
                <div className="h-12 w-12 rounded-[8px] bg-amber-glow/20 text-amber-glow flex items-center justify-center mb-4 group-hover:bg-amber-glow group-hover:text-warm-parchment transition-colors">
                  <feature.icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="font-modernera text-xl font-semibold text-walnut-shell mb-2">{feature.title}</h3>
                <p className="text-obsidian/60">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="modules" className="py-20 lg:py-32 bg-warm-parchment">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="font-modernera text-4xl lg:text-5xl font-bold text-walnut-shell mb-4">
              {MODULE_CATEGORIES.length} {t("modules.categories_count")}, <span className="text-amber-glow">{t("modules.modules_count")}</span>
            </h2>
            <p className="text-lg text-obsidian/60">{t("modules.description")}</p>
          </div>
          <div className="space-y-12">
            {MODULE_CATEGORIES.map((category) => (
              <div key={category.key}>
                <h3 className="font-modernera text-2xl font-bold text-walnut-shell mb-6 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-[6px] bg-amber-glow/20 text-amber-glow flex items-center justify-center">
                    {React.createElement(iconMap[category.icon] || MapPin, { className: "h-5 w-5", "aria-hidden": "true" })}
                  </div>
                  {t(`modules.categories.${category.key}`)}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {getModulesByCategory(category.key as any).map((mod: any, i: number) => (
                    <div key={i} className="p-5 rounded-[8px] border border-obsidian/10 bg-white hover:border-amber-glow/50 transition-colors">
                      <h4 className="font-medium text-walnut-shell mb-1">{t(`modules.${category.key}.${mod.key}.name`)}</h4>
                      <p className="text-sm text-obsidian/60">{t(`modules.${category.key}.${mod.key}.desc`)}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="benefits" className="py-20 lg:py-32 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="font-modernera text-4xl lg:text-5xl font-bold text-walnut-shell mb-4">
              {t("benefits.section_title_line1")} <span className="text-amber-glow">{t("benefits.section_title_line2")}</span> ?
            </h2>
            <p className="text-lg text-obsidian/60">{t("benefits.section_description")}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {benefits.map((benefit, i) => (
              <div key={i} className="p-6 rounded-[12px] border border-obsidian/10 hover:border-amber-glow/50 transition-colors">
                <div className="h-12 w-12 rounded-[8px] bg-amber-glow/20 text-amber-glow flex items-center justify-center mb-4">
                  <benefit.icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="font-modernera text-xl font-semibold text-walnut-shell mb-2">{benefit.title}</h3>
                <p className="text-obsidian/60">{benefit.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-32 bg-walnut-shell relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('/hero-pattern.svg')] opacity-5" aria-hidden="true" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="font-modernera text-4xl lg:text-5xl font-bold text-warm-parchment mb-4">
              {t("testimonials.section_title_line1")}
              <br />
              <span className="text-amber-glow">{t("testimonials.section_title_line2")}</span>
            </h2>
            <p className="text-xl text-obsidian/40">{t("testimonials.section_description")}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((testimonial, i) => (
              <div key={i} className="p-6 rounded-[12px] bg-warm-parchment/5 border border-obsidian/10 text-left">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, j) => (
                    <CheckCircle className="h-5 w-5 text-amber-glow" key={j} aria-hidden="true" />
                  ))}
                </div>
                <p className="text-obsidian/30 mb-6 italic">"{testimonial.quote}"</p>
                <div>
                  <p className="font-medium text-warm-parchment">{testimonial.author}</p>
                  <p className="text-sm text-obsidian/50">{testimonial.role}, {testimonial.company}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="py-20 lg:py-32 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="font-modernera text-4xl lg:text-5xl font-bold text-walnut-shell mb-4">
              {t("pricing.section_title_line1")} <span className="text-amber-glow">{t("pricing.section_title_line2")}</span>
            </h2>
            <p className="text-lg text-obsidian/60">{t("pricing.section_description")}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {pricingPlans.map((plan, i) => (
              <div key={i} className={cn(
                "relative p-6 rounded-[16px] border transition-all",
                plan.popular
                  ? "border-amber-glow bg-amber-glow/5 shadow-lg shadow-amber-glow/10"
                  : "border-obsidian/10 bg-warm-parchment/50 hover:border-amber-glow/50"
              )}>
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-amber-glow text-warm-parchment text-sm font-medium rounded-full">
                    {t("pricing.popular")}
                  </div>
                )}
                <div className="mb-6">
                  <h3 className="font-modernera text-xl font-bold text-walnut-shell mb-1">{plan.name}</h3>
                  <p className="text-obsidian/60 text-sm">{plan.description}</p>
                </div>
                <div className="mb-6">
                  <span className="font-modernera text-4xl font-bold text-walnut-shell">{plan.price}</span>
                  <span className="text-obsidian/50">{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, j) => (
                    <li key={j} className="flex items-start gap-3 text-sm text-obsidian/70">
                      <CheckCircle2 className="h-5 w-5 text-amber-glow flex-shrink-0 mt-0.5" aria-hidden="true" />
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
        </div>
      </section>

      <section className="py-20 lg:py-32 bg-walnut-shell relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('/hero-pattern.svg')] opacity-5" aria-hidden="true" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="font-modernera text-4xl lg:text-5xl font-bold text-warm-parchment mb-4">
              {t("cta.section_title_line1")}
              <br />
              <span className="text-amber-glow">{t("cta.section_title_line2")}</span>
            </h2>
            <p className="text-xl text-obsidian/40 mb-10">{t("cta.section_description")}</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="xl" variant="outline" className="w-full sm:w-auto border-warm-parchment text-warm-parchment hover:bg-warm-parchment hover:text-walnut-shell" asChild>
                <Link href={`/${locale}/auth/register`}>{t("cta.primary")}</Link>
              </Button>
              <Button size="xl" variant="ghost" className="w-full sm:w-auto text-warm-parchment hover:bg-warm-parchment/10" asChild>
                <Link href="#demo">{t("cta.secondary")}</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-obsidian text-warm-parchment py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
            <div className="md:col-span-2">
              <Link href="/" className="flex items-center gap-2 mb-4">
                <div className="h-8 w-8 rounded-[6px] bg-amber-glow flex items-center justify-center">
                  <Building2 className="h-5 w-5 text-walnut-shell" />
                </div>
                <span className="font-modernera text-xl font-bold">REOS ONE</span>
              </Link>
              <p className="text-obsidian/40 max-w-xs">{t("footer.description")}</p>
            </div>
            <div>
              <h4 className="font-medium mb-4">{t("footer.product")}</h4>
              <ul className="space-y-2 text-obsidian/40">
                <li><Link href="#features" className="hover:text-amber-glow transition-colors">{t("nav.features")}</Link></li>
                <li><Link href="#modules" className="hover:text-amber-glow transition-colors">{t("nav.modules")}</Link></li>
                <li><Link href="#pricing" className="hover:text-amber-glow transition-colors">{t("nav.pricing")}</Link></li>
                <li><Link href="/changelog" className="hover:text-amber-glow transition-colors">{t("footer.changelog")}</Link></li>
                <li><Link href="/roadmap" className="hover:text-amber-glow transition-colors">{t("footer.roadmap")}</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-4">{t("footer.company")}</h4>
              <ul className="space-y-2 text-obsidian/40">
                <li><Link href="/about" className="hover:text-amber-glow transition-colors">{t("footer.about")}</Link></li>
                <li><Link href="/blog" className="hover:text-amber-glow transition-colors">{t("footer.blog")}</Link></li>
                <li><Link href="/careers" className="hover:text-amber-glow transition-colors">{t("footer.careers")}</Link></li>
                <li><Link href="/press" className="hover:text-amber-glow transition-colors">{t("footer.press")}</Link></li>
                <li><Link href="/contact" className="hover:text-amber-glow transition-colors">{t("footer.contact")}</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-4">{t("footer.resources")}</h4>
              <ul className="space-y-2 text-obsidian/40">
                <li><Link href="/docs" className="hover:text-amber-glow transition-colors">{t("footer.docs")}</Link></li>
                <li><Link href="/api" className="hover:text-amber-glow transition-colors">{t("footer.api")}</Link></li>
                <li><Link href="/help" className="hover:text-amber-glow transition-colors">{t("footer.help")}</Link></li>
                <li><Link href="/community" className="hover:text-amber-glow transition-colors">{t("footer.community")}</Link></li>
                <li><Link href="/status" className="hover:text-amber-glow transition-colors">{t("footer.status")}</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-obsidian/20 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-obsidian/40 text-sm">{t("footer.copyright")}</p>
            <div className="flex items-center gap-6">
              <Link href="/privacy" className="text-obsidian/40 text-sm hover:text-amber-glow transition-colors">{t("footer.privacy")}</Link>
              <Link href="/terms" className="text-obsidian/40 text-sm hover:text-amber-glow transition-colors">{t("footer.terms")}</Link>
              <Link href="/cookies" className="text-obsidian/40 text-sm hover:text-amber-glow transition-colors">{t("footer.cookies")}</Link>
              <Link href="/security" className="text-obsidian/40 text-sm hover:text-amber-glow transition-colors">{t("footer.security")}</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(" ");
}