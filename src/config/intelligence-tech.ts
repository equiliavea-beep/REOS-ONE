/**
 * Référentiel des technologies IA / BIM / Géospatial
 * actuelles (2026) et émergentes, présentées dans les onglets
 * « Assistant IA », « Vue 3D / BIM » et « Cartographie IA ».
 *
 * `maturity` indique le niveau d'intégration REOS ONE :
 * - native   : fonctionne dans la plateforme (moteur local / données du module)
 * - connector: brique prête à être branchée via API/clé (LLM, IFC, Google Maps…)
 * - emerging : veille / R&D — feuille de route technologique
 */

export type TechMaturity = "native" | "connector" | "emerging";

export interface TechItem {
  label: string;
  detail: string;
  maturity: TechMaturity;
}

export interface TechProfile {
  /** Technologies opérationnelles aujourd'hui dans REOS ONE ou par connecteur. */
  current: TechItem[];
  /** Technologies émergentes / future. */
  future: TechItem[];
  /** Questions suggérées spécifiques au module. */
  prompts: string[];
}

const AI_COMMON_CURRENT: TechItem[] = [
  {
    label: "Moteur d'analyse contextuelle",
    detail: "Lecture des enregistrements du module : statuts, montants, dates, risques, distribution.",
    maturity: "native",
  },
  {
    label: "Rapports & recommandations",
    detail: "Synthèses, détection de retards et d'anomalies, plans d'action exportables.",
    maturity: "native",
  },
  {
    label: "RAG projet (documents & plans)",
    detail: "Recherche augmentée dans CCTP, plans, contrats, comptes rendus et notes.",
    maturity: "connector",
  },
  {
    label: "LLM souverain / API",
    detail: "Branchement Mistral, OpenAI, Anthropic ou modèle open-weights auto-hébergé UE.",
    maturity: "connector",
  },
  {
    label: "Vision par ordinateur & OCR",
    detail: "Extraction de tableaux de surfaces, métrés, dates et clauses depuis plans/PDF/photos.",
    maturity: "connector",
  },
  {
    label: "Agents à outils (function calling)",
    detail: "L'agent crée des tâches, calcule des métrés, interroge le registre et déclenche des workflows.",
    maturity: "connector",
  },
];

const AI_COMMON_FUTURE: TechItem[] = [
  {
    label: "Agents IA multi-métiers",
    detail: "Architecte, économiste, OPC, QHSE, juriste et asset manager coordonnés sur un même dossier.",
    maturity: "emerging",
  },
  {
    label: "Jumeau numérique cognitif",
    detail: "L'IA raisonne sur le modèle BIM, les capteurs IoT et les données de gestion en continu.",
    maturity: "emerging",
  },
  {
    label: "IA agentique avec validation humaine",
    detail: "Exécution de bout en bout de processus (relances, avenants, réservations) sous contrôle.",
    maturity: "emerging",
  },
  {
    label: "Multimodal temps réel",
    detail: "Voix, photo chantier, vidéo et documents combinés dans la même conversation.",
    maturity: "emerging",
  },
  {
    label: "IA locale privée (on-device / on-prem)",
    detail: "Modèles open-weights exécutés dans le navigateur ou sur infrastructure UE pour données sensibles.",
    maturity: "emerging",
  },
];

const BIM_DESIGN_CURRENT: TechItem[] = [
  {
    label: "openBIM IFC 4.3 & BCF 3.0",
    detail: "Interopérabilité Revit, Archicad, Allplan, Tekla ; tickets de coordination BCF.",
    maturity: "connector",
  },
  {
    label: "Visualiseur 3D temps réel",
    detail: "Maquette volumétrique interactive dans le navigateur, sans plugin, avec couches métiers.",
    maturity: "native",
  },
  {
    label: "Détection de clashs & coordination",
    detail: "Structure / CVC / fluides / lots, priorisation des interférences et suivi des réserves.",
    maturity: "connector",
  },
  {
    label: "Métrés & quantités (5D)",
    detail: "Nomenclatures d'éléments, surfaces SHON/SDP, volumes et liaison aux coûts par lot.",
    maturity: "native",
  },
  {
    label: "Planification 4D",
    detail: "Association éléments / tâches / planning, chemin critique et simulation de phasage.",
    maturity: "connector",
  },
  {
    label: "CDE / GED projet",
    detail: "Versions, visas, diffusion et traçabilité des plans et documents d'études.",
    maturity: "native",
  },
  {
    label: "Scan-to-BIM & photogrammétrie",
    detail: "Nuages de points LiDAR et drones transformés en maquettes existantes.",
    maturity: "connector",
  },
];

const BIM_DESIGN_FUTURE: TechItem[] = [
  {
    label: "IA générative de conception",
    detail: "Texte ou esquisse → variantes d'agencement, de façades et de masse respectant le PLU.",
    maturity: "emerging",
  },
  {
    label: "Text/Sketch-to-BIM",
    detail: "Génération directe d'une maquette IFC structurée (murs, niveaux, lots) depuis une intention.",
    maturity: "emerging",
  },
  {
    label: "WebGPU & très grandes maquettes",
    detail: "Rendu de modèles fédérés multi-Go et nuages de points dans le navigateur.",
    maturity: "emerging",
  },
  {
    label: "Simulation physique & confort",
    detail: "Lumière naturelle, acoustique, ventilation, thermique et flux piétons simulés par IA.",
    maturity: "emerging",
  },
  {
    label: "RE2020, carbone & ACV",
    detail: "Analyse du cycle de vie des matériaux, empreinte carbone et confort d'été intégrés au modèle.",
    maturity: "emerging",
  },
  {
    label: "Jumeau opérationnel + IoT",
    detail: "GTB/GTC, capteurs et maintenance prédictive connectés au BIM après livraison.",
    maturity: "emerging",
  },
  {
    label: "AR/VR chantier & réception",
    detail: "Superposition de la maquette sur le site, OPR assistée et formation immersive.",
    maturity: "emerging",
  },
];

const MAP_DESIGN_CURRENT: TechItem[] = [
  {
    label: "Moteur spatial PostGIS",
    detail: "Requêtes surfaciques, tampons, distances, agrégations et contraintes géographiques.",
    maturity: "connector",
  },
  {
    label: "Cadastre & PCI (DGFiP)",
    detail: "Parcelles, contenances, propriétaires et références cadastrales.",
    maturity: "connector",
  },
  {
    label: "Géoportail de l'Urbanisme",
    detail: "PLU/PLUi, zones, emprise, hauteur, servitudes et prescriptions.",
    maturity: "connector",
  },
  {
    label: "Orthophoto & LiDAR HD (IGN)",
    detail: "Relief, pentes, hauteurs de végétation et modèles numériques de terrain.",
    maturity: "connector",
  },
  {
    label: "Couches interactives & analyse de risques",
    detail: "Zonage, voirie, réseaux, inondation, argiles, cavités et projets.",
    maturity: "native",
  },
];

const MAP_DESIGN_FUTURE: TechItem[] = [
  {
    label: "Jumeau territorial 3D",
    detail: "Fusion SIG, BIM, CityGML et 3D Tiles pour visualiser le quartier et le projet.",
    maturity: "emerging",
  },
  {
    label: "IA prédictive d'urbanisme",
    detail: "Constructibilité, valeur vénale, mutation des parcelles et pression foncière.",
    maturity: "emerging",
  },
  {
    label: "Génération de quartier assistée par IA",
    detail: "Esquisses d'aménagement, densité, mobilité et îlots de fraîcheur optimisés.",
    maturity: "emerging",
  },
  {
    label: "Solaire, climat & confort urbain",
    detail: "Ensoleillement des façades, ombres portées, vent et îlots de chaleur.",
    maturity: "emerging",
  },
  {
    label: "AR cadastrale sur site",
    detail: "Limites, réseaux et implantations superposés en réalité augmentée sur mobile.",
    maturity: "emerging",
  },
  {
    label: "Suivi chantier par satellite & drone",
    detail: "Comparaison d'orthomosaïques, avancement volumétrique et détection d'écarts.",
    maturity: "emerging",
  },
];

const DESIGN_PROMPTS = [
  "Propose 3 variantes d'agencement génératif",
  "Vérifie la conformité PLU et les surfaces",
  "Estime le coût par lots et les métrés",
  "Analyse la performance énergétique RE2020",
  "Explique les clashs BIM prioritaires",
  "Construit le phasage 4D des études",
];

const GENERIC_DESIGN_PROMPTS = [
  "Quelles technologies IA sont pertinentes pour ce module ?",
  "Produis une feuille de route d'intégration",
  "Quels livrables puis-je automatiser ?",
  "Analyse les risques et recommande des actions",
];

/**
 * Retourne le profil technologique d'un onglet.
 * `kind` = "ai" | "bim" | "map".
 */
export function getTechProfile(kind: "ai" | "bim" | "map", moduleKey: string): TechProfile {
  const isDesignFamily = /design|bim|planning|land|construction|site/.test(moduleKey);
  const isArchitecture = /design|bim|planning-master/.test(moduleKey);

  if (kind === "bim") {
    return {
      current: BIM_DESIGN_CURRENT,
      future: BIM_DESIGN_FUTURE,
      prompts: isArchitecture
        ? ["Explique le workflow IFC → clashs → BCF", "Quels livrables BIM pour un permis ?", "Comment passer en jumeau numérique ?"]
        : ["Quels apports du BIM pour ce module ?", "Comment connecter une maquette IFC ?"],
    };
  }

  if (kind === "map") {
    return {
      current: MAP_DESIGN_CURRENT,
      future: MAP_DESIGN_FUTURE,
      prompts: isArchitecture
        ? ["Analyse le contexte site et les accès", "Quelles contraintes PLU / sol / climat ?", "Simule l'ensoleillement du projet"]
        : ["Quelles données géospatiales utiliser ?", "Analyse les risques sur ce territoire"],
    };
  }

  // ai
  return {
    current: AI_COMMON_CURRENT,
    future: AI_COMMON_FUTURE,
    prompts: isDesignFamily ? DESIGN_PROMPTS.slice(0, 4) : GENERIC_DESIGN_PROMPTS,
  };
}

/** Prompts « capacités avancées » spécifiques au module (pour les chips de l'assistant). */
export function getModuleAdvancedPrompts(moduleKey: string): string[] {
  if (/design|bim/.test(moduleKey)) return DESIGN_PROMPTS;
  if (/land|zoning|parcels|acquisition/.test(moduleKey))
    return [
      "Évalue le potentiel constructible de la parcelle",
      "Lance une due diligence IA",
      "Analyse les servitudes et risques",
      "Estime la valeur par comparables",
    ];
  if (/construction|site|quality|procurement|tenders|contracts/.test(moduleKey))
    return [
      "Détecte les retards et dérives chantier",
      "Génère le compte rendu de chantier",
      "Analyse les non-conformités QHSE",
      "Compare les offres entreprises",
    ];
  if (/finance|invoice|budget|cash|tax|accounting/.test(moduleKey))
    return [
      "Analyse les écarts budget / réalisé",
      "Prévois la trésorerie à 13 semaines",
      "Détecte les factures en anomalie",
      "Optimise la fiscalité et la TVA",
    ];
  if (/sales|crm|reservation|marketing|delivery/.test(moduleKey))
    return [
      "Score et priorise les prospects",
      "Prévois les ventes et le CA",
      "Automatise les relances",
      "Analyse la satisfaction et le SAV",
    ];
  if (/management|lease|asset|maintenance|document|compliance/.test(moduleKey))
    return [
      "Prédis les interventions de maintenance",
      "Analyse la performance du patrimoine",
      "Vérifie la conformité documentaire",
      "Optimise les taux d'occupation",
    ];
  if (/analytics|admin/.test(moduleKey))
    return [
      "Génère le rapport exécutif",
      "Détecte les anomalies de données",
      "Propose des automatisations",
      "Analyse les accès et permissions",
    ];
  return GENERIC_DESIGN_PROMPTS;
}
