import { getPagesByCategory, TYPE_LABEL } from "@/lib/content";
import { guidePick, topOf } from "@/lib/toppicks";
import type { Page, PageType } from "@/lib/types";
import { GuideCardsGrid, TopPicksGrid } from "../TopPicks";
import { JsonLd, Sections } from "../ui";
import { ArticleHeader, articleSchema, PageCard } from "./shared";

const ORDER: PageType[] = ["roundup", "review", "comparison", "buying-guide", "howto", "troubleshoot"];
const HEADINGS: Partial<Record<PageType, string>> = {
  roundup: "Best-of lists",
  review: "Reviews",
  comparison: "Comparisons",
  "buying-guide": "Buying guides",
  howto: "How-to guides",
  troubleshoot: "Troubleshooting",
};

// Each section uses product cards (with "View on Amazon") where the page has a product photo,
// and plain text cards for the rest so nothing is left out.
function SectionCards({ type, pages }: { type: PageType; pages: Page[] }) {
  if (type === "roundup") {
    const picks = pages.map(topOf);
    const withCards = picks.filter((p): p is NonNullable<typeof p> => p !== null);
    const rest = pages.filter((_, i) => picks[i] === null);
    return (
      <>
        <TopPicksGrid picks={withCards} variant="list" />
        {rest.length > 0 && (
          <div className="grid" style={{ marginTop: 20 }}>
            {rest.map((p) => (
              <PageCard key={p.slug} page={p} />
            ))}
          </div>
        )}
      </>
    );
  }
  const guides = pages.map(guidePick);
  const withCards = guides.filter((g) => g.featured.length > 0);
  const rest = guides.filter((g) => g.featured.length === 0).map((g) => g.page);
  return (
    <>
      <GuideCardsGrid picks={withCards} />
      {rest.length > 0 && (
        <div className="grid" style={{ marginTop: 20 }}>
          {rest.map((p) => (
            <PageCard key={p.slug} page={p} />
          ))}
        </div>
      )}
    </>
  );
}

export function CategoryTemplate({ page }: { page: Page }) {
  const children = getPagesByCategory(page.slug);
  const catTitle = page.h1
    .replace(/\s+Guides, Reviews & Comparisons$/, "")
    .replace(/\s*\(\d{4}\).*$/, "")
    .replace(/^(Best)\s+/i, "");

  const faqs = [
    {
      q: `How do we select and rank the best ${catTitle} products?`,
      a: `Our editorial research desk evaluates every ${catTitle} based on manufacturer technical documentation, independent performance benchmarks, and real-world owner experiences. We never accept payment or sponsored product placements.`,
    },
    {
      q: `What should I consider first when shopping for ${catTitle}?`,
      a: `Focus first on matching core specifications to your personal space, workload, and usage frequency. Build materials, ease of maintenance, and reliable warranty support are key indicators of long-term satisfaction.`,
    },
    {
      q: `Where can I find in-depth comparisons and individual reviews?`,
      a: `Browse our curated buying guides and individual review pages above. Each guide features verified technical specifications, strengths, limitations, and direct links to check current pricing on Amazon.`,
    },
  ];

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="container">
      <div className="narrow">
        <ArticleHeader page={page} />
      </div>
      {ORDER.map((type) => {
        const list = children.filter((p) => p.type === type);
        if (!list.length) return null;
        return (
          <section key={type}>
            <h2>{HEADINGS[type] ?? TYPE_LABEL[type]}</h2>
            <SectionCards type={type} pages={list} />
          </section>
        );
      })}
      <div className="narrow">
        <Sections sections={page.data.sections} />

        <section className="product-detail-section" style={{ borderTop: "2px solid var(--line)", marginTop: "40px" }}>
          <h2>Frequently Asked Questions: {catTitle}</h2>
          <div className="faq">
            {faqs.map((f, i) => (
              <details key={i}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <p className="small" style={{ marginTop: "28px", color: "var(--ink-3)" }}>
          TopProductPick publishes independent buying research compiled from manufacturer manuals, verified technical specifications, and thousands of real owner reports. We never accept payment for product rankings.
        </p>

        <JsonLd data={[articleSchema(page), faqSchema]} />
      </div>
    </div>
  );
}
