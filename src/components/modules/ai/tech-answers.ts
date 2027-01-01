/**
 * Réponses « technologie actuelle & future » de l'assistant IA des modules.
 * Ces réponses complètent l'analyse des données (answerFor) pour les questions
 * sur les capacités avancées : IA générative, BIM, énergie, coûts, conformité,
 * planification 4D, vision, jumeau numérique, IoT/AR.
 *
 * Le moteur reste déterministe (aucun appel réseau) : il décrit la méthode,
 * les livrables et le niveau d'intégration réel de REOS ONE.
 */

const DESIGN_KEYS = /design|bim|planning-master|planning-permits/;

export function answerTech(
  question: string,
  moduleKey: string,
  title: string,
  rowCount: number
): string | null {
  const q = question.toLowerCase();
  const isDesign = DESIGN_KEYS.test(moduleKey);

  if (/\b(technolog|tech|stack|outils?|logiciels?|ia actuelle|futur|roadmap|feuille de route)\b/.test(q)) {
    return [
      `🧭 Stack technologique — ${title}`,
      ``,
      `Aujourd'hui, REOS ONE combine : un moteur d'analyse local sur vos ${rowCount} enregistrements, une architecture ouverte API/webhooks, des visualisations 3D WebGL et cartographiques, et des connecteurs vers l'écosystème du bâtiment (IFC/BCF, Google Maps/Géoportail, comptabilité, paiement, stockage).`,
      ``,
      `Trajectoire 2026-2028 : agents IA multi-métiers, IA générative de conception (texte/esquisse → variantes puis Text-to-BIM), jumeau numérique cognitif connecté aux capteurs, WebGPU pour les maquettes massives, AR chantier et IA souveraine auto-hébergée.`,
      ``,
      `Onglet « Technologies » : chaque brique est étiquetée Intégré, Connecteur (clé API requise) ou Émergent (R&D).`,
    ].join("\n");
  }

  if (/(génératif|generative|agencement|variante|esquisse|plan d'architecte|text-to-bim|sketch)/.test(q)) {
    return [
      `✨ Conception générative — ${title}`,
      ``,
      `Méthode en 5 étapes :`,
      `1. Cadrage : programme, surfaces par typologie, contraintes PLU (emprise, hauteur, stationnement) et budget cible.`,
      `2. Génération : l'IA produit plusieurs variantes d'implantation, d'agencement et d'orientation (accès, lumière, flux).`,
      `3. Évaluation : chaque variante est notée sur la surface utile, les circulations, le coût, la performance énergétique et la conformité.`,
      `4. Arbitrage : l'architecte conserve la décision ; les variantes retenues sont transformées en plans et maquette IFC.`,
      `5. Itération : les retours (MOA, bureau d'études, permis) alimentent les versions suivantes.`,
      ``,
      `État REOS ONE : le référentiel de contraintes et les variantes sont structurés dans le module ; la génération graphique 2D/3D fine se branche via un moteur de CAO/IA (connecteur). Le livrable reste un dossier d'études tracé, versionné et exportable.`,
      `Technologies futures : Text/Sketch-to-BIM, agents de conception spécialisés, simulation lumière/vent/acoustique directement dans la maquette.`,
    ].join("\n");
  }

  if (/(conformité|plu|réglement|urbanisme|permis|accessibilité|incendie|sécurité)/.test(q)) {
    return [
      `⚖️ Contrôle réglementaire assisté — ${title}`,
      ``,
      `Vérifications automatisables : zonage et emprise au sol, hauteur, retraits, places de stationnement, espaces verts, accessibilité PMR, sécurité incendie, et cohérence des surfaces du dossier de permis.`,
      ``,
      `L'IA compare le projet aux règles extraites du PLU/PLUi et du code de la construction, produit une liste de contrôles avec statut Conforme / À justifier / Non conforme, et prépare les pièces manquantes (CERFA, plans, notices).`,
      ``,
      `Limite importante : l'IA assiste l'instruction mais ne se substitue pas à l'architecte, au bureau de contrôle ni au service urbanisme. Les règles locales et leurs évolutions doivent être confirmées via le Géoportail de l'Urbanisme et les services compétents.`,
      ``,
      `Intégration recommandée : connecteur GPU/PLU + base de règles réglementaires + export du dossier de permis.`,
    ].join("\n");
  }

  if (/(coût|cout|métré|metre|estim|budget|prix|quantitatif|dpfgf|dqgf|lot)/.test(q) && isDesign) {
    return [
      `💰 Économie de la construction & métrés — ${title}`,
      ``,
      `À partir de la maquette et des plans, l'IA structure le DPGF par lots (gros œuvre, fondations, CVC, électricité, lots de finition…), calcule les quantités (5D) et applique les ratios économiques régionaux.`,
      ``,
      `Livrables : cadre de décomposition par lots, estimations fourchettes (bas/médian/haut), détection des postes sous-estimés, comparaison avec les offres entreprises et suivi des engagements vs budget.`,
      ``,
      `Fiabilité : une estimation en phase Esquisse/APS reste indicative (±15-25 %) ; elle se resserre avec les études APD/PRO et les consultations. Les prix réels proviennent des devis et du module Achats.`,
      ``,
      `Connexions : BIM (IFC/nomenclatures), module Budget, Appels d'offres et Achats.`,
    ].join("\n");
  }

  if (/(énerg|energ|re2020|carbone|thermique|acv|environnement|dpe|gaz|climat)/.test(q)) {
    return [
      `🌱 Performance énergétique & carbone — ${title}`,
      ``,
      `L'IA pré-dimensionne les orientations, l'isolation, les vitrages, la ventilation et les systèmes, puis estime les besoins (chauffage, refroidissement, ECS, éclairage) et le confort d'été.`,
      ``,
      `Indicateurs suivis : Bbio, Cep, Cep,ges, émissions carbone (ACV matériaux + chantier), recours aux énergies renouvelables, et score de résilience climatique.`,
      ``,
      `Pour une conformité RE2020 officielle, les calculs doivent être validés par un bureau d'études thermique agréé avec un moteur réglementaire certifié. REOS ONE prépare les données (surfaces, matériaux, systèmes) et consolide les résultats.`,
      ``,
      `Futur : jumeau énergétique connecté aux compteurs et à la GTB pour mesurer l'écart conception / exploitation.`,
    ].join("\n");
  }

  if (/(clash|conflit|ifc|bim|maquette|revit|archicad|navis|solibri|bcf)/.test(q)) {
    return [
      `🧩 Coordination BIM & clashs — ${title}`,
      ``,
      `Workflow openBIM :`,
      `1. Chaque lot exporte une maquette IFC (architecture, structure, CVC, élec, plomberie).`,
      `2. La synthèse fusionne les modèles et détecte les clashs durs (géométrie) et mous (accès, maintenance).`,
      `3. Chaque interférence est transformée en ticket BCF avec vue, responsable et délai.`,
      `4. Les lots corrigent leurs maquettes ; l'IA priorise les clashs critiques (structurels, gaines, réservations).`,
      `5. Les versions sont archivées dans la GED avec visas.`,
      ``,
      `Dans REOS ONE, l'onglet 3D offre la visualisation et les couches métiers ; la détection fine et la fusion IFC complète passent par un connecteur (Autodesk ACC, Solibri, BIMcollab ou moteur IFC open-source).`,
    ].join("\n");
  }

  if (/(4d|phasage|planning|planification|gantt|chemin critique|délai|delai)/.test(q)) {
    return [
      `📅 Planification 4D — ${title}`,
      ``,
      `Le modèle 4D associe chaque élément BIM à une tâche du planning : terrassement, fondations, gros œuvre, réseaux, second œuvre, finitions, réception.`,
      ``,
      `L'IA vérifie la cohérence des enchaînements, identifie le chemin critique, simule l'impact d'un retard (météo, livraison, avenant) et propose des mesures de rattrapage (équipes, chevauchements, approvisionnements).`,
      ``,
      `Livrables : Gantt consolidé, phasage visuel de la maquette, alertes de dérive et comptes rendus d'avancement. Les données réelles d'avancement proviennent du module Chantier.`,
    ].join("\n");
  }

  if (/(vision|ocr|photo|scan|lidar|drone|photogramm|nuage de points|reconnaissance)/.test(q)) {
    return [
      `📷 Vision par ordinateur & capture terrain — ${title}`,
      ``,
      `Cas d'usage actuels : OCR des plans et CCTP, extraction des tableaux de surfaces, reconnaissance de symboles, géolocalisation de photos, comparaison de photos de chantier et détection d'équipements.`,
      ``,
      `Technologies de capture : photogrammétrie par drone, scan LiDAR (station ou mobile), et photos 360° ; le nuage de points est comparé à la maquette BIM (scan-to-BIM / contrôle d'avancement).`,
      ``,
      `Résultat : métrés vérifiés, écarts détectés automatiquement et preuves visuelles horodatées jointes aux réserves et situations de travaux.`,
    ].join("\n");
  }

  if (/(jumeau|iot|capteur|gtb|gtc|ar |réalité augmentée|vr |virtuel|maintenance prédictive)/.test(q)) {
    return [
      `🏙️ Jumeau numérique, IoT & XR — ${title}`,
      ``,
      `Après livraison, le BIM devient le jumeau d'exploitation : équipements, garanties, contrats de maintenance et capteurs (énergie, température, occupation, fuites, ascenseurs).`,
      ``,
      `L'IA détecte les dérives, déclenche les tickets de maintenance et prédit les pannes. La réalité augmentée superpose réseaux et équipements sur site ; la VR sert aux visites, à la formation et à la validation des aménagements.`,
      ``,
      `REOS ONE prépare ce passage par les modules Patrimoine, Maintenance et Documents ; les flux IoT et la visualisation XR se connectent via API/webhooks et des connecteurs spécialisés.`,
    ].join("\n");
  }

  if (/(automatis|workflow|tâche|tache|relance|livrable|export)/.test(q)) {
    return [
      `⚙️ Automatisation des livrables — ${title}`,
      ``,
      `Tâches automatisables : génération de comptes rendus, relances de pièces, création de tâches depuis une alerte, export CSV/PDF, mise à jour des statuts, notifications aux responsables et archivage GED.`,
      ``,
      `Chaque automatisation est décrite dans l'onglet « Automatisations » du module et s'active localement ; les exécutions réelles côté serveur passent par les webhooks et le moteur de workflows.`,
      ``,
      `Principe : l'IA propose et prépare ; un humain valide les actions à impact (engagement financier, contrat, conformité).`,
    ].join("\n");
  }

  return null;
}
