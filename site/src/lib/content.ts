import fs from "node:fs";
import path from "node:path";
import type { Page } from "./types";
import manifest from "@/data/manifest.json";
import departmentsData from "@/data/departments.json";
import categoriesData from "@/data/categories.json";

const PAGES_DIR = path.join(process.cwd(), "src", "data", "pages");
const cache = new Map<string, Page>();

export function getAllSlugs(): string[] {
  return (manifest as { slugs: string[] }).slugs;
}

// Template title/meta cleanup (2026-12-30 SEO audit). Page JSON keeps the
// raw copy; these fixes apply at read time so every template, metadata and
// schema consumer sees the cleaned text.
function cleanTitle(s: string): string {
  return s
    .replace(/\(2026\)\s*\(2026\)/g, "(2026)") // "… (2026) (2026): …"
    .replace(/\b2026\s+(\(2026\b)/g, "$1") // "Best Webcams 2026 (2026 Buyer's Guide)"
    .replace(/\s+(?:in|of)\s+(\(2026\))/g, " $1"); // "… Knives in (2026): …"
}

function cleanMeta(s: string): string {
  // No ratings are published anywhere on the site, so "top-rated" in
  // templated meta descriptions is an unsubstantiated claim. Drop it.
  const cleaned = cleanTitle(s).replace(/\btop[- ]rated\s+/gi, "").replace(/\s{2,}/g, " ").trim();
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

export function getPage(slug: string): Page | null {
  if (cache.has(slug)) return cache.get(slug)!;
  const file = path.join(PAGES_DIR, `${slug}.json`);
  if (!fs.existsSync(file)) return null;
  const page = JSON.parse(fs.readFileSync(file, "utf8")) as Page;
  page.slug = slug;
  page.title = cleanTitle(page.title);
  page.h1 = cleanTitle(page.h1);
  page.metaDescription = cleanMeta(page.metaDescription);
  // Hub de-cannibalisation: a category hub whose slug has a matching
  // "best-<slug>" roundup guide must not also target "Best X (2026)…".
  // Retitle the hub to hub intent; the guide keeps the head term. Hubs
  // with no matching guide (incl. "best-*" category slugs, which are the
  // only target page) keep their existing title.
  if (page.type === "category" && !slug.startsWith("best-") && getAllSlugs().includes(`best-${slug}`)) {
    const catTitle = (categoriesData as CategoryMeta[]).find((c) => c.slug === slug)?.title;
    if (catTitle) {
      page.title = `${catTitle} Guides, Reviews & Comparisons`;
      page.h1 = page.title;
      page.metaDescription = `Browse ${catTitle.toLowerCase()} buying guides, reviews and comparisons from TopProductPick, with verified specs, strengths, limitations and owner reports.`;
    }
  }
  cache.set(slug, page);
  return page;
}

export function getAllPages(): Page[] {
  return getAllSlugs()
    .map((s) => getPage(s))
    .filter((p): p is Page => p !== null);
}

export function getPagesByCategory(category: string): Page[] {
  return getAllPages().filter((p) => p.category === category && p.type !== "category");
}

export const TYPE_LABEL: Record<string, string> = {
  department: "Department",
  category: "Category",
  roundup: "Best of",
  review: "Review",
  comparison: "Comparison",
  "buying-guide": "Buying guide",
  howto: "How-to",
  troubleshoot: "Troubleshooting",
  page: "About",
};


export type Department = { slug: string; title: string; short: string; icon: string; blurb: string };
export type CategoryMeta = { slug: string; title: string; department: string; icon: string; blurb: string; count: number };

export const departments = departmentsData as Department[];
export const categories = categoriesData as CategoryMeta[];

export function getDepartment(slug?: string) {
  return departments.find((d) => d.slug === slug) ?? null;
}

export function getCategoryMeta(slug?: string) {
  return categories.find((c) => c.slug === slug) ?? null;
}

export function getCategoriesByDepartment(dept: string) {
  return categories.filter((c) => c.department === dept);
}

// Department of any page: departments are themselves; categories look up categories.json; articles go through their category.
export function departmentOf(page: Page) {
  if (page.type === "department") return getDepartment(page.slug);
  if (page.type === "category") return getDepartment(getCategoryMeta(page.slug)?.department);
  return getDepartment(getCategoryMeta(page.category)?.department);
}
