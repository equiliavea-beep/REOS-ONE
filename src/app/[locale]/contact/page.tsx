"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import {
  Mail,
  Send,
  CheckCircle2,
  Sparkles,
  MessageSquare,
  ShieldCheck,
  ArrowRight,
  User,
  Building,
  HelpCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function ContactPage() {
  const locale = useLocale();
  const t = useTranslations("nav");

  const heroRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    role: "Promoteur Immobilier",
    subject: "Information produit",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [mailtoHref, setMailtoHref] = useState<string | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Hero entrance
      gsap.fromTo(
        ".reveal-hero",
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, stagger: 0.15, ease: "power3.out" }
      );

      // Floating ambient light
      gsap.to(".glow-orb", {
        y: "random(-20, 20)",
        x: "random(-20, 20)",
        duration: 6,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      // Cards staggered reveal
      gsap.fromTo(
        ".reveal-card",
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: cardsRef.current,
            start: "top 80%",
          },
        }
      );
    }, heroRef);

    return () => ctx.revert();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Aucun serveur d'e-mail n'est connecté : on prépare un e-mail réel
    // pré-rempli dans la messagerie de l'utilisateur (aucun envoi simulé).
    const subject = `[REOS ONE] ${formData.subject} — ${formData.name}`;
    const body = [
      `Nom : ${formData.name}`,
      `E-mail : ${formData.email}`,
      formData.company ? `Société : ${formData.company}` : "",
      `Rôle : ${formData.role}`,
      "",
      formData.message,
    ]
      .filter(Boolean)
      .join("\n");

    const href = `mailto:contact@reosone.cloud?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setMailtoHref(href);
    window.location.href = href;

    window.setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 500);
  };

  const contactMethods = [
    {
      icon: MessageSquare,
      title: "Formulaire de contact",
      description: "Décrivez votre projet ou votre besoin : votre message est préparé puis envoyé via votre messagerie.",
      contact: "Écrire via le formulaire",
      action: "#contact-form",
      badge: "Réponse par e-mail",
    },
    {
      icon: Mail,
      title: "E-mail",
      description: "Pour les questions générales, les partenariats et les documents.",
      contact: "contact@reosone.cloud",
      action: "mailto:contact@reosone.cloud",
      badge: "Canal direct",
    },
    {
      icon: Sparkles,
      title: "Essai gratuit 72 h",
      description: "Accédez aux 31 modules sans carte bancaire, avec enregistrement local de vos données.",
      contact: "Créer mon compte",
      action: `/${locale}/auth/register`,
      badge: "Sans carte bancaire",
    },
  ];

  const faqs = [
    {
      q: "Comment fonctionne l'essai gratuit de 72 heures ?",
      a: "Vous créez votre compte et accédez à l'ensemble des 31 modules pendant 72 heures, sans carte bancaire. Vos enregistrements de travail sont conservés dans votre navigateur et peuvent être exportés en CSV ou JSON.",
    },
    {
      q: "Quels sont les délais de mise en service de REOS ONE ?",
      a: "La prise en main des modules est immédiate après l'inscription : chaque module propose un espace de travail, des modèles de données et des assistants. La configuration complète (équipes, données historiques, intégrations) dépend du volume de vos données.",
    },
    {
      q: "Puis-je intégrer REOS ONE avec nos logiciels existants (ERP, CRM, comptabilité) ?",
      a: "REOS ONE prévoit une architecture API avec webhooks et des connecteurs (comptabilité, paiement, e-mail, stockage, cartographie). Les intégrations spécifiques sont configurées selon votre environnement ; la liste des connecteurs est présentée dans chaque module.",
    },
    {
      q: "Comment la sécurité de nos données immobilières est-elle assurée ?",
      a: "L'application utilise l'authentification Supabase, le contrôle d'accès par rôles, des politiques de sécurité au niveau des lignes (RLS) et le chiffrement des échanges en HTTPS/TLS. Les données de démonstration locale restent dans votre navigateur ; aucune donnée métier n'est envoyée sans configuration de votre espace.",
    },
  ];

  return (
    <div ref={heroRef} className="min-h-screen bg-surface-950 text-slate-100 overflow-hidden relative">
      {/* Background Ambient Orbs */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-brand-500/10 rounded-full blur-[120px] pointer-events-none glow-orb" />
      <div className="absolute top-1/3 right-10 w-[400px] h-[400px] bg-blue-600/10 rounded-full blur-[100px] pointer-events-none glow-orb" />

      {/* Hero Header */}
      <section className="pt-32 pb-16 px-6 lg:px-12 max-w-7xl mx-auto text-center relative z-10">
        <div className="inline-flex items-[#3b82f6] items-center gap-2 px-4 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-sm font-medium mb-6 reveal-hero">
          <Sparkles className="w-4 h-4" />
          <span>Contact & Support</span>
        </div>

        <h1 className="text-4xl md:text-6xl font-heading font-normal tracking-tight text-white mb-6 reveal-hero">
          Parlons de la transformation de vos <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 via-blue-400 to-indigo-300">
            Projets Immobiliers
          </span>
        </h1>

        <p className="max-w-2xl mx-auto text-slate-400 text-lg md:text-xl reveal-hero leading-relaxed">
          Que vous soyez promoteur, asset manager ou investisseur institutional, nos spécialistes sont à votre disposition pour vous conseiller et vous accompagner.
        </p>
      </section>

      {/* Main Grid: Form + Info Cards */}
      <section className="pb-24 px-6 lg:px-12 max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Form */}
          <div
            ref={formRef}
            id="contact-form"
            className="lg:col-span-7 scroll-mt-24 bg-surface-900/60 border border-surface-800 backdrop-blur-xl p-8 md:p-10 rounded-2xl shadow-2xl relative"
          >
            <div className="mb-8">
              <h2 className="text-2xl font-heading text-white font-medium mb-2">Écrivez-nous</h2>
              <p className="text-slate-400 text-sm">
                Remplissez ce formulaire : votre messagerie s’ouvrira avec un e-mail pré-rempli à destination de notre équipe.
              </p>
            </div>

            {submitted ? (
              <div className="py-12 text-center bg-brand-500/5 border border-brand-500/20 rounded-xl p-8">
                <div className="w-16 h-16 bg-brand-500/20 text-brand-400 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-heading text-white mb-2">Votre message est prêt</h3>
                <p className="text-slate-300 max-w-md mx-auto text-sm mb-6">
                  Merci {formData.name}. Votre messagerie devrait s’ouvrir avec le message pré-rempli à envoyer à{" "}
                  <span className="text-brand-400 font-medium">contact@reosone.cloud</span>. Si rien ne se passe,
                  écrivez-nous directement depuis votre boîte mail.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  {mailtoHref && (
                    <a
                      href={mailtoHref}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-600"
                    >
                      <Mail className="h-4 w-4" />
                      Ouvrir l’e-mail
                    </a>
                  )}
                  <Button
                    onClick={() => setSubmitted(false)}
                    className="bg-surface-800 hover:bg-surface-700 text-white border border-surface-700"
                  >
                    Modifier le message
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                      Nom complet *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-500" />
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Votre nom et prénom"
                        className="w-full bg-surface-950/80 border border-surface-700 rounded-lg pl-10 pr-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-colors text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                      Email professionnel *
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-500" />
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="jean.dupont@entreprise.com"
                        className="w-full bg-surface-950/80 border border-surface-700 rounded-lg pl-10 pr-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-colors text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                      Nom de la société
                    </label>
                    <div className="relative">
                      <Building className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-500" />
                      <input
                        type="text"
                        value={formData.company}
                        onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                        placeholder="Nom de votre société"
                        className="w-full bg-surface-950/80 border border-surface-700 rounded-lg pl-10 pr-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-colors text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                      Votre rôle principal
                    </label>
                    <select
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      className="w-full bg-surface-950/80 border border-surface-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-colors text-sm"
                    >
                      <option value="Promoteur Immobilier">Promoteur Immobilier</option>
                      <option value="Asset / Portfolio Manager">Asset / Portfolio Manager</option>
                      <option value="Directeur de Chantier / Construction">Directeur de Chantier / Construction</option>
                      <option value="Investisseur / Fond Immobilier">Investisseur / Fond Immobilier</option>
                      <option value="Architecte / Bureau d'études">Architecte / Bureau d'études</option>
                      <option value="Autre">Autre</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                    Sujet de votre demande
                  </label>
                  <select
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full bg-surface-950/80 border border-surface-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-colors text-sm"
                  >
                    <option value="Information produit">Présentation produit personnalisée</option>
                    <option value="Devis Enterprise">Devis Enterprise & Sur-Mesure</option>
                    <option value="Information Partenariat">Partenariat & Intégrations API</option>
                    <option value="Support Technique">Support Technique & Assistance</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                    Votre message *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Décrivez brièvement vos besoins, le nombre de projets à gérer ou vos questions..."
                    className="w-full bg-surface-950/80 border border-surface-700 rounded-lg p-4 text-white placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-colors text-sm"
                  ></textarea>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-brand-500 hover:bg-brand-600 text-white font-medium py-3 rounded-xl shadow-lg shadow-brand-500/25 transition-all flex items-center justify-center gap-2 group"
                >
                  {loading ? (
                    <span>Transmission en cours...</span>
                  ) : (
                    <>
                      <span>Envoyer ma demande</span>
                      <Send className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </Button>

                <div className="flex items-center gap-2 text-xs text-slate-400 justify-center pt-2">
                  <ShieldCheck className="w-4 h-4 text-brand-400" />
                  <span>Vos informations restent confidentielles et ne seront jamais revendues.</span>
                </div>
              </form>
            )}
          </div>

          {/* Right Column: Contact Cards */}
          <div ref={cardsRef} className="lg:col-span-5 space-y-6">
            <h2 className="text-xl font-heading text-white font-medium mb-4">Moyens de contact direct</h2>

            <div className="grid grid-cols-1 gap-4">
              {contactMethods.map((method, idx) => {
                const IconComp = method.icon;
                return (
                  <div
                    key={idx}
                    className="reveal-card bg-surface-900/40 border border-surface-800 hover:border-surface-700 p-6 rounded-xl backdrop-blur-md transition-all hover:translate-y-[-2px]"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="w-10 h-10 rounded-lg bg-brand-500/10 border border-brand-500/20 text-brand-400 flex items-center justify-center">
                        <IconComp className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-mono uppercase px-2.5 py-1 rounded-full bg-surface-800 text-slate-300 border border-surface-700">
                        {method.badge}
                      </span>
                    </div>

                    <h3 className="text-base font-medium text-white mb-1">{method.title}</h3>
                    <p className="text-xs text-slate-400 mb-3">{method.description}</p>
                    <a
                      href={method.action}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-400 hover:text-brand-300 transition-colors"
                    >
                      <span>{method.contact}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 px-6 lg:px-12 max-w-4xl mx-auto border-t border-surface-800/80 relative z-10">
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-900 border border-surface-800 text-xs font-mono text-slate-400 mb-4">
            <HelpCircle className="w-3.5 h-3.5 text-brand-400" />
            <span>Foire Aux Questions</span>
          </div>
          <h2 className="text-3xl font-heading text-white font-normal mb-3">Questions Fréquentes</h2>
          <p className="text-slate-400 text-sm">Des réponses simples pour éclairer votre prise de décision.</p>
        </div>

        <div className="space-y-6">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="bg-surface-900/40 border border-surface-800 p-6 rounded-xl backdrop-blur-sm"
            >
              <h3 className="text-base font-medium text-white mb-2 flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-brand-500/10 text-brand-400 text-xs flex items-center justify-center font-mono">
                  Q{idx + 1}
                </span>
                {faq.q}
              </h3>
              <p className="text-slate-400 text-sm pl-9 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom Footer CTA */}
      <footer className="border-t border-surface-800 bg-surface-950 py-12 px-6 lg:px-12 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-heading text-white text-lg font-bold">REOS ONE</span>
            <span className="text-slate-600">|</span>
            <span>Platform SaaS Immobilier</span>
          </div>
          <div>© {new Date().getFullYear()} REOS ONE. Tous droits réservés.</div>
          <div className="flex items-center gap-6 text-slate-400">
            <Link href={`/${locale}/about`} className="hover:text-white transition-colors">À propos</Link>
            <Link href={`/${locale}/services`} className="hover:text-white transition-colors">Services</Link>
            <Link href={`/${locale}/pricing`} className="hover:text-white transition-colors">Tarifs</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
