import Link from "next/link";
import { hubSlugFor } from "@/lib/products";
import { absoluteUrl } from "@/lib/site";
import { slugify } from "@/lib/slug";
import type { Page, Product } from "@/lib/types";
import { Disclosure, JsonLd, ProductCard, Sections } from "../ui";
import { ArticleHeader, articleSchema, Related } from "./shared";

export function RoundupTemplate({ page }: { page: Page }) {
  const products = page.data.products ?? [];
  const topic = page.h1
    .replace(/\s*\(\d{4}\).*$/, "")
    .replace(/^(Best|\d+\s+Best)\s+/i, "")
    .trim();

  // Highlighted Top Picks
  const topPick: Product | undefined = products[0];
  const valuePick: Product | undefined =
    products.find(
      (p, i) =>
        i > 0 &&
        (/budget|value|affordable|cheap/i.test(p.bestFor || "") ||
          /budget|value/i.test(p.badge || ""))
    ) || (products.length > 1 ? products[1] : undefined);

  const upgradePick: Product | undefined =
    products.find(
      (p, i) =>
        i > 0 &&
        p !== valuePick &&
        (/upgrade|premium|pro|heavy|advanced/i.test(p.bestFor || "") ||
          /upgrade|premium/i.test(p.badge || ""))
    ) || (products.length > 2 && products[2] !== valuePick ? products[2] : undefined);

  // Schema ItemList
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: page.h1,
    numberOfItems: products.length,
    itemListElement: products.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: p.name,
      // Internal review/hub URL, not Amazon: keeps the structured-data
      // signal on-site (hubSlugFor resolves duplicate products to the
      // surviving review slug).
      url: absoluteUrl(`/${hubSlugFor(p) ?? page.slug}`),
    })),
  };

  // Structured FAQs
  const dynamicFaqs = [
    {
      q: `What is the best overall ${topic} to buy in 2026?`,
      a: topPick
        ? `Based on our comprehensive research across manufacturer specifications, owner reports, and independent benchmarks, the ${topPick.name} ranks as our #1 overall recommendation. It combines ${topPick.strengths[0] ? topPick.strengths[0].toLowerCase() : "solid performance"} with trusted reliability.`
        : `Our top recommendations are ranked above based on real-world reliability, verified specifications, and long-term owner feedback.`,
    },
    {
      q: `How do we research and evaluate products for this guide?`,
      a: `We compare products based on four strict criteria: performance and core capabilities, build quality and materials, ease of maintenance, and price-to-value ratio. We never accept paid placements, free promotional samples, or manufacturer sponsorships.`,
    },
    {
      q: `Is it worth spending extra for a premium ${topic}?`,
      a: upgradePick
        ? `A premium model like the ${upgradePick.name} is worthwhile if you require commercial-grade durability, specialized features, or heavier daily usage. However, for most buyers, our top pick or best value option delivers excellent everyday performance at a lower cost.`
        : `Higher-end models often offer superior materials and longer warranties, but mainstream models typically provide the best balance of price and utility for most homes.`,
    },
    {
      q: `Where can I verify live stock, discounts, and customer ratings?`,
      a: `Pricing, bundle deals, and stock availability change frequently. You can check current pricing, authentic customer reviews, and Prime shipping options directly on the official Amazon product pages linked in this review.`,
    },
  ];

  const faqs = page.data.faqs && page.data.faqs.length > 0 ? page.data.faqs : dynamicFaqs;

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.a,
      },
    })),
  };

  return (
    <article className="container narrow">
      <ArticleHeader page={page}>
        <Disclosure />
      </ArticleHeader>

      {/* Top 3 Picks Podium Summary */}
      {products.length > 0 && (
        <section aria-labelledby="top-picks-podium">
          <h2 id="top-picks-podium" style={{ fontSize: "1.3rem", marginBottom: "8px" }}>
            Top Recommendations At a Glance
          </h2>
          <div className="podium-grid">
            {topPick && (
              <div className="podium-card podium-card-top">
                <span className="podium-badge">🏆 #1 Top Pick</span>
                <h3 className="podium-title">{topPick.name}</h3>
                <p className="podium-bestfor">
                  <strong>Best for:</strong> {topPick.bestFor || "Overall performance"}
                </p>
                <a href={`#${slugify(topPick.name)}`} className="podium-link">
                  View full breakdown &rarr;
                </a>
              </div>
            )}

            {valuePick && (
              <div className="podium-card">
                <span className="podium-badge" style={{ color: "var(--brand-ink)" }}>
                  💎 Best Value Pick
                </span>
                <h3 className="podium-title">{valuePick.name}</h3>
                <p className="podium-bestfor">
                  <strong>Best for:</strong> {valuePick.bestFor || "Budget-conscious buyers"}
                </p>
                <a href={`#${slugify(valuePick.name)}`} className="podium-link">
                  View full breakdown &rarr;
                </a>
              </div>
            )}

            {upgradePick && (
              <div className="podium-card">
                <span className="podium-badge" style={{ color: "var(--brand-ink)" }}>
                  ⚡ Upgrade / Specialist
                </span>
                <h3 className="podium-title">{upgradePick.name}</h3>
                <p className="podium-bestfor">
                  <strong>Best for:</strong> {upgradePick.bestFor || "Demanding users"}
                </p>
                <a href={`#${slugify(upgradePick.name)}`} className="podium-link">
                  View full breakdown &rarr;
                </a>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Quick Picks Table */}
      <h2 id="quick-picks">Complete Comparison &amp; Rankings</h2>
      <div className="table-wrap">
        <table className="picks">
          <thead>
            <tr>
              <th scope="col">Rank &amp; Product</th>
              <th scope="col">Ideal Use Case</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p, i) => (
              <tr key={p.name}>
                <th scope="row">
                  <a href={`#${slugify(p.name)}`}>
                    {i + 1}. {p.name}
                  </a>
                  {p.badge && (
                    <>
                      <br />
                      <span className="small">{p.badge}</span>
                    </>
                  )}
                </th>
                <td>{p.bestFor}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* In-Depth Product Cards */}
      <section style={{ margin: "36px 0 20px" }}>
        <h2 style={{ marginBottom: "20px" }}>Detailed Product Evaluations</h2>
        {products.map((p, i) => {
          const hub = hubSlugFor(p);
          return (
            <ProductCard
              key={p.name}
              product={p}
              rank={i + 1}
              id={slugify(p.name)}
              hubHref={hub ? `/${hub}` : null}
            />
          );
        })}
      </section>

      {/* Expert Buyer's Guide: 4 Evaluation Pillars */}
      <section className="product-detail-section" style={{ borderTop: "2px solid var(--line)" }}>
        <h2>Buyer&apos;s Guide: How to Choose the Right {topic}</h2>
        <p className="lede" style={{ fontSize: "1.05rem" }}>
          Choosing the best model comes down to matching technical capabilities with your
          intended usage. Here are the four key evaluation factors our research team focuses on:
        </p>

        <div className="guide-grid">
          <div className="guide-pillar">
            <h4>⚙️ 1. Performance &amp; Capacity</h4>
            <p>
              Check primary output ratings, motor strength, or core capacity specifications. A model
              with adequate headroom delivers smoother operation and handles demanding tasks without
              unnecessary strain.
            </p>
          </div>
          <div className="guide-pillar">
            <h4>🛡️ 2. Build Quality &amp; Materials</h4>
            <p>
              Look for sturdy housings, reinforced joints, and heat-resistant or corrosion-resistant
              components. High-grade materials significantly reduce the risk of premature failure.
            </p>
          </div>
          <div className="guide-pillar">
            <h4>🧼 3. Everyday Ease of Use &amp; Upkeep</h4>
            <p>
              Intuitive controls, accessible components, and simple cleaning procedures make a huge
              difference in long-term owner satisfaction. Complex maintenance often leads to neglect.
            </p>
          </div>
          <div className="guide-pillar">
            <h4>🏷️ 4. Long-Term Value &amp; Warranty</h4>
            <p>
              Consider the total cost of ownership including consumables, replacement parts, and
              manufacturer warranty support rather than just the upfront retail price.
            </p>
          </div>
        </div>
      </section>

      {/* Decision Matrix: Who Should Buy What */}
      {topPick && (
        <section className="decision-box">
          <h3>Decision Checklist: Which Pick Should You Choose?</h3>
          <ul className="decision-list">
            <li>
              <strong>Choose the {topPick.name}</strong> if you want our highest-rated overall
              performer with the best balance of features, reliability, and positive owner feedback.
            </li>
            {valuePick && (
              <li>
                <strong>Choose the {valuePick.name}</strong> if you want to maximize value and keep
                costs reasonable while securing essential core capabilities.
              </li>
            )}
            {upgradePick && (
              <li>
                <strong>Choose the {upgradePick.name}</strong> if you have specialized requirements,
                prioritize premium materials, or plan heavy frequent usage.
              </li>
            )}
          </ul>
        </section>
      )}

      {/* How We Chose Section */}
      {page.data.howWeChose && (
        <div className="box">
          <h2>How We Evaluated</h2>
          <ul>
            {page.data.howWeChose.map((h, i) => (
              <li key={i}>{h}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Custom Sections if any */}
      <Sections sections={page.data.sections} />

      {/* Frequently Asked Questions */}
      <section className="product-detail-section">
        <h2>Frequently Asked Questions</h2>
        <div className="faq">
          {faqs.map((f, i) => (
            <details key={i}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Editorial Standards Notice */}
      <p className="small" style={{ marginTop: "28px", color: "var(--ink-3)" }}>
        TopProductPick publishes independent buying research compiled from manufacturer manuals,
        verified technical specifications, independent lab reports, and thousands of real owner
        experiences. We never accept payment, sponsorship, or free products for placements.
      </p>

      {/* Related Buying Guides */}
      <Related slugs={page.related} />

      {/* Structured Data */}
      <JsonLd data={[articleSchema(page), itemList, faqSchema]} />
    </article>
  );
}
