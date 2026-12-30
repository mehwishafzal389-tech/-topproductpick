// Duplicate pages 301 to the stronger page (see site/public/_redirects for
// the HTTP redirect; this map keeps internal links, canonicals and the
// sitemap pointing at the survivor). Keys are loser slugs, values winners.
//
// Consolidated 2026-12-30 (SEO audit, duplicate product reviews):
// - Jura E8 chrome variant -> generic Jura E8 review
// - Nespresso Essenza Mini long Breville slug -> short Essenza Mini review
// - Breville Bambino Plus product hub -> the editorial Bambino Plus review
//   (same ASIN B07JVD78TT; the review is the stronger page)
// - Roomba i3+ EVO "-overview" hub -> "-review" hub
// - Ecovacs Deebot N8 Pro+ "-overview" hub -> "-review" hub (same title,
//   variant ASIN; found in the live sitemap, same pattern as Roomba)
export const PAGE_REDIRECTS: Record<string, string> = {
  "jura-e8-chrome-automatic-espresso-machine-review": "jura-e8-automatic-espresso-machine-review",
  "nespresso-essenza-mini-original-espresso-machine-by-breville-review": "nespresso-essenza-mini-review",
  "breville-bambino-plus-espresso-machine": "breville-bambino-plus-review",
  "irobot-roomba-i3-evo-self-emptying-overview": "irobot-roomba-i3-evo-self-emptying-review",
  "ecovacs-deebot-n8-pro-overview": "ecovacs-deebot-n8-pro-review",
};

// Pages listed here as keys are left out of the sitemap and canonicalise to
// the stronger page. Redirected duplicates are exactly that set.
export const CANONICAL_OVERRIDES: Record<string, string> = { ...PAGE_REDIRECTS };

export function canonicalSlug(slug: string) {
  return CANONICAL_OVERRIDES[slug] ?? slug;
}
