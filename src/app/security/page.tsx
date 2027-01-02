import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sécurité et confiance | REOS ONE",
  description:
    "Sécurité de la plateforme REOS ONE : chiffrement TLS, isolation des organisations, contrôle d'accès par rôles, conformité RGPD et signalement des vulnérabilités.",
  robots: { index: true, follow: true },
};

const PILLARS: { title: string; body: string }[] = [
  {
    title: "Chiffrement et transport",
    body: "Toutes les communications entre votre navigateur et REOS ONE sont chiffrées en HTTPS/TLS avec HSTS. Les données au repos sont chiffrées par notre hébergeur de base de données.",
  },
  {
    title: "Isolation des organisations",
    body: "Chaque organisation cliente est isolée par des politiques de sécurité au niveau des lignes (Row Level Security) : vos données ne sont jamais visibles par une autre organisation.",
  },
  {
    title: "Contrôle d'accès par rôles",
    body: "Les permissions sont attribuées par rôle (propriétaire, administrateur, membre, lecture seule). Les actions sensibles sont journalisées et les sessions sont révocables.",
  },
  {
    title: "Authentification robuste",
    body: "Mots de passe hachés, vérification d'adresse e-mail, réinitialisation sécurisée à usage unique et prise en charge de la connexion fédérée (Google, Microsoft).",
  },
  {
    title: "Hébergement de confiance",
    body: "Application hébergée sur Vercel (réseau mondial, certificats TLS automatiques) et base de données PostgreSQL managée sur Supabase, avec sauvegardes et chiffrement.",
  },
  {
    title: "Conformité RGPD",
    body: "Données hébergées dans l'Union européenne, finalités documentées, droits d'accès et de suppression exerçables depuis votre compte ou par e-mail, et politique de confidentialité transparente.",
  },
  {
    title: "Paiements sécurisés",
    body: "REOS ONE ne stocke aucun numéro de carte bancaire. Les paiements sont traités par SaSPay sur sa page de paiement hébergée (mobile money et carte) ; les données de paiement transitent directement chez SaSPay et ne sont jamais conservées par REOS ONE.",
  },
  {
    title: "Transparence et signalement",
    body: "Une vulnérabilité ? Écrivez-nous à security@reosone.cloud. Nous accusons réception sous 48 heures et travaillons à une correction prioritaire avant toute divulgation.",
  },
];

export default function SecurityPage() {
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
          Sécurité & confiance
        </p>
        <h1 className="mt-3 text-4xl font-light tracking-tight text-[#002934]">
          La sécurité au cœur de REOS ONE
        </h1>
        <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-slate-600">
          REOS ONE héberge des données immobilières, financières et contractuelles sensibles.
          Nous appliquons des mesures techniques et organisationnelles pour protéger
          la confidentialité, l&apos;intégrité et la disponibilité de vos données.
        </p>

        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {PILLARS.map((p) => (
            <section
              key={p.title}
              className="rounded-2xl border border-slate-200 bg-white p-6"
            >
              <h2 className="text-base font-semibold text-[#002934]">{p.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{p.body}</p>
            </section>
          ))}
        </div>

        <div className="mt-12 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
          <p className="font-semibold text-slate-900">Contact sécurité</p>
          <p className="mt-1">
            Signalement de vulnérabilité, question RGPD ou demande de sécurité :{" "}
            <a
              className="font-medium text-[#0e7c86] underline-offset-2 hover:underline"
              href="mailto:security@reosone.cloud"
            >
              security@reosone.cloud
            </a>
          </p>
          <p className="mt-3">
            <Link className="font-medium text-[#0e7c86] underline-offset-2 hover:underline" href="/legal/terms">
              Conditions générales
            </Link>
            {" · "}
            <Link className="font-medium text-[#0e7c86] underline-offset-2 hover:underline" href="/legal/privacy">
              Politique de confidentialité
            </Link>
          </p>
        </div>
      </article>
    </main>
  );
}
