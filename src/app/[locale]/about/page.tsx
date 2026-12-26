"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ChevronRight,
  Users,
  TrendingUp,
  Plus,
  Wifi,
  Mail,
  Heart,
  Star,
  Battery,
  DollarSign,
  Layout,
  FileText,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function AboutPage() {
  const locale = useLocale();
  const t = useTranslations("nav");
  const tPage = useTranslations("page");

  const heroRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const aboutRef = useRef<HTMLDivElement>(null);

  const [activeSection, setActiveSection] = useState<string | null>(null);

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

      // About section animations
      gsap.fromTo(
        aboutRef.current,
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 1, ease: "power3.out" }
      );
    }, heroRef);

    return () => ctx.revert();
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    card.style.setProperty("--mouse-x", `${x}px`);
    card.style.setProperty("--mouse-y", `${y}px`);
  };

  const aboutCategories = [
    {
      id: "expertise",
      titleFr: "Notre Expertise",
      titleEn: "Our Expertise",
      descFr: "9 modules innovants conçus spécifiquement pour l'immobilier et la construction",
      descEn: "9 innovative modules specifically designed for real estate and construction",
      icon: Users,
    },
    {
      id: "performance",
      titleFr: "Performance Maximale",
      titleEn: "Maximum Performance",
      descFr: "Architecture optimisée pour la scalabilité et la rapidité d'exécution",
      descEn: "Optimized architecture for scalability and execution speed",
      icon: TrendingUp,
    },
    {
      id: "sécurité",
      titleFr: "Sécurité des Données",
      titleEn: "Data Security",
      descFr: "Hébergement en Europe, chiffrement AES-256 et TLS 1.3, Row-Level Security",
      descEn: "Hosted in Europe, AES-256 and TLS 1.3 encryption, Row-Level Security",
      icon: ShieldCheck,
    },
    {
      id: "intégration",
      titleFr: "Intégrations API",
      titleEn: "API Integrations",
      descFr: "150+ endpoints REST et Webhooks pour se connecter à vos systèmes existants",
      descEn: "150+ REST endpoints and Webhooks to connect with existing systems",
      icon: Wifi,
    },
    {
      id: "support",
      titleFr: "Support Technique",
      titleEn: "Technical Support",
      descFr: "Équipe d'experts disponible 24/7 pour vous accompagner",
      descEn: "Expert team available 24/7 to support you",
      icon: Users,
    },
    {
      id: "tarifs",
      titleFr: "Tarifs Transparents",
      titleEn: "Transparent Pricing",
      descFr: "Modèles clairs sans frais cachés",
      descEn: "Clear models without hidden fees",
      icon: DollarSign,
    },
  ];

  const splitHeadline = (text: string) => {
    const element = document.createElement("span");
    element.style.display = "inline-block";
    // Trigger reflow for animation
    element.style.transition = "transform 0.3s ease";
    text.split("").forEach((char, i) => {
      const span = document.createElement("span");
      span.style.opacity = "0";
      span.style.transform = `translateY(${20 * Math.sin((i / text.length) * Math.PI)})px`;
      span.style.transitionDelay = `${i * 0.05}s`;
      span.textContent = char;
      element.appendChild(span);
    });
    return element;
  };

  const headlineText = locale === "fr" ? "Poursuis la construction" : "Continue the build";

  return (
    <div className="min-h-screen bg-surface-950 text-slate-100 overflow-hidden relative">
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
          {headlineText}
        </h1>

        <p className="max-w-2xl mx-auto text-slate-400 text-lg md:text-xl reveal-hero leading-relaxed">
          Une plateforme SaaS révolutionnaire pour le secteur immobilier et la gestion de construction, conçue avec une expérience utilisateur premium et des animations interactives sophistiquées.
        </p>
      </section>

      {/* Stats Bar section */}
      <section className="py-16 border-b border-surface-800/50 relative">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="reveal-card text-center">
            <div className="text-5xl md:text-6xl font-heading font-bold text-brand-500 mb-2">99+</div>
            <div className="text-slate-400 text-sm font-medium">Projets actifs</div>
          </div>
          <div className="reveal-card text-center">
            <div className="text-5xl md:text-6xl font-heading font-bold text-brand-500 mb-2">4.9</div>
            <div className="text-slate-400 text-sm font-medium">Note moyenne</div>
          </div>
          <div className="reveal-card text-center">
            <div className="text-5xl md:text-6xl font-heading font-bold text-brand-500 mb-2">24/7</div>
            <div className="text-slate-400 text-sm font-medium">Support continu</div>
          </div>
          <div className="reveal-card text-center">
            <div className="text-5xl md:text-6xl font-heading font-bold text-brand-500 mb-2">100%</div>
            <div className="text-slate-400 text-sm font-medium">Satisfaction</div>
          </div>
        </div>
      </section>

      {/* About Categories section */}
      <section className="py-24 px-6 lg:px-12 max-w-7xl mx-auto relative">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {aboutCategories.map((category) => {
            const IconComp = category.icon as React.ComponentType<{ className?: string }>;
            return (
              <div
                key={category.id}
                className="reveal-card bg-surface-900/40 border border-surface-800/50 hover:border-brand-500/40 p-6 rounded-xl backdrop-blur-md transition-all hover:translate-y-[-2px] cursor-pointer"
                onMouseMove={handleMouseMove}
              >
                <div className="w-12 h-12 rounded-lg bg-brand-500/10 border border-brand-500/20 text-brand-400 flex items-center justify-center mb-4">
                  <IconComp className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-heading text-white font-medium mb-2">
                  {category.titleFr}
                  {locale !== "fr" && (
                    <span className="text-slate-500 ml-2 opacity-60 text-sm">({category.titleEn})</span>
                  )}
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed mb-4">
                  {category.descFr}
                  {locale !== "fr" && (
                    <span className="text-slate-500 ml-2 opacity-60 text-sm">{category.descEn}</span>
                  )}
                </p>
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>{category.id}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 lg:px-12 max-w-3xl mx-auto bg-surface-900/50 rounded-2xl text-center relative overflow-hidden">
        <div className="reveal-hero">
          <h2 className="text-3xl md:text-4xl font-heading font-normal text-white mb-6">
            Prêt à transformer vos projets immobiliers ?
          </h2>
          <Button
            onClick={() => setActiveSection("contact")}
            className="bg-brand-500 hover:bg-brand-600 text-white font-medium py-3 rounded-xl shadow-lg shadow-brand-500/25 transition-all flex items-center justify-center gap-2"
          >
            Demander une démo
          </Button>
        </div>
      </section>

      {/* Footer */}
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
            <Link href={`/${locale}/contact`} className="hover:text-white transition-colors">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}