export type CatalogueSearchParams = {
  q?: string;
  country?: string;
  category?: string;
  verified?: string;
  view?: string;
};

export function buildCatalogueHref(
  current: CatalogueSearchParams,
  patch: Partial<CatalogueSearchParams> | "clear-filters" = {},
): string {
  let next: CatalogueSearchParams = { ...current };
  if (patch === "clear-filters") {
    next = { view: current.view };
  } else {
    Object.entries(patch).forEach(([k, v]) => {
      const key = k as keyof CatalogueSearchParams;
      if (v === undefined || v === "") delete next[key];
      else next[key] = v;
    });
  }
  const params = new URLSearchParams();
  if (next.q) params.set("q", next.q);
  if (next.country) params.set("country", next.country);
  if (next.category) params.set("category", next.category);
  if (next.verified === "true") params.set("verified", "true");
  if (next.view) params.set("view", next.view);
  const qs = params.toString();
  return qs ? `/catalogue?${qs}` : "/catalogue";
}

export function toggleCountryHref(current: CatalogueSearchParams, code: string): string {
  const on = current.country?.toUpperCase() === code.toUpperCase();
  return buildCatalogueHref(current, { country: on ? undefined : code });
}