import { COUNTRIES } from "./home-data";

const AVATAR_BY_CATEGORY: Record<string, { bg: string; fg: string }> = {
  calendrier: { bg: "#E2F1EA", fg: "#0E5A43" },
  religion: { bg: "#F1F4E8", fg: "#56702A" },
  administration: { bg: "#FDF5E3", fg: "#8A5E0A" },
  sante: { bg: "#FBEBDD", fg: "#9A4521" },
};

export function serverInitials(name: string): string {
  const parts = name.replace(/^sn-/, "").split(/[-_.]/);
  return (
    parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("")
      .slice(0, 2) || "MCP"
  );
}

export function serverAvatarStyle(category: string): { bg: string; fg: string } {
  return AVATAR_BY_CATEGORY[category] ?? { bg: "#EDF2FB", fg: "#2B4A86" };
}

export function countryMeta(code: string) {
  return COUNTRIES.find((c) => c.code.toUpperCase() === code.toUpperCase());
}

export function formatUpdatedAt(iso: string | null | undefined): string {
  if (!iso) return "date inconnue";
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "date inconnue";
  const days = Math.floor((Date.now() - then) / 86_400_000);
  if (days < 1) return "aujourd'hui";
  if (days === 1) return "il y a 1 jour";
  if (days < 7) return `il y a ${days} jours`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return weeks === 1 ? "il y a 1 semaine" : `il y a ${weeks} semaines`;
  const months = Math.floor(days / 30);
  if (months < 12) return months <= 1 ? "il y a 1 mois" : `il y a ${months} mois`;
  const years = Math.floor(days / 365);
  return years <= 1 ? "il y a 1 an" : `il y a ${years} ans`;
}
