"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";

gsap.registerPlugin(ScrollTrigger);

export default function Home() {
  const heroRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const subheadRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const scrollIndicatorRef = useRef<HTMLDivElement>(null);
  const statRefs = useRef<HTMLDivElement[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Master timeline for hero entry
      const masterTl = gsap.timeline({
        defaults: { ease: "power3.out" },
      });

      // 1. Background atmosphere reveal
      masterTl.to(".hero-bg-layer", {
        opacity: 1,
        duration: 2.5,
        ease: "expo.out",
      });

      // 2. Headline - character by character reveal
      masterTl.from(
        ".hero-headline .char",
        {
          y: "100%",
          opacity: 0,
          duration: 1.2,
          stagger: 0.02,
          ease: "expo.out",
        },
        "-=1.5"
      );

      // 3. Subhead reveal
      masterTl.from(
        ".hero-subhead",
        {
          y: 40,
          opacity: 0,
          duration: 1,
          ease: "expo.out",
        },
        "-=0.8"
      );

      // 4. CTA buttons reveal
      masterTl.from(
        ".hero-cta .btn-primary, .hero-cta .btn-ghost",
        {
          y: 30,
          opacity: 0,
          duration: 0.8,
          stagger: 0.15,
          ease: "expo.out",
        },
        "-=0.5"
      );

      // 5. Scroll indicator
      masterTl.from(
        ".scroll-indicator",
        {
          y: 20,
          opacity: 0,
          duration: 0.8,
          ease: "expo.out",
        },
        "-=0.3"
      );

      // 6. Stats counter animation on scroll
      ScrollTrigger.batch(".stat-card", {
        onEnter: (elements) => {
          gsap.from(elements, {
            y: 60,
            opacity: 0,
            duration: 1,
            stagger: 0.15,
            ease: "expo.out",
            scrollTrigger: {
              trigger: elements[0],
              start: "top 85%",
            },
          });
        },
        once: true,
      });

      // 7. Feature cards scroll reveal
      gsap.utils.toArray(".feature-card").forEach((card: any, i) => {
        gsap.from(card, {
          y: 80,
          opacity: 0,
          duration: 1.2,
          ease: "expo.out",
          scrollTrigger: {
            trigger: card,
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        });
      });

      // 8. Parallax on hero background
      gsap.to(".hero-bg-layer", {
        yPercent: 30,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero-section",
          start: "top top",
          end: "bottom top",
          scrub: 1,
        },
      });

      // 9. Floating orbs animation
      gsap.to(".orb-1", {
        y: -100,
        x: 50,
        rotation: 180,
        duration: 20,
        ease: "none",
        repeat: -1,
        yoyo: true,
      });

      gsap.to(".orb-2", {
        y: 80,
        x: -60,
        rotation: -120,
        duration: 25,
        ease: "none",
        repeat: -1,
        yoyo: true,
      });

      gsap.to(".orb-3", {
        y: -60,
        x: 40,
        rotation: 90,
        duration: 18,
        ease: "none",
        repeat: -1,
        yoyo: true,
      });

      // 10. Magnetic CTA hover effect
      const ctaButtons = document.querySelectorAll(".btn-primary");
      ctaButtons.forEach((btn) => {
        btn.addEventListener("mousemove", (e: Event) => {
          const me = e as MouseEvent;
          const rect = (btn as HTMLElement).getBoundingClientRect();
          const x = me.clientX - rect.left - rect.width / 2;
          const y = me.clientY - rect.top - rect.height / 2;
          gsap.to(btn, {
            x: x * 0.15,
            y: y * 0.15,
            duration: 0.3,
            ease: "power2.out",
          });
        });
        btn.addEventListener("mouseleave", () => {
          gsap.to(btn, { x: 0, y: 0, duration: 0.5, ease: "elastic.out(1, 0.5)" });
        });
      });

      // 11. Scroll indicator bounce
      gsap.to(".scroll-indicator .arrow", {
        y: 10,
        duration: 1.5,
        ease: "power2.inOut",
        repeat: -1,
        yoyo: true,
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  // Split headline into characters
  const headline = "L'immobilier<br />réinventé par<br /><em>l'intelligence</em>";
  const chars = headline.split("").map((char, i) =>
    char === "<"
      ? // Handle HTML tags
        null
      : <span key={i} className="char">{char === " " ? "\u00A0" : char}</span>
  );

  return (
    <div ref={heroRef} className="min-h-screen">
      {/* Hero Section */}
      <section className="hero-section relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background Layers */}
        <div className="absolute inset-0 z-0">
          {/* Deep background */}
          <div className="absolute inset-0 bg-[var(--color-abyss)]" />

          {/* Gradient atmosphere */}
          <div
            className="hero-bg-layer absolute inset-0 opacity-0"
            style={{
              background: "var(--gradient-sky-atmosphere)",
            }}
          />

          {/* Floating Orbs */}
          <div
            className="orb-1 absolute top-1/4 left-1/4 w-[600px] h-[600px] rounded-full blur-[150px] opacity-20"
            style={{
              background: "var(--color-iris-gleam)",
              filter: "blur(150px)",
            }}
            aria-hidden="true"
          />
          <div
            className="orb-2 absolute bottom-1/4 right-1/4 w-[500px] h-[500px] rounded-full blur-[150px] opacity-15"
            style={{
              background: "var(--color-cyan-signal)",
              filter: "blur(150px)",
            }}
            aria-hidden="true"
          />
          <div
            className="orb-3 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full blur-[120px] opacity-10"
            style={{
              background: "var(--color-orchid-bloom)",
              filter: "blur(120px)",
            }}
            aria-hidden="true"
          />

          {/* Subtle grid pattern */}
          <div
            className="absolute inset-0 opacity-[0.02]"
            style={{
              backgroundImage: `
                linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
                linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
              `,
              backgroundSize: "80px 80px",
            }}
            aria-hidden="true"
          />
        </div>

        {/* Content */}
        <div className="container relative z-10 flex flex-col items-center text-center">
          {/* Eyebrow / Badge */}
          <div className="animate-fade-in-up delay-100 mb-10">
            <span className="chip-label">Plateforme SaaS Immobilière</span>
          </div>

          {/* Main Headline */}
          <h1
            ref={headlineRef}
            className="hero-headline display-headline max-w-5xl mb-8 leading-[0.9] text-center"
            dangerouslySetInnerHTML={{ __html: headline }}
          />

          {/* Subhead */}
          <p
            ref={subheadRef}
            className="hero-subhead section-subhead max-w-2xl mx-auto mb-16 text-[var(--text-body)]"
          >
            La plateforme tout-en-un pour gérer, automatiser et optimiser vos projets
            immobiliers et de construction. De la prospection à la livraison.
          </p>

          {/* CTA Buttons */}
          <div ref={ctaRef} className="hero-cta flex flex-col sm:flex-row items-center justify-center gap-6 mb-20">
            <Link href="/contact" className="btn-primary group">
              <span>Démarrer gratuitement</span>
              <svg
                className="arrow w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 7l5 5m0 0l-5 5m5-5H6"
                />
              </svg>
            </Link>
            <Link href="/services" className="btn-ghost">
              <span>Découvrir les services</span>
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                />
              </svg>
            </Link>
          </div>

          {/* Stats Bar */}
          <div className="flex flex-wrap items-center justify-center gap-12 md:gap-20 mb-20">
            <div className="stat-card text-center px-8 py-6 min-w-[160px]">
              <div className="value text-[48px] md:text-[60px] font-light">2.5k+</div>
              <div className="label mono-label mt-2">Projets gérés</div>
            </div>
            <div className="w-px h-12 bg-[rgba(255,255,255,0.1)] hidden md:block" />
            <div className="stat-card text-center px-8 py-6 min-w-[160px]">
              <div className="value text-[48px] md:text-[60px] font-light">89%</div>
              <div className="label mono-label mt-2">Gain de temps</div>
            </div>
            <div className="w-px h-12 bg-[rgba(255,255,255,0.1)] hidden md:block" />
            <div className="stat-card text-center px-8 py-6 min-w-[160px]">
              <div className="value text-[48px] md:text-[60px] font-light">4.8/5</div>
              <div className="label mono-label mt-2">Satisfaction client</div>
            </div>
            <div className="w-px h-12 bg-[rgba(255,255,255,0.1)] hidden md:block" />
            <div className="stat-card text-center px-8 py-6 min-w-[160px]">
              <div className="value text-[48px] md:text-[60px] font-light">99.9%</div>
              <div className="label mono-label mt-2">Uptime garanti</div>
            </div>
          </div>

          {/* Scroll Indicator */}
          <div ref={scrollIndicatorRef} className="scroll-indicator flex flex-col items-center gap-3 text-[var(--text-muted)]">
            <span className="mono-label-sm">Faire défiler</span>
            <svg
              className="arrow w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M19 14l-7 7m0 0l-7-7m7 7V3"
              />
            </svg>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="section bg-[var(--color-abyss)] relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: "url('/grid.svg')" }} aria-hidden="true" />

        <div className="container relative z-10">
          <header className="text-center mb-20">
            <span className="chip-label mb-6 inline-block">Nos Modules</span>
            <h2 className="heading-lg max-w-2xl mx-auto mb-6">
              Une suite complète pour<br /><em>maîtriser chaque phase</em>
            </h2>
            <p className="body-text max-w-xl mx-auto text-[var(--text-body)]">
              Six modules interconnectés qui couvrent l'intégralité du cycle de vie
              de vos projets immobiliers et de construction.
            </p>
          </header>

          <div className="grid-3 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <article
                key={feature.id}
                className="feature-card group"
                style={{ "--card-bg": feature.color } as React.CSSProperties}
              >
                <div className="icon" aria-hidden="true">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                    <path d={feature.icon} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <h3 className="title">{feature.title}</h3>
                <p className="description">{feature.description}</p>
                <div className="mt-6 flex items-center gap-3 text-[var(--text-primary)] opacity-70 group-hover:opacity-100 transition-opacity">
                  <span className="mono-label-sm">En savoir plus</span>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                    <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </article>
            ))}
          </div>

          <div className="text-center mt-16">
            <Link href="/services" className="btn-ghost">
              Voir tous les modules
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* About / Value Proposition Section */}
      <section className="section relative overflow-hidden">
        <div className="container relative z-10">
          <div className="grid-4 lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="chip-label mb-6 inline-block">À propos de REOS ONE</span>
              <h2 className="heading-lg max-w-xl mb-6">
                Conçu par des experts<br /><em>pour des experts</em>
              </h2>
              <p className="body-text text-[var(--text-body)] mb-8 max-w-xl">
                REOS ONE est né de l'expérience terrain de professionnels de l'immobilier
                et de la construction. Nous comprenons vos défis quotidiens : la gestion
                documentaire, le suivi budgétaire, la coordination des équipes, la conformité réglementaire.
              </p>
              <p className="body-text text-[var(--text-body)] mb-8 max-w-xl">
                Notre plateforme unifie ces processus fragmentés en une expérience fluide,
                propulsée par l'IA pour anticiper les risques et optimiser vos décisions.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/about" className="btn-primary">
                  Notre histoire
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                    <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
                <Link href="/contact" className="btn-ghost">Échanger avec nous</Link>
              </div>
            </div>

            <div className="relative">
              {/* Phone/Tablet Mockup */}
              <div className="phone-mockup relative aspect-[9/16] max-w-md mx-auto">
                <div className="absolute inset-0 rounded-[24px] bg-[var(--color-void)] shadow-[0_40px_80px_rgba(0,0,0,0.4)] border border-[rgba(255,255,255,0.05)] overflow-hidden">
                  {/* Mockup Screen Content */}
                  <div className="absolute inset-0 p-8 flex flex-col">
                    <div className="flex items-center justify-between mb-8">
                      <div className="flex gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-500" />
                        <div className="w-3 h-3 rounded-full bg-yellow-500" />
                        <div className="w-3 h-3 rounded-full bg-green-500" />
                      </div>
                      <div className="text-center">
                        <span className="mono-label-sm text-[var(--text-muted)]">REOS ONE Dashboard</span>
                      </div>
                      <div className="w-18" />
                    </div>

                    <div className="flex-1 flex flex-col gap-4">
                      {/* KPI Cards */}
                      <div className="grid grid-cols-2 gap-3 mb-4">
                        {[
                          { label: "Projets actifs", value: "12", trend: "+2" },
                          { label: "Budget total", value: "2.4M€", trend: "+5%" },
                          { label: "Échéances", value: "23", trend: "-3" },
                          { label: "Équipe", value: "47", trend: "+1" },
                        ].map((kpi) => (
                          <div key={kpi.label} className="bg-[var(--color-graphite)] rounded-xl p-4">
                            <span className="mono-label-sm text-[var(--text-muted)]">{kpi.label}</span>
                            <div className="flex items-baseline justify-between mt-1">
                              <span className="text-2xl font-light text-[var(--text-primary)]">{kpi.value}</span>
                              <span className="text-xs text-[var(--color-cyan-signal)] font-medium">{kpi.trend}</span>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Activity Feed */}
                      <div className="flex-1 bg-[var(--color-graphite)] rounded-xl p-4 overflow-hidden">
                        <h4 className="text-sm font-medium mb-4 text-[var(--text-primary)]">Activité récente</h4>
                        <div className="space-y-3 text-sm">
                          {[
                            { user: "Marie D.", action: "a validé le budget", project: "Résidence Horizon", time: "Il y a 10min" },
                            { user: "Thomas L.", action: "a ajouté un document", project: "Bureaux Atlas", time: "Il y a 25min" },
                            { user: "Sophie M.", action: "a créé une tâche", project: "Entrepôt Nexus", time: "Il y a 1h" },
                            { user: "Pierre K.", action: "a commenté", project: "Tour Lumière", time: "Il y a 2h" },
                          ].map((activity, i) => (
                            <div key={i} className="flex items-center justify-between py-2 border-b border-[rgba(255,255,255,0.05)] last:border-0">
                              <div>
                                <span className="font-medium text-[var(--text-primary)]">{activity.user}</span>
                                <span className="text-[var(--text-muted)] mx-2">{activity.action}</span>
                                <span className="font-medium text-[var(--color-iris-gleam)]">{activity.project}</span>
                              </div>
                              <span className="mono-label-sm text-[var(--text-muted)]">{activity.time}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Floating glow */}
                <div className="absolute -top-10 -right-10 w-72 h-72 rounded-full opacity-20 animate-float animate-pulse-glow" style={{ background: "var(--color-iris-gleam)", filter: "blur(60px)" }} aria-hidden="true" />
                <div className="absolute -bottom-20 -left-20 w-96 h-96 rounded-full opacity-10 animate-float" style={{ background: "var(--color-cyan-signal)", filter: "blur(80px)", animationDelay: "2s" }} aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Teaser */}
      <section className="section-tight bg-[var(--color-abyss)] relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: "url('/grid.svg')" }} aria-hidden="true" />
        <div className="container relative z-10 text-center">
          <span className="chip-label mb-6 inline-block">Tarification simple</span>
          <h2 className="heading-lg max-w-2xl mx-auto mb-6">
            Des plans qui s'adaptent<br /><em>à votre croissance</em>
          </h2>
          <p className="body-text max-w-xl mx-auto mb-16 text-[var(--text-body)]">
            Commencez gratuitement, évoluez sans friction. Tous les plans incluent
            l'accès complet à la plateforme — pas de fonctionnalités cachées.
          </p>

          <div className="grid-3 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {pricingTiers.map((tier) => (
              <article key={tier.id} className={`pricing-card ${tier.featured ? "featured" : ""}`}>
                {tier.badge && (
                  <span className="badge promo-badge">{tier.badge}</span>
                )}
                <span className="name">{tier.name}</span>
                <div className="price">
                  {tier.price === "Sur devis" ? (
                    <span className="text-[32px] font-light">{tier.price}</span>
                  ) : (
                    <>
                      <span className="text-[var(--text-primary)]">{tier.price}</span>
                      <span className="period">/mois</span>
                      {tier.originalPrice && (
                        <span className="original">{tier.originalPrice}/mois</span>
                      )}
                      {tier.savings && (
                        <span className="savings">−{tier.savings} vs mensuel</span>
                      )}
                    </>
                  )}
                </div>
                <ul className="features">
                  {tier.features.map((feature, i) => (
                    <li key={i}>
                      <span className="check">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/contact"
                  className={`${tier.featured ? "btn-primary" : "btn-ghost"} w-full text-center`}
                >
                  {tier.cta}
                </Link>
              </article>
            ))}
          </div>

          <div className="text-center mt-12">
            <p className="body-text-sm text-[var(--text-muted)] max-w-xl mx-auto">
              * Business Plus à 249,50€/mois au lieu de 499€ — offre de lancement -50% valable
              pour les 100 premiers clients. Engagement annuel requis.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="section relative overflow-hidden">
        <div className="absolute inset-0 bg-[var(--gradient-dark-chrome)]" />
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "url('/grid.svg')" }} aria-hidden="true" />

        <div className="container relative z-10 text-center">
          <h2 className="heading-lg max-w-3xl mx-auto mb-8">
            Prêt à transformer votre<br /><em>gestion de projets</em> ?
          </h2>
          <p className="body-text max-w-xl mx-auto mb-12 text-[var(--text-body)]">
            Rejoignez 2 500+ professionnels qui ont déjà fait le choix de REOS ONE.
            Essai gratuit de 3 jours — aucune carte bancaire requise.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <Link href="/contact" className="btn-primary text-lg px-10 py-4">
              Commencer mon essai gratuit
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            <Link href="/pricing" className="btn-ghost text-lg px-10 py-4">
              Voir tous les tarifs
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[rgba(255,255,255,0.05)] bg-[var(--color-abyss)]">
        <div className="container py-16">
          <div className="grid-4 lg:grid-cols-5 gap-12 mb-16">
            <div className="lg:col-span-2">
              <div className="flex items-center gap-3 mb-6">
                <span className="text-2xl font-light" style={{ fontFamily: "var(--font-lyon-display)" }}>REOS ONE</span>
                <span className="chip-label text-xs">Beta</span>
              </div>
              <p className="body-text text-[var(--text-body)] max-w-xs mb-8">
                La plateforme SaaS de référence pour la gestion immobilière
                et construction de nouvelle génération.
              </p>
              <div className="flex gap-6">
                <a href="#" className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors" aria-label="Twitter">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"/></svg>
                </a>
                <a href="#" className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors" aria-label="LinkedIn">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2zM4 6a2 2 0 100-4 2 2 0 000 4z"/></svg>
                </a>
                <a href="#" className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors" aria-label="GitHub">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.579v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>
                </a>
              </div>
            </div>

            <nav>
              <h4 className="mono-label mb-4">Produit</h4>
              <ul className="space-y-3">
                {["Fonctionnalités", "Tarifs", "Intégrations", "API Docs", "Changelog", "Roadmap"].map((item) => (
                  <li key={item}><a href="#" className="body-text text-[var(--text-body)] hover:text-[var(--text-primary)] transition-colors">{item}</a></li>
                ))}
              </ul>
            </nav>

            <nav>
              <h4 className="mono-label mb-4">Entreprise</h4>
              <ul className="space-y-3">
                {["À propos", "Blog", "Carrières", "Presse", "Partenaires", "Contact"].map((item) => (
                  <li key={item}><a href="#" className="body-text text-[var(--text-body)] hover:text-[var(--text-primary)] transition-colors">{item}</a></li>
                ))}
              </ul>
            </nav>

            <nav>
              <h4 className="mono-label mb-4">Ressources</h4>
              <ul className="space-y-3">
                {["Centre d'aide", "Communauté", "Webinaires", "Templates", "Certification", "Status"].map((item) => (
                  <li key={item}><a href="#" className="body-text text-[var(--text-body)] hover:text-[var(--text-primary)] transition-colors">{item}</a></li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-8 border-t border-[rgba(255,255,255,0.05)]">
            <p className="body-text-sm text-[var(--text-muted)]">
              © 2025 REOS ONE. Tous droits réservés.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-6">
              <a href="#" className="body-text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors">Mentions légales</a>
              <a href="#" className="body-text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors">Confidentialité</a>
              <a href="#" className="body-text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors">Cookies</a>
              <a href="#" className="body-text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors">CGU</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

const features = [
  {
    id: 1,
    title: "Gestion Projets",
    description: "Planification, suivi d'avancement, gestion des tâches et jalons avec diagrammes de Gantt interactifs.",
    icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4",
    color: "var(--color-iris-gleam)",
  },
  {
    id: 2,
    title: "Budgets & Coûts",
    description: "Suivi budgétaire en temps réel, prévisions de coûts, alertes de dérive et gestion des appels de fonds.",
    icon: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0l1.5 1.5M12 8l-1.5 1.5",
    color: "var(--color-cyan-signal)",
  },
  {
    id: 3,
    title: "Documents & Plans",
    description: "GED centralisée, versioning de plans, annotations collaboratives, recherche full-text et signatures électroniques.",
    icon: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
    color: "var(--color-orchid-bloom)",
  },
  {
    id: 4,
    title: "Équipes & Chantiers",
    description: "Planning des ressources, pointage heures, gestion des sous-traitants, PV de réception et sécurité chantier.",
    icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z",
    color: "var(--color-periwinkle)",
  },
  {
    id: 5,
    title: "Conformité & Légal",
    description: "Veille réglementaire, dossiers permis de construire, diagnostics obligatoires, conformité RE2020 et accessibilité.",
    icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
    color: "#847dff",
  },
  {
    id: 6,
    title: "IA & Analytics",
    description: "Prédiction des risques, optimisation planning, détection d'anomalies budgétaires, rapports automatisés et insights.",
    icon: "M9.75 17L9 20l-1 .5-1.5-1.5L3 12l1.5-1.5 1 .5 1.5 1.5 3.75-3.75L16 9l1.5 1.5-3.75 3.75z",
    color: "var(--color-deep-iris)",
  },
];

const pricingTiers = [
  {
    id: "trial",
    name: "Essai",
    price: "0€",
    period: "3 jours",
    features: ["Accès complet plateforme", "5 projets inclus", "Équipe jusqu'à 3 membres", "Support communautaire", "Export données"],
    cta: "Commencer l'essai",
    featured: false,
  },
  {
    id: "individual",
    name: "Individuel",
    price: "19€",
    originalPrice: "228€",
    savings: "54€",
    features: ["Projets illimités", "1 utilisateur", "Stockage 50 Go", "Support email prioritaire", "API accès lecture", "Rapports avancés"],
    cta: "Choisir ce plan",
    featured: false,
  },
  {
    id: "professional",
    name: "Professionnel",
    price: "59€",
    originalPrice: "708€",
    savings: "168€",
    features: ["Tout dans Individuel", "Équipe jusqu'à 10", "Stockage 200 Go", "Support téléphone", "API complet", "SSO / SAML", "Champs personnalisés", "Automatisations"],
    cta: "Choisir ce plan",
    featured: true,
  },
  {
    id: "business",
    name: "Business",
    price: "179€",
    originalPrice: "2148€",
    savings: "516€",
    features: ["Tout dans Professionnel", "Équipe jusqu'à 50", "Stockage 1 To", "Support dédié 24/7", "Audit logs", "Rôles avancés", "Intégrations ERP", "Formation incluse"],
    cta: "Contacter les ventes",
    featured: false,
  },
  {
    id: "business-plus",
    name: "Business Plus",
    price: "249,50€",
    originalPrice: "499€",
    savings: "249,50€",
    badge: "Promo -50%",
    features: ["Tout dans Business", "Équipe illimitée", "Stockage illimité", "Success Manager dédié", "SLA 99.9%", "Migration offerte", "Développement sur-mesure", "Accès bêta IA"],
    cta: "Profiter de l'offre",
    featured: true,
  },
  {
    id: "enterprise",
    name: "Entreprise",
    price: "Sur devis",
    features: ["Tout dans Business Plus", "Multi-entités / Holdings", "Hébergement dédié EU", "Certifications ISO 27001", "Contrat cadre", "Formation sur site", "Développement dédié", "Support premium 24/7"],
    cta: "Nous contacter",
    featured: false,
  },
];