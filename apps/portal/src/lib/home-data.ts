export const POPULAR_TAGS = [
  {
    name: "Jours fériés",
    q: "jours fériés",
    bg: "#E2F1EA",
    fg: "#0E5A43",
    icon: "M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z",
  },
  {
    name: "Pharmacies de garde",
    q: "pharmacie",
    bg: "#FBEBDD",
    fg: "#A24A22",
    icon: "M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z",
  },
  {
    name: "Heures de prière",
    q: "prière",
    bg: "#FCF2DC",
    fg: "#8A5E0A",
    icon: "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z",
  },
  {
    name: "Open data",
    q: "open data",
    bg: "#EDF2FB",
    fg: "#2B4A86",
    icon: "M4 20V10M10 20V4M16 20v-7M21 20H3",
  },
] as const;

export const THEMES = [
  {
    name: "Jours fériés et calendriers",
    q: "jours fériés",
    category: "calendrier",
    bg: "#EEF6F1",
    fg: "#0E5A43",
    icon: "M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z",
  },
  {
    name: "Santé et pharmacies",
    q: "pharmacie",
    category: "sante",
    bg: "#FBF1E8",
    fg: "#A24A22",
    icon: "M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z",
  },
  {
    name: "Démarches administratives",
    q: "démarches",
    category: "administration",
    bg: "#FDF5E3",
    fg: "#8A5E0A",
    icon: "M3 21h18M4 10h16M12 3l8 5H4zM6 10v8M10 10v8M14 10v8M18 10v8",
  },
  {
    name: "Statistiques publiques",
    q: "statistiques",
    bg: "#EEF3FB",
    fg: "#2B4A86",
    icon: "M4 20V10M10 20V4M16 20v-7M21 20H3",
  },
  {
    name: "Foi et heures de prière",
    q: "prière",
    category: "religion",
    bg: "#F1F4E8",
    fg: "#56702A",
    icon: "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z",
  },
  {
    name: "Agriculture et météo",
    q: "météo",
    bg: "#EEF6F1",
    fg: "#2E8A6A",
    icon: "M12 21V11M12 11c0-4 3-7 7-7 0 4-3 7-7 7zM12 14c0-3-2.5-5.5-6-5.5 0 3.5 2.5 5.5 6 5.5z",
  },
] as const;

export const COUNTRIES = [
  { name: "Sénégal", code: "SN", dir: "row" as const, s: ["#00853F", "#FDEF42", "#E31B23"], star: true, sf: "#00853F" },
  { name: "Côte d'Ivoire", code: "CI", dir: "row" as const, s: ["#F77F00", "#FFFFFF", "#009E60"], star: false },
  { name: "Nigeria", code: "NG", dir: "row" as const, s: ["#008751", "#FFFFFF", "#008751"], star: false },
  { name: "Ghana", code: "GH", dir: "column" as const, s: ["#CE1126", "#FCD116", "#006B3F"], star: true, sf: "#000000" },
  { name: "Mali", code: "ML", dir: "row" as const, s: ["#14B53A", "#FCD116", "#CE1126"], star: false },
  { name: "Cameroun", code: "CM", dir: "row" as const, s: ["#007A5E", "#CE1126", "#FCD116"], star: true, sf: "#FCD116" },
  { name: "Guinée", code: "GN", dir: "row" as const, s: ["#CE1126", "#FCD116", "#009460"], star: false },
  { name: "Maroc", code: "MA", dir: "row" as const, s: ["#C1272D"], star: true, sf: "none", ss: "#006233" },
];

export const STEPS = [
  {
    n: "1",
    color: "#0E5A43",
    title: "Chercher",
    text: "Par besoin, par pays ou par outil : l’index montre chaque fonction que le serveur expose, avant même de l’ouvrir.",
  },
  {
    n: "2",
    color: "#CF6A3D",
    title: "Essayer",
    text: "La sandbox lance de vrais appels en lecture seule dans le navigateur. Rien à installer, rien à configurer.",
  },
  {
    n: "3",
    color: "#B07A12",
    title: "Installer",
    text: "Une configuration prête pour Claude, Cursor, VS Code et ChatGPT, copiée ou ajoutée en un clic.",
  },
];

export const SCAN_CHECKS = [
  "Aucun secret dans le code",
  "Code analysé contre les failles connues",
  "Dépendances vérifiées",
  "Démarrage dans un conteneur isolé",
];

export const VERIFY_CHECKS = [
  "Code relu par un modérateur",
  "Identité de l’éditeur confirmée",
  "Outils conformes à leur description",
  "Valable pour cette version seulement",
];

export const WAYS = [
  {
    title: "Publier un serveur",
    text: "Connectez GitHub, donnez le dépôt et le commit : le scan démarre tout seul.",
    cta: "Publier",
    href: "/publier",
  },
  {
    title: "Relire et vérifier",
    text: "Rejoignez les modérateurs qui relisent le code et attribuent le badge Vérifié.",
    cta: "Devenir modérateur",
    href: "/docs",
  },
  {
    title: "Dire ce qui manque",
    text: "Un service public, une API, un jeu de données ? Votez pour les besoins de votre pays.",
    cta: "Voir les demandes",
    href: "/demandes",
  },
];

export const FOOTER_COLS = [
  { title: "PRODUIT", links: [
    { label: "Catalogue", href: "/catalogue" },
    { label: "Sandbox", href: "/catalogue" },
    { label: "CLI sunumcp", href: "/docs" },
  ]},
  { title: "COMMUNAUTÉ", links: [
    { label: "Publier", href: "/publier" },
    { label: "Demandes", href: "/demandes" },
    { label: "Modération", href: "/docs" },
    { label: "GitHub", href: "https://github.com" },
  ]},
  { title: "RESSOURCES", links: [
    { label: "Docs", href: "/docs" },
    { label: "Badges", href: "/docs" },
    { label: "Sécurité", href: "/docs" },
    { label: "API", href: "/docs" },
  ]},
];
