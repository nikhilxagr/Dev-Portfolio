/* global process */

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.resolve(__dirname, "../public");

const walkFiles = async (dir) => {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const results = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await walkFiles(full)));
    } else {
      results.push(full);
    }
  }
  return results;
};

async function optimizeHeroPortrait() {
  const sourcePng = path.resolve(publicDir, "images/profile/nikhil-upload-hero.png");
  const out320 = path.resolve(publicDir, "images/profile/nikhil-upload-hero-320.webp");
  const out640 = path.resolve(publicDir, "images/profile/nikhil-upload-hero-640.webp");
  const outDefault = path.resolve(publicDir, "images/profile/nikhil-upload-hero.webp");

  await sharp(sourcePng)
    .resize(320, 320, { fit: "cover" })
    .webp({ quality: 82, effort: 6 })
    .toFile(out320);

  await sharp(sourcePng)
    .resize(640, 640, { fit: "cover" })
    .webp({ quality: 82, effort: 6 })
    .toFile(out640);

  await sharp(sourcePng)
    .resize(640, 640, { fit: "cover" })
    .webp({ quality: 82, effort: 6 })
    .toFile(outDefault);

  const [s320, s640, sDef] = await Promise.all([
    fs.stat(out320),
    fs.stat(out640),
    fs.stat(outDefault),
  ]);
  console.log(
    `[hero] 320w=${(s320.size / 1024).toFixed(1)}KB, 640w=${(s640.size / 1024).toFixed(1)}KB, default=${(sDef.size / 1024).toFixed(1)}KB`,
  );
}

async function optimizeLogo() {
  const logoPath = path.resolve(publicDir, "images/nikhil-ai-logo.png");
  const inputBuf = await fs.readFile(logoPath);
  const before = inputBuf.length;
  if (before > 30 * 1024) {
    const buf = await sharp(inputBuf)
      .resize(128, 128, { fit: "inside", withoutEnlargement: true })
      .png({ compressionLevel: 9, palette: true, quality: 85 })
      .toBuffer();
    if (buf.length < before) {
      await fs.writeFile(logoPath, buf);
      console.log(
        `[logo] nikhil-ai-logo.png: ${(before / 1024).toFixed(1)}KB -> ${(buf.length / 1024).toFixed(1)}KB`,
      );
    }
  }
}

async function optimizeFakeWebpAndOversizedAssets() {
  const dirs = [
    path.resolve(publicDir, "images/projects"),
    path.resolve(publicDir, "images/blogs"),
    path.resolve(publicDir, "images/journey"),
    path.resolve(publicDir, "journey"),
  ];

  let totalSaved = 0;

  for (const dir of dirs) {
    const files = await walkFiles(dir);
    for (const file of files) {
      const ext = path.extname(file).toLowerCase();
      if (![".webp", ".jpg", ".jpeg", ".png"].includes(ext)) continue;

      const inputBuf = await fs.readFile(file);
      const before = inputBuf.length;
      const meta = await sharp(inputBuf).metadata();

      const isFakeWebp = ext === ".webp" && meta.format !== "webp";
      const isTooWide = (meta.width || 0) > 1280 || (meta.height || 0) > 1280;
      const isTooHeavy =
        (ext === ".webp" && before > 110 * 1024) ||
        ((ext === ".jpg" || ext === ".jpeg") && before > 160 * 1024) ||
        (ext === ".png" && before > 350 * 1024 && !file.includes("projects"));

      if (!isFakeWebp && !isTooHeavy) continue;

      let pipeline = sharp(inputBuf).rotate();
      if (isTooWide) {
        pipeline = pipeline.resize(1280, 1280, {
          fit: "inside",
          withoutEnlargement: true,
        });
      }

      let outBuf;
      if (ext === ".webp") {
        outBuf = await pipeline.webp({ quality: 82, effort: 6 }).toBuffer();
      } else if (ext === ".jpg" || ext === ".jpeg") {
        outBuf = await pipeline
          .jpeg({ quality: 80, mozjpeg: true, progressive: true })
          .toBuffer();
      } else {
        outBuf = await pipeline
          .png({ compressionLevel: 9, palette: true, quality: 85 })
          .toBuffer();
      }

      if (isFakeWebp || outBuf.length < before * 0.9) {
        await fs.writeFile(file, outBuf);
        const saved = before - outBuf.length;
        totalSaved += saved;
        console.log(
          `[opt] ${path.relative(publicDir, file)}: ${(before / 1024).toFixed(1)}KB -> ${(outBuf.length / 1024).toFixed(1)}KB`,
        );
      }
    }
  }

  console.log(`[total] Saved ${(totalSaved / (1024 * 1024)).toFixed(2)} MB across project/blog/journey assets.`);
}

async function run() {
  await optimizeHeroPortrait();
  await optimizeLogo();
  await optimizeFakeWebpAndOversizedAssets();
}

run().catch((err) => {
  console.error("Image optimization failed:", err);
  process.exit(1);
});
