# REOS ONE - Agent Status Summary

## 💳 2027-01-02 — Paiements SaSPay câblés de bout en bout (checkout + webhook + activation)

- **SaSPay = seul PSP** : clé `SAASPAY_SECRET_KEY` (`sk_live_…`) utilisée par `src/lib/billing/saspay.ts` (checkout-sessions, statut, transactions). Aucun autre prestataire.
- **Parcours** : `/subscribe` → `POST /api/billing/checkout` (auth + montant recalculé serveur via `engine.ts`, EUR) → page hébergée `checkout.saspay.me` → retour `/[locale]/subscribe/success?ref=…` qui interroge `POST /api/billing/checkout/confirm` (polling) ; activation idempotente.
- **Commande tracée** dans `billing_events` action `checkout_created` (ref/session/plan/cycle/montant/customer/org). Paiement confirmé → `billing_subscriptions` active (+1 mois / +1 an), `billing_invoices` payée, `billing_payments` succeeded, `billing_transactions`, `billing_subscription_history`, essai `converted`. Claim atomique `pending→processing` + `webhook_processed` (idempotence).
- **Webhook** `POST /api/billing/webhook` : signature SaSPay `X-Webhook-Signature` = HMAC-SHA256 de `` `${X-Webhook-Timestamp}.${rawBody}` ``, tolérance 300 s, secret `SAASPAY_WEBHOOK_SECRET` sinon `BILLING_WEBHOOK_SECRET` ; events `transaction.success/failed/cancelled` + `webhook.test`. Réconciliation via la description (ref `REOS-…`) ou scan des commandes < 48 h, avec **revérification du statut côté SaSPay** (le payload seul n'est jamais cru). Ancien format Stripe `t=,v1=` encore accepté.
- **Prix DB alignés** par `supabase/migrations/004_saspay_checkout.sql` (9,50 / 29,50 / 89,50 / 124,75 € ; annuel = ×10 ; ancien 249,50 € barré pour Business Plus) — DB Supabase déjà mise à jour.
- **Robustesse réseau** : fetch undici + Agent 30 s pour SaSPay et le client admin Supabase (`src/lib/supabase/admin.ts` ; `undici` passé en dépendance directe) ; retry Bearer dans `getRequestUser`.
- **Vérifié réel** : création checkout LIVE SaSPay 201 + `checkout_url`, persistance événement (295 € annuel), confirm `pending` → annulation SaSPay → confirm `cancelled`, webhook `webhook.test` signé 200 / signature invalide 400 / timestamp périmé 400, et les 6 écritures d'activation validées contre la DB. Non testé : activation après **vrai** paiement (nécessite un règlement réel). Webhook SaSPay déjà configuré LIVE vers `https://reosone.cloud/api/billing/webhook` (4 events). Si 400 signature en prod : vérifier/rotater le signing secret SaSPay et mettre à jour `BILLING_WEBHOOK_SECRET` sur Vercel.
- **Fichiers** : `src/lib/billing/saspay.ts`, `src/lib/billing/checkout.ts`, `src/app/api/billing/checkout/route.ts`, `src/app/api/billing/checkout/confirm/route.ts`, `src/app/api/billing/webhook/route.ts`, `src/app/[locale]/subscribe/page.tsx`, `src/app/[locale]/subscribe/success/page.tsx`, `src/lib/supabase/admin.ts`, `src/lib/auth/request-user.ts`, `supabase/migrations/004_saspay_checkout.sql`.

## 🆕 2027-01-01 — Mode démo retiré, modules 31/31, Google rétabli

- **Avertissement Google LEVÉ** : Safe Browsing `sb.ssr` = `1,false` sur `reosone.cloud` et `www` ; GSC → Sécurité « Aucun problème détecté » (plus de « Pages trompeuses »).
- **Mode démo entièrement supprimé** : plus aucune ligne/fausse stat dans les configs (`rows/kpis/alerts` vidés), clés localStorage passées en **v2** (`reos-one:module:<key>:v2`, `reos-one:html:v2`) pour ignorer les anciennes données seed, bouton « Restaurer les données de démonstration » supprimé, plus de « Mode démo » dans Sidebar/Header (bloc « Invité » + connexion), faux bureaux/téléphones/SLA/emails VIP retirés de `/contact`.
- **Formulaire contact réel** : `mailto:` pré-rempli (aucun envoi simulé) ; FAQ corrigée (31 modules, plus de « 9 modules / 150 endpoints / ISO » non prouvés).
- **31 modules = wrappers `<ModuleWorkspace moduleKey>`** (les 6 pages custom land/finance et les 28 pages mock parallèles ont été remplacées ; sauvegarde des anciennes pages dans `%TEMP%\opencode\reos-backup-mockpages-20270101`). Les sous-routes `finance-budget/{new,export,reports,projects}` redirigent vers le module.
- **Bug critique corrigé** : `is_enabled` optionnel jamais défini → tous les modules étaient masqués (sidebar + grille dashboard + modules associés). Normalisation `is_enabled = true` par défaut dans `src/config/modules.ts`.
- **Vérifié** : 31/31 routes `/fr/dashboard/<key>` → 200, 31 cartes + 7 catégories sidebar, clic carte → module, images 31/31 + 41 chemins sans fichier manquant.
- **3D/MAP** : flags étendus — MAP : land-parcels, land-acquisition, land-zoning, planning-master, planning-permits, planning-design, planning-bim, construction-site, sales-reservations, management-assets/leases/maintenance ; 3D : land-parcels, land-zoning, planning-master, planning-design, planning-bim, construction-site, management-assets. SaaS HTML (`public/saas.html`, généré par `scripts/build-saas-html.mjs`) synchronisé.
- **IA** : `ModuleAIAssistant` (moteur local sur vraies lignes) + suggestions par `ai_features` du module ; score IA neutre (« — ») sans données ; `ModuleFeatureSuite` (7 onglets) KPIs/alertes/journal calculés depuis les enregistrements ; journal d'audit partagé via `src/lib/workspace-storage.ts` + événement `reos-journal-update` ; dashboard (`src/lib/use-dashboard-data.ts`) agrège stats/activité/échéances réelles.
- **SEO** : `src/app/[locale]/dashboard/layout.tsx` en `noindex,nofollow` (pages applicatives privées) ; pages marketing seules indexables (sitemap 13 URLs). Le classement 1re page Google reste non garantissable (crawl, contenu, autorité, temps).
- **Domaine racine** : `next.config.ts` rewrite `beforeFiles` `/` → `/fr` (la page d'accueil est servie sur `https://reosone.cloud/` SANS redirection visible ; les routes `/fr/*` restent l'architecture interne). Le hero `.hero-headline` a été réduit (`text-3xl sm:text-4xl lg:text-5xl xl:text-6xl`).
- **Tarifs −50 % (2027-01-01)** : catalog `individual 9,50€/95€`, `pro 29,50€/295€`, `business 89,50€/895€`, `business_plus 124,75€/1247,50€` (ancien barré `249,50€`, promo engine `oldPrice 249.5 → promo 124.75`) ; répercuté dans `engine.ts`, `fr/en.json`, la landing (`page.tsx`), le JSON-LD `layout.tsx` et les 2 migrations SQL (ne PAS toucher au taux TVA DE 19.00).
- **Intelligence enrichie (2027-01-01, commit `93f70bb`)** : `src/config/intelligence-tech.ts` (profils tech actuels/futurs + prompts avancés par famille de modules), `src/components/modules/ai/TechStackPanel.tsx` (badges maturité Intégré/Connecteur/Émergent) injecté dans les 3 onglets, `src/components/modules/ai/tech-answers.ts` (réponses : conception générative, conformité PLU, coûts/métrés, RE2020, clashs IFC/BCF, 4D, vision/scan, jumeau/IoT/AR). `Module3DViewer` a des modes de rendu Réaliste/Structure/Maquette ; `ModuleMapView` a des analyses ciblées Conformité/Risques/Valeur.
- **Derniers commits prod** : `0455583` (suppression démo + SaaS HTML), `221631c` (correctif is_enabled + 3D/MAP/IA + contact), `7c01202` (domaine racine + hero réduit + tarifs −50 %), `47a9242` (`/fr` accueil → 308 `/`), `93f70bb` (IA/BIM/Carte tech). Build/lint verts, `npm run start` sur http://localhost:3000.

## ✅ COMPLETED (historique)

### Vercel & Deployment
- **Vercel fix**: TypeScript aligned to `~6.0.3` (resolved ERESOLVE error with eslint-config-next@16.5.3)
- **Production deploy**: Successful on project `reos-one-wip9`, URL `https://reos-one-wip9.vercel.app`
- **Domain**: `reosone.cloud` and `www.reosone.cloud` added to Vercel project
- **SSL**: Certificate ISSUED and verified
- **Site accessibility**: 
  - `https://reosone.cloud` → 200 OK
  - `https://www.reosone.cloud` → 200 OK
  - `https://reosone.cloud/fr` → 200 OK
  - `https://reosone.cloud/fr/pricing` → 200 OK

### DNS Hostinger
- DNS records updated to Vercel:
  - `A @ 216.198.79.1` and `A @ 64.29.17.1`
  - `CNAME www → f8eb2de91e187f07.vercel-dns-017.com.`
- Email records preserved (MX, SPF, DKIM, DMARC, autodiscover, autoconfig)
- Vercel domain verification: `configured_correctly`

### SEO Configuration (CRITICAL - DONE)
- **Canonical URL**: All variants now point to `https://reosone.cloud/fr` (was `www.reosone.cloud`)
  - `https://reosone.cloud` → canonical: `https://reosone.cloud/fr`
  - `https://www.reosone.cloud` → canonical: `https://reosone.cloud/fr`
  - `https://reosone.cloud/fr` → canonical: `https://reosone.cloud/fr`
- **Meta description**: French, on all pages: "REOS ONE : la plateforme SaaS complète de gestion immobilière et construction. Suivez vos projets, automatisez vos opérations, gérez vos biens et partenaires. Inscription essai gratuit 72h."
- **Sitemap.xml**: Generated at `https://reosone.cloud/sitemap.xml` with French locale paths
- **robots.txt**: Generated at `https://reosone.cloud/robots.txt`
- **Open Graph & Twitter cards**: Configured with correct URL and description
- **Google AdSense**: 
  - Meta tag `google-adsense-account` with `ca-pub-8634052650473065` in head
  - AdSense async script before closing `body` tag
  - AdSense initialization on `window.load`

### Code & Features
- **Billing/abonnement**: Migrations 001/002 + combinée 000_all_migrations.sql, moteur prix/essai 72h/gating `assertCanWrite` (402), webhook PSP, cron expiration, `vercel.json`
- **Dashboard/modules**: Hub "Tous vos modules" (31 cartes), `ModuleWorkspace`, `ModuleCover`, configs `src/config/module-workspace.ts`/`module-images.ts`/`modules.ts`, images Unsplash `public/images/modules` (31) et `public/images/features` (10)
- **i18n**: 510 clés vérifiées, 22 manquantes ajoutées, 9 langues supportées
- **SQL migration**: Fixed - duplicate `is_super_admin` function resolved, `rls_auto_enable` trigger handled safely with DO blocks
- **Webhook SaSPay**: Added in `src/app/api/billing/webhook/route.ts` (case "saaspay.payment.succeeded", fix TS `paid_at`)
- **Lint/build**: Verts (`npm run lint` exit 0, `npm run build` 57 pages exit 0)
- **Commit poussé**: `7409c78` sur `origin/main`

### IA Module Enhancement (31 modules)
- Every module now has: `has_ai: true`, `ai_features: [...]`, enriched IA descriptions
- 6 modules with `has_3d: true` and `ai_3d_features` (land-parcels, land-zoning, planning-design, planning-bim, construction-site, management-assets)
- 5 modules with `has_map: true` and `ai_map_features` (land-parcels, land-zoning, planning-design, planning-bim, construction-site)
- Focus on architecture, BIM, terrain and construction modules

### Modules Dashboard
- 31 cartes de modules cliquables avec images réelles Unsplash
- Blocs Activité récente / Actions rapides / Échéances remontés au-dessus du catalogue modules
- Configurations: `src/config/module-workspace.ts`/`module-images.ts`/`modules.ts`

## 🟡 ACTIVE / PENDING

### SQL Supabase Migration
- **Status**: Ready to execute, awaiting user action
- **File**: `supabase/migrations/000_all_migrations.sql` (2306 lignes, 86KB)
- **To execute**: Open `https://supabase.com/dashboard/project/bvocfurbbrtprqebcajp/sql/new`, paste entire file content, run (CTRL+ENTRÉE)
- **Contents**: 39 tables, 95 policies, RLS, PostGIS in schema `extensions`, vues `project_summary`/`organization_summary`, triggers, functions, billing CAH schema
- **Note**: Migration is ré-exécutable (safely drops then recreates objects)

### Webhook SaSPay URL
- **Current**: Already configured in code at `src/app/api/billing/webhook/route.ts`
- **Needed**: Update webhook URL in SaSPay dashboard to `https://reosone.cloud/api/billing/webhook` (once DNS fully propagates)

### Vercel Environment Variables
- Already configured on `reos-one-wip9` project for production/preview/development:
  - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_JWKS_URL`
  - `BILLING_WEBHOOK_SECRET`, `CRON_SECRET`, `SAASPAY_SECRET_KEY`

## ⚠️ IMPORTANT NOTES

1. **DNS propagation**: May take 5-30 minutes for full propagation. Use `npx vercel domains verify reosone.cloud` to check.

2. **SQL Migration**: The migration script handles `rls_auto_enable` safely with automatic disable/enable blocks. First run will create all tables; subsequent runs are safe (use `DROP IF EXISTS` pattern).

3. **SEO impact**: The canonical URL change from `www.reosone.cloud` to `reosone.cloud/fr` should improve Google ranking by consolidating link equity and specifying the preferred French version.

4. **Google AdSense**: 
   - Meta tag `google-adsense-account` added to head
   - AdSense script loaded asynchronously
   - To activate: Connect to `https://adsense.google.com`, add `https://reosone.cloud` as site, generate ad codes

5. **Backups**: Before executing the SQL migration on a production Supabase database, consider taking a snapshot backup via the Supabase dashboard.

## Fichiers pertinents
- `supabase/migrations/000_all_migrations.sql` - Migration complète prête à exécuter
- `src/app/layout.tsx` - Métadonnées SEO, AdSense, Schémas JSON-LD
- `src/config/modules.ts` - 31 modules avec IA, 3D et MAP
- `vercel.json` - Configuration cron `/api/billing/cron/expire-trials`
- `src/app/api/billing/webhook/route.ts` - Webhook SaSPay
- `package.json` - `typescript@~6.0.3`, scripts lint/build
- `next.config.ts` - Plugin next-intl, cacheComponents, partialPrefetching

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
