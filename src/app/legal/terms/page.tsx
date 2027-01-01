import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Conditions générales d'utilisation et de vente | REOS ONE",
  description:
    "CGU/CGV de REOS ONE, la plateforme SaaS de gestion immobilière et construction : abonnements, essai gratuit 72h, facturation, responsabilités et droit applicable.",
  robots: { index: true, follow: true },
};

const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: "1. Éditeur et objet",
    body: [
      "REOS ONE est une plateforme SaaS (« le Service ») de gestion immobilière et de construction couvrant le cycle de vie des actifs : foncier, conception, construction, commercialisation, gestion locative, patrimoine, finance et intelligence artificielle.",
      "Les présentes conditions générales d'utilisation et de vente (CGU/CGV) régissent l'accès et l'utilisation du Service par tout utilisateur, particulier ou professionnel.",
    ],
  },
  {
    title: "2. Accès, compte et sécurité",
    body: [
      "L'utilisation du Service nécessite la création d'un compte et d'une organisation. L'utilisateur s'engage à fournir des informations exactes et à les maintenir à jour.",
      "Les identifiants sont personnels et confidentiels. Toute activité réalisée depuis un compte est présumée effectuée par son titulaire, qui doit signaler immédiatement tout accès non autorisé.",
      "REOS ONE met en œuvre des mesures de sécurité techniques et organisationnelles (chiffrement en transit, contrôle d'accès par rôles, isolation des organisations, journaux d'audit).",
    ],
  },
  {
    title: "3. Essai gratuit de 72 heures",
    body: [
      "Un essai gratuit de soixante-douze (72) heures est proposé sans carte bancaire. Il donne accès à l’ensemble des fonctionnalités du service, dans la limite des quotas définis lors de l’inscription.",
      "À l'issue de l'essai, la création et la modification de données peuvent être désactivées ; les données restent consultables et conservées selon la politique de conservation applicable. La souscription d'un abonnement réactive les droits d'écriture.",
    ],
  },
  {
    title: "4. Abonnements et facturation",
    body: [
      "Les offres payantes (Individual, Professional, Business, Business Plus, Enterprise) sont facturées en euros HT, par organisation, selon la périodicité mensuelle ou annuelle choisie. L'engagement annuel correspond à dix mensualités (deux mois offerts).",
      "Les prix, limites (utilisateurs, projets, stockage, quotas d'IA) et promotions sont ceux affichés sur la page Tarifs au moment de la souscription. Les promotions ne sont pas cumulables sauf mention contraire.",
      "Le paiement est traité par des prestataires de paiement sécurisés. Les factures sont disponibles dans l'espace de facturation. En cas de paiement échoué, l'accès peut être suspendu après relance.",
      "Conformément à l'article L221-18 du Code de la consommation, le professionnel bénéficie d'un délai de rétractation de quatorze jours pour les contrats conclus à distance, sauf exécution anticipée expressément demandée.",
    ],
  },
  {
    title: "5. Utilisation acceptable",
    body: [
      "L'utilisateur s'interdit d'utiliser le Service à des fins illicites, frauduleuses ou portant atteinte aux droits de tiers, de tenter d'accéder sans autorisation aux données d'une autre organisation, ou de perturber le fonctionnement du Service.",
      "Les fonctionnalités d'intelligence artificielle fournissent des suggestions et analyses d'aide à la décision. Elles ne remplacent pas les vérifications, études techniques, juridiques, financières et réglementaires réalisées par des professionnels qualifiés.",
    ],
  },
  {
    title: "6. Données et propriété",
    body: [
      "L'utilisateur conserve l'intégralité des droits sur les données qu'il importe ou crée dans le Service. REOS ONE n'utilise ces données que pour fournir, sécuriser et améliorer le Service, conformément à la politique de confidentialité.",
      "Les modèles, interfaces, marques, logos et contenus de REOS ONE restent la propriété exclusive de l'éditeur.",
    ],
  },
  {
    title: "7. Disponibilité et support",
    body: [
      "REOS ONE s'efforce d'assurer une disponibilité maximale du Service. Des opérations de maintenance peuvent entraîner des interruptions planifiées, notifiées dans la mesure du possible.",
      "Le support est fourni par e-mail et, selon l'offre, de manière prioritaire ou dédiée avec engagement de niveau de service (SLA) pour l'offre Enterprise.",
    ],
  },
  {
    title: "8. Responsabilité",
    body: [
      "Le Service est fourni « en l'état ». Dans les limites autorisées par la loi, la responsabilité de REOS ONE ne saurait excéder les montants effectivement payés par l'utilisateur au cours des douze derniers mois, et ne couvre pas les dommages indirects, pertes de chiffre d'affaires ou pertes de données résultant d'une faute de l'utilisateur.",
    ],
  },
  {
    title: "9. Résiliation",
    body: [
      "L'utilisateur peut résilier son abonnement à tout moment depuis son espace ; la résiliation prend effet à la fin de la période en cours. REOS ONE peut suspendre ou résilier un compte en cas de violation des présentes ou de non-paiement après relance.",
    ],
  },
  {
    title: "10. Droit applicable et litiges",
    body: [
      "Les présentes sont soumises au droit français. En cas de litige, les parties recherchent une solution amiable avant toute action ; le consommateur peut recourir gratuitement au médiateur de la consommation compétent. Les juridictions françaises sont seules compétentes pour les professionnels.",
    ],
  },
];

export default function LegalTermsPage() {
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
          Informations légales
        </p>
        <h1 className="mt-3 text-4xl font-light tracking-tight text-[#002934]">
          Conditions générales d&apos;utilisation et de vente
        </h1>
        <p className="mt-4 text-sm text-slate-500">
          Dernière mise à jour : 30 décembre 2026 · Version 1.0
        </p>

        <div className="mt-10 space-y-10">
          {SECTIONS.map((s) => (
            <section key={s.title}>
              <h2 className="text-xl font-semibold text-[#002934]">{s.title}</h2>
              <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-slate-700">
                {s.body.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-14 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
          <p className="font-semibold text-slate-900">Contact</p>
          <p className="mt-1">
            REOS ONE — Éditeur de la plateforme ·{" "}
            <a className="font-medium text-[#0e7c86] underline-offset-2 hover:underline" href="mailto:contact@reosone.cloud">
              contact@reosone.cloud
            </a>
          </p>
          <p className="mt-3">
            Voir aussi la{" "}
            <Link className="font-medium text-[#0e7c86] underline-offset-2 hover:underline" href="/legal/privacy">
              Politique de confidentialité
            </Link>
            .
          </p>
        </div>
      </article>
    </main>
  );
}
