"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  Sparkles,
  Globe,
  Building2,
  MessageSquare,
  ShieldCheck,
  ArrowRight,
  ChevronDown,
  User,
  Building,
  HelpCircle,
  Headphones,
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
    subject: "Démo Produit",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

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
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 1200);
  };

  const contactMethods = [
    {
      icon: Mail,
      title: "Email Direct",
      description: "Notre équipe vous répond sous 2 heures ouvrées.",
      contact: "contact@reos-one.com",
      action: "mailto:contact@reos-one.com",
      badge: "Support 24/7",
    },
    {
      icon: Phone,
      title: "Téléphone",
      description: "Du lundi au vendredi, de 8h30 à 19h00 (CET).",
      contact: "+33 1 89 45 00 00",
      action: "tel:+33189450000",
      badge: "Ligne dédiée",
    },
    {
      icon: Building2,
      title: "Siège Social Paris",
      description: "142 Avenue des Champs-Élysées, 75008 Paris",
      contact: "Sur rendez-vous uniquement",
      action: "#offices",
      badge: "Bureaux Paris",
    },
    {
      icon: Headphones,
      title: "Support Technique VIP",
      description: "Pour les clients Enterprise & Grands Comptes.",
      contact: "vip-support@reos-one.com",
      action: "mailto:vip-support@reos-one.com",
      badge: "SLA < 15 min",
    },
  ];

  const offices = [
    {
      city: "Paris",
      country: "France",
      address: "142 Avenue des Champs-Élysées, 75008 Paris",
      phone: "+33 1 89 45 00 00",
      email: "paris@reos-one.com",
      type: "Siège Social & R&D",
    },
    {
      city: "Genève",
      country: "Suisse",
      address: "Rue du Rhône 42, 1204 Genève",
      phone: "+41 22 552 00 00",
      email: "geneva@reos-one.com",
      type: "Direction Financière Europe",
    },
    {
      city: "Londres",
      country: "Royaume-Uni",
      address: "30 St Mary Axe, London EC3A 8EP",
      phone: "+44 20 7946 0000",
      email: "london@reos-one.com",
      type: "Hub International",
    },
  ];

  const faqs = [
    {
      q: "Comment fonctionne l'essai gratuit de 3 jours ?",
      a: "Vous bénéficiez d'un accès illimité à l'ensemble des 9 modules pendant 3 jours, sans carte bancaire requise. Nos experts vous accompagnent pour configurer votre premier projet.",
    },
    {
      q: "Quels sont les délais d'implémentation de REOS ONE ?",
      a: "Pour une PME ou un cabinet indépendant, la mise en service prend moins de 24 heures. Pour un grand compte avec migration de données complexe, comptez 1 à 2 semaines avec un Customer Success Manager dédié.",
    },
    {
      q: "Puis-je intégrer REOS ONE avec nos logiciels existants (ERP, CRM) ?",
      a: "Absolument. REOS ONE dispose d'une architecture API-first avec plus de 150 endpoints REST et Webhooks pour se connecter directement à Salesforce, SAP, Sage, Cegid ou vos outils sur mesure.",
    },
    {
      q: "Comment la sécurité de nos données immobilières est-elle garantie ?",
      a: "Données hébergées en Europe sur des serveurs certifiés ISO 27001 et SecNumCloud, chiffrement AES-256 au repos et TLS 1.3 en transit, avec isolation stricte multi-tenant par PostgreSQL Row-Level Security.",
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
          <span>Contact & Support Élite</span>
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
            className="lg:col-span-7 bg-surface-900/60 border border-surface-800 backdrop-blur-xl p-8 md:p-10 rounded-2xl shadow-2xl relative"
          >
            <div className="mb-8">
              <h2 className="text-2xl font-heading text-white font-medium mb-2">Envoyez-nous un message</h2>
              <p className="text-slate-400 text-sm">
                Remplissez ce formulaire et notre équipe commerciale vous recontactera sous quelques heures.
              </p>
            </div>

            {submitted ? (
              <div className="py-12 text-center bg-brand-500/5 border border-brand-500/20 rounded-xl p-8">
                <div className="w-16 h-16 bg-brand-500/20 text-brand-400 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-heading text-white mb-2">Message envoyé avec succès !</h3>
                <p className="text-slate-300 max-w-md mx-auto text-sm mb-6">
                  Merci {formData.name}. Un conseiller spécialisé REOS ONE a bien reçu votre demande et vous répondra à l'adresse <span className="text-brand-400 font-medium">{formData.email}</span> dans les plus brefs délais.
                </p>
                <Button
                  onClick={() => setSubmitted(false)}
                  className="bg-surface-800 hover:bg-surface-700 text-white border border-surface-700"
                >
                  Envoyer un autre message
                </Button>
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
                        placeholder="Nexus Real Estate"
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
                    <option value="Démo Produit">Demande de Démo Personnalisée</option>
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

      {/* International Offices */}
      <section id="offices" className="py-20 px-6 lg:px-12 max-w-7xl mx-auto border-t border-surface-800/80 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-900 border border-surface-800 text-xs font-mono text-slate-400 mb-4">
            <Globe className="w-3.5 h-3.5 text-brand-400" />
            <span>Présence Internationale</span>
          </div>
          <h2 className="text-3xl font-heading text-white font-normal mb-4">Nos Bureaux en Europe</h2>
          <p className="text-slate-400 text-sm">
            Retrouvez nos équipes locales au cœur des grands hubs immobiliers et financiers européens.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {offices.map((office, idx) => (
            <div
              key={idx}
              className="bg-surface-900/30 border border-surface-800 p-6 rounded-2xl backdrop-blur-sm hover:border-brand-500/40 transition-all"
            >
              <div className="text-xs font-mono text-brand-400 uppercase tracking-widest mb-2">
                {office.type}
              </div>
              <h3 className="text-xl font-heading text-white mb-1">
                {office.city}, <span className="text-slate-400 font-normal">{office.country}</span>
              </h3>
              <p className="text-xs text-slate-400 mb-6 flex items-start gap-2">
                <MapPin className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                <span>{office.address}</span>
              </p>

              <div className="space-y-2 text-xs border-t border-surface-800 pt-4 text-slate-300">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-500" />
                  <span>{office.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-slate-500" />
                  <span>{office.email}</span>
                </div>
              </div>
            </div>
          ))}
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
