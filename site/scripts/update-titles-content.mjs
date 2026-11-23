import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const pagesDir = path.join(rootDir, "src", "data", "pages");

function cleanTitle(t, slug, type) {
  let cleaned = t.trim().replace(/\b(2024|2025)\b/g, "2026");

  // Clean 'Our Top Pick: X of 2026'
  let m = cleaned.match(/^Our Top Pick:\s*(.*?)\s+of\s+2026$/i);
  if (m) return `Best ${m[1]} (2026): Top Rated Picks & Buyer's Guide`;

  // Clean 'Our Top Pick: X in 2026, ...'
  m = cleaned.match(/^Our Top Pick:\s*(.*?)\s+in\s+2026,\s*(.*)$/i);
  if (m) return `Best ${m[1]} (2026): ${m[2]}`;

  // Clean 'Our Top Pick: X'
  m = cleaned.match(/^Our Top Pick:\s*(.*?)$/i);
  if (m) return `Best ${m[1]} (2026 Buyer's Guide)`;

  // Clean 'The X Best Y 2026' or 'The X Best Y'
  m = cleaned.match(/^The\s+(\d+)\s+Best\s+(.*?)(?:\s+2026)?$/i);
  if (m) return `${m[1]} Best ${m[2]} (2026): Top Rated Picks & Reviews`;

  // Clean 'X Best Y in 2026, Z'
  m = cleaned.match(/^(\d+)\s+Best\s+(.*?)\s+in\s+2026,\s*(.*)$/i);
  if (m) return `${m[1]} Best ${m[2]} (2026): ${m[3]}`;

  if (type === "category") {
    const base = cleaned.replace(/:\s*Best Picks.*$/i, "").replace(/\s+2026$/i, "");
    return `Best ${base} (2026): Reviews, Comparisons & Buying Guides`;
  }

  if (type === "department") {
    const base = cleaned.replace(/:\s*Best Picks.*$/i, "").replace(/\s+2026$/i, "");
    return `${base} (2026): Top Rated Buying Guides & Reviews`;
  }

  if (type === "roundup" && !cleaned.includes("2026")) {
    return `${cleaned} (2026 Top Picks & Guide)`;
  }

  return cleaned;
}

function cleanMeta(p) {
  const topic = p.h1.replace(/\s*\(\d{4}\).*$/, "").replace(/^(Best|\d+\s+Best)\s+/i, "");
  if (p.type === "roundup") {
    return `Looking for the best ${topic.toLowerCase()} in 2026? Compare top-rated models, verified specs, pros, cons, and owner reports to pick the right choice for your needs.`;
  }
  if (p.type === "category") {
    return `Explore top-rated ${topic.toLowerCase()} reviews, buying guides, and verified product comparisons researched by TopProductPick experts for 2026.`;
  }
  return p.metaDescription;
}

const files = fs.readdirSync(pagesDir).filter((f) => f.endsWith(".json"));
let updatedCount = 0;

for (const file of files) {
  const filePath = path.join(pagesDir, file);
  const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
  const slug = file.replace(/\.json$/, "");

  // Skip static utility pages like about, terms, contact
  if (data.type === "page") continue;

  const oldTitle = data.title;
  const newTitle = cleanTitle(data.title, slug, data.type);
  const newMeta = cleanMeta({ ...data, h1: newTitle });

  let changed = false;
  if (newTitle !== oldTitle) {
    data.title = newTitle;
    data.h1 = newTitle;
    changed = true;
  }

  if (newMeta && newMeta !== data.metaDescription && data.type !== "page") {
    data.metaDescription = newMeta;
    changed = true;
  }

  // Ensure updatedAt is current
  data.updatedAt = "2026-11-23";

  if (changed) {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + "\n");
    updatedCount++;
  }
}

console.log(`Updated ${updatedCount} page JSON files successfully.`);
