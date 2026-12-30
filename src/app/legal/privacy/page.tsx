import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Politique de confidentialité | REOS ONE",
  description:
    "Politique de confidentialité RGPD de REOS ONE : données collectées, finalités, sécurité, conservation, droits des utilisateurs et cookies.",
  robots: { index: true, follow: true },
};

const BLOCKS: { title: string; body: string[] }[] = [
  {
    title: "1. Responsable du traitement",
    body: [
      "REOS ONE est responsable du traitement des données collectées sur la plateforme reosone.cloud. Pour toute question relative à vos données personnelles, écrivez à privacy@reosone.cloud.",
    ],
  },
  {
    title: "2. Données collectées",
    body: [
      "Données de compte : nom, prénom, adresse e-mail, fonction, organisation, identifiants d'authentification (jamais le mot de passe en clair).",
      "Données métier : projets, parcelles, documents, budgets, contrats, locataires, fournisseurs et toute information saisie dans les modules.",
      "Données de facturation : plan, historique d'abonnement, transactions et statuts de paiement (les données bancaires sont traitées directement par le prestataire de paiement).",
      "Données techniques : journaux de connexion, adresse IP, type de navigateur, pages consultées et événements de sécurité.",
      "Données de navigation : cookies strictement nécessaires, mesure d'audience et, le cas échéant, mesure publicitaire Google AdSense et Google Tag Manager.",
    ],
  },
  {
    title: "3. Finalités et bases légales",
    body: [
      "Fourniture du service SaaS, authentification, gestion des organisations et des permissions (exécution du contrat).",
      "Facturation, prévention de la fraude et obligations comptables et fiscales (obligation légale et intérêt légitime).",
      "Sécurité de la plateforme, détection des abus et journalisation (intérêt légitime).",
      "Amélioration du produit et mesure d'audience (consentement lorsque requis).",
      "Personnalisation publicitaire via Google AdSense (consentement, retirable à tout moment).",
    ],
  },
  {
    title: "4. Hébergement et sous-traitants",
    body: [
      "Les données sont hébergées par des prestataires présentant des garanties appropriées : Vercel (hébergement applicatif), Supabase (base de données PostgreSQL, authentification, stockage), et les prestataires de paiement et d'e-mailing. Des transferts hors UE peuvent être encadrés par des clauses contractuelles types.",
      "Les données des organisations sont isolées par des politiques de sécurité au niveau des lignes (RLS) : une organisation ne peut accéder qu'à ses propres données.",
    ],
  },
  {
    title: "5. Sécurité",
    body: [
      "Chiffrement des échanges en HTTPS/TLS, contrôle d'accès par rôles (RBAC), isolation multi-tenant, journaux d'audit, politiques de mots de passe et sauvegardes. Aucune mesure ne garantit une sécurité absolue ; tout incident susceptible d'affecter vos données est traité conformément à la réglementation.",
    ],
  },
  {
    title: "6. Durées de conservation",
    body: [
      "Les données de compte et d'organisation sont conservées pendant la relation contractuelle, puis selon les durées légales applicables (comptabilité : 10 ans ; journaux de sécurité : 6 mois à 1 an ; prospects : 3 ans sans interaction). À l'expiration de l'essai, les données restent consultables puis sont supprimées ou anonymisées après la période de rétention paramétrée.",
    ],
  },
  {
    title: "7. Vos droits RGPD",
    body: [
      "Vous disposez d'un droit d'accès, de rectification, d'effacement, de limitation, d'opposition et de portabilité de vos données, ainsi que du droit de définir des directives post-mortem. Exercez-les depuis les paramètres du compte ou par e-mail à privacy@reosone.cloud. Une réponse vous est apportée sous trente jours.",
      "Vous pouvez introduire une réclamation auprès de la CNIL (www.cnil.fr).",
    ],
  },
  {
    title: "8. Cookies et publicité",
    body: [
      "Les cookies essentiels assurent l'authentification et la sécurité. Google Tag Manager charge des outils de mesure ; Google AdSense peut déposer des cookies publicitaires sous réserve de votre consentement. Vous pouvez retirer votre consentement et modifier les préférences via les paramètres de votre navigateur ou le bandeau de consentement.",
      "La désactivation des cookies non essentiels n'empêche pas l'utilisation de la plateforme.",
    ],
  },
];

export default function LegalPrivacyPage() {
  return (
    <main className="min-h-screen bg-[#faf8f4] text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-5">
          <Link href="/fr" className="text-lg font-bold tracking-tight text-[#002934]">
            REOS <span className="text-[#0e9aa7]">ONE</span>
          </Link>
          <Link
            href="/fr"
            className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-[#002934] hover:text-[#002934]"
          >
            Retour au site
          </Link>
        </div>
      </header>

      <article className="mx-auto max-w-4xl px-6 py-14">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b75928]">
          Confidentialité & RGPD
        </p>
        <h1 className="mt-3 text-4xl font-light tracking-tight text-[#002934]">
          Politique de confidentialité
        </h1>
        <p className="mt-4 text-sm text-slate-500">
          Dernière mise à jour : 30 décembre 2026 · Version 1.0
        </p>

        <div className="mt-10 space-y-10">
          {BLOCKS.map((b, i) => (
            <section
              key={b.title}
              id={i === 4 ? "securite" : i === 7 ? "cookies" : undefined}
            >
              <h2 className="text-xl font-semibold text-[#002934]">{b.title}</h2>
              <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-slate-700">
                {b.body.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-14 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
          <p className="font-semibold text-slate-900">Documents associés</p>
          <p className="mt-1">
            <Link className="font-medium text-[#0e7c86] underline-offset-2 hover:underline" href="/legal/terms">
              Conditions générales d&apos;utilisation et de vente
            </Link>
          </p>
        </div>
      </article>
    </main>
  );
}
