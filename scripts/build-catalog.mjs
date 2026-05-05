#!/usr/bin/env node
/**
 * build-catalog.mjs
 *
 * Reads every PDF in ./catalogs/, renders each page as a compressed JPG
 * into ./images/products/{category}/{page}.jpg, and writes a manifest at
 * ./js/products.json consumed by the dynamic gallery on the site.
 *
 * Run:   npm run build:catalog
 */

import { pdf } from "pdf-to-img";
import sharp from "sharp";
import { readdir, mkdir, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CATALOGS_DIR = path.join(ROOT, "catalogs");
const OUT_IMAGES = path.join(ROOT, "images", "products");
const OUT_MANIFEST = path.join(ROOT, "js", "products.json");

const TARGET_WIDTH = 1200;
const JPG_QUALITY = 78;
const RENDER_SCALE = 2; // PDF.js render scale — 2x gives enough detail before downscale

// Per-catalog page exclusions (1-indexed). Populate after a visual review.
// Example: "RINGS-70 N": [1, 70]  — skip cover + back page
const EXCLUDE_PAGES = {};

// Infer category (earrings | rings | necklace | bracelet) from filename
function categoryOf(filename) {
  const n = filename.toLowerCase();
  if (n.startsWith("earring")) return "earrings";
  if (n.startsWith("ring")) return "rings";
  if (n.startsWith("necklace")) return "necklace";
  if (n.startsWith("bracelet")) return "bracelet";
  if (n.startsWith("bangle")) return "bangles";
  if (n.startsWith("pendant")) return "pendants";
  return "other";
}

function catalogKeyOf(filename) {
  // "EARRINGS-46 N.pdf" -> "EARRINGS-46"
  return filename.replace(/\.pdf$/i, "").replace(/\s+N$/i, "").trim();
}

async function processPdf(pdfPath, filename, manifest) {
  const category = categoryOf(filename);
  const catalogKey = catalogKeyOf(filename);
  const outDir = path.join(OUT_IMAGES, category);
  await mkdir(outDir, { recursive: true });

  const skip = new Set(EXCLUDE_PAGES[catalogKey] ?? []);

  const doc = await pdf(pdfPath, { scale: RENDER_SCALE });
  const total = doc.length;
  process.stdout.write(`\n${filename}  (${total} pages)\n`);

  let pageNum = 0;
  for await (const pngBuffer of doc) {
    pageNum += 1;
    if (skip.has(pageNum)) {
      process.stdout.write(`  ${pageNum}/${total}  skipped\n`);
      continue;
    }

    const safeKey = catalogKey.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
    const outName = `${safeKey}-p${String(pageNum).padStart(3, "0")}.jpg`;
    const outPath = path.join(outDir, outName);

    await sharp(pngBuffer)
      .resize({ width: TARGET_WIDTH, withoutEnlargement: true })
      .flatten({ background: "#ffffff" }) // drop alpha on any transparent PDFs
      .jpeg({ quality: JPG_QUALITY, mozjpeg: true })
      .toFile(outPath);

    manifest.push({
      id: `${safeKey}-p${pageNum}`,
      category,
      catalog: catalogKey,
      page: pageNum,
      image: path.relative(ROOT, outPath).split(path.sep).join("/"),
    });

    if (pageNum % 10 === 0 || pageNum === total) {
      process.stdout.write(`  ${pageNum}/${total}\n`);
    }
  }
}

async function main() {
  if (!existsSync(CATALOGS_DIR)) {
    throw new Error(`No catalogs/ directory at ${CATALOGS_DIR}`);
  }

  // Wipe previous output so renames / removals propagate cleanly
  if (existsSync(OUT_IMAGES)) {
    await rm(OUT_IMAGES, { recursive: true, force: true });
  }
  await mkdir(OUT_IMAGES, { recursive: true });

  const files = (await readdir(CATALOGS_DIR))
    .filter((f) => f.toLowerCase().endsWith(".pdf"))
    .sort();

  if (files.length === 0) {
    throw new Error("No PDFs found in catalogs/.");
  }

  const manifest = [];
  const t0 = Date.now();

  for (const file of files) {
    await processPdf(path.join(CATALOGS_DIR, file), file, manifest);
  }

  // Sort manifest for stable output: category → catalog → page
  manifest.sort((a, b) => {
    if (a.category !== b.category) return a.category.localeCompare(b.category);
    if (a.catalog !== b.catalog) return a.catalog.localeCompare(b.catalog);
    return a.page - b.page;
  });

  await writeFile(OUT_MANIFEST, JSON.stringify(manifest, null, 2));

  const byCat = manifest.reduce((acc, p) => {
    acc[p.category] = (acc[p.category] ?? 0) + 1;
    return acc;
  }, {});

  const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
  process.stdout.write(`\n✓ Built ${manifest.length} products in ${elapsed}s\n`);
  for (const [cat, n] of Object.entries(byCat)) {
    process.stdout.write(`    ${cat.padEnd(10)} ${n}\n`);
  }
  process.stdout.write(`  Manifest: ${path.relative(ROOT, OUT_MANIFEST)}\n`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
