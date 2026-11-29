/* global Buffer, process */

import sharp from "sharp";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.resolve(__dirname, "../public");
const sourceImage = path.resolve(publicDir, "images/profile/nikhil-upload-hero.png");
const outputPath = path.resolve(publicDir, "images/og-preview-card.png");

const WIDTH = 1200;
const HEIGHT = 630;
const AVATAR_SIZE = 328;
const AVATAR_RADIUS = AVATAR_SIZE / 2;
const AVATAR_LEFT = 790;
const AVATAR_TOP = 166;

const buildGridLines = () => {
  const lines = [];
  for (let x = 0; x <= WIDTH; x += 48) {
    lines.push(`<line x1="${x}" y1="0" x2="${x}" y2="${HEIGHT}" stroke="rgba(255,255,255,0.032)" stroke-width="1" />`);
  }
  for (let y = 0; y <= HEIGHT; y += 48) {
    lines.push(`<line x1="0" y1="${y}" x2="${WIDTH}" y2="${y}" stroke="rgba(255,255,255,0.032)" stroke-width="1" />`);
  }
  return lines.join("");
};

async function run() {
  console.log("Generating 1200x630 Open Graph preview card...");

  const croppedPortrait = await sharp(sourceImage)
    .extract({ left: 60, top: 0, width: 880, height: 880 })
    .resize(AVATAR_SIZE, AVATAR_SIZE, { fit: "cover", position: "top" })
    .toBuffer();

  const circleMask = Buffer.from(`
    <svg width="${AVATAR_SIZE}" height="${AVATAR_SIZE}" xmlns="http://www.w3.org/2000/svg">
      <circle cx="${AVATAR_RADIUS}" cy="${AVATAR_RADIUS}" r="${AVATAR_RADIUS}" fill="white" />
    </svg>
  `);

  const circularAvatar = await sharp(croppedPortrait)
    .composite([{ input: circleMask, blend: "dest-in" }])
    .png()
    .toBuffer();

  const navItems = ["Home", "About", "Skills", "Projects", "Experiments", "Journey", "Blog", "Services", "Contact"];
  const navXml = navItems
    .map((label, idx) => {
      const x = 228 + idx * 72;
      const isHome = idx === 0;
      return isHome
        ? `<rect x="${x - 24}" y="18" width="52" height="24" rx="6" fill="#171b26" />
           <text x="${x + 2}" y="34" text-anchor="middle" fill="#eef0f5" font-family="Segoe UI, Arial, sans-serif" font-size="11.5" font-weight="600">${label}</text>`
        : `<text x="${x + 4}" y="34" text-anchor="middle" fill="#8b92a5" font-family="Segoe UI, Arial, sans-serif" font-size="11.5" font-weight="500">${label}</text>`;
    })
    .join("");

  const backgroundSvg = Buffer.from(`
    <svg width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="topGlow" cx="79%" cy="52%" r="54%">
          <stop offset="0%" stop-color="#10b981" stop-opacity="0.14" />
          <stop offset="62%" stop-color="#090a0f" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="cardBorder" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="rgba(255,255,255,0.16)" />
          <stop offset="50%" stop-color="rgba(16,185,129,0.28)" />
          <stop offset="100%" stop-color="rgba(255,255,255,0.08)" />
        </linearGradient>
      </defs>

      <!-- Ink Base Canvas -->
      <rect width="${WIDTH}" height="${HEIGHT}" fill="#090a0f" />
      <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#topGlow)" />

      <!-- Grid overlay -->
      ${buildGridLines()}

      <!-- Top Navbar Replica -->
      <rect x="0" y="0" width="${WIDTH}" height="60" fill="#090a0f" opacity="0.92" />
      <line x1="0" y1="60" x2="${WIDTH}" y2="60" stroke="rgba(255,255,255,0.08)" stroke-width="1" />
      <text x="72" y="36" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="17" font-weight="700">Nikhil</text>
      ${navXml}
      <rect x="936" y="17" width="84" height="26" rx="7" fill="#11141c" stroke="rgba(255,255,255,0.10)" />
      <text x="978" y="34" text-anchor="middle" fill="#8b92a5" font-family="Segoe UI, Arial, sans-serif" font-size="11.5" font-weight="500">Search</text>
      <rect x="1032" y="17" width="96" height="26" rx="7" fill="#10b981" />
      <text x="1080" y="34" text-anchor="middle" fill="#052e16" font-family="Segoe UI, Arial, sans-serif" font-size="11.5" font-weight="700">Resume</text>

      <!-- Welcome pill -->
      <rect x="72" y="96" width="218" height="30" rx="15" fill="#11141c" stroke="rgba(255,255,255,0.12)" />
      <circle cx="92" cy="111" r="4" fill="#10b981" />
      <text x="105" y="116" fill="#cbd5e1" font-family="Segoe UI, Arial, sans-serif" font-size="13.5" font-weight="500">Welcome to my portfolio</text>

      <!-- Hero Name -->
      <text x="72" y="198" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="72" font-weight="800" letter-spacing="-1.8">Nikhil</text>
      <text x="72" y="274" fill="#10b981" font-family="Segoe UI, Arial, sans-serif" font-size="72" font-weight="800" letter-spacing="-1.8">Agrahari</text>

      <!-- Subtitle -->
      <text x="72" y="320" fill="#a3a9b8" font-family="Segoe UI, Arial, sans-serif" font-size="21" font-weight="500">Full-Stack Developer &amp; Security Researcher</text>

      <!-- Tech / Role Chips -->
      <rect x="72" y="344" width="96" height="32" rx="8" fill="#11141c" stroke="rgba(255,255,255,0.12)" />
      <text x="120" y="365" text-anchor="middle" fill="#e2e8f0" font-family="Segoe UI, Arial, sans-serif" font-size="13.5" font-weight="600">Python</text>

      <rect x="178" y="344" width="110" height="32" rx="8" fill="#11141c" stroke="rgba(255,255,255,0.12)" />
      <text x="233" y="365" text-anchor="middle" fill="#e2e8f0" font-family="Segoe UI, Arial, sans-serif" font-size="13.5" font-weight="600">Full Stack</text>

      <rect x="298" y="344" width="124" height="32" rx="8" fill="#11141c" stroke="rgba(255,255,255,0.12)" />
      <text x="360" y="365" text-anchor="middle" fill="#e2e8f0" font-family="Segoe UI, Arial, sans-serif" font-size="13.5" font-weight="600">SOC Analyst</text>

      <!-- Education / Location -->
      <text x="72" y="406" fill="#94a3b8" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="500">BCA at BBDU Lucknow, India</text>

      <!-- Availability badge -->
      <rect x="72" y="426" width="268" height="32" rx="16" fill="rgba(16,185,129,0.10)" stroke="rgba(16,185,129,0.38)" />
      <circle cx="92" cy="442" r="4" fill="#10b981" />
      <text x="105" y="447" fill="#6ee7b7" font-family="Segoe UI, Arial, sans-serif" font-size="13.5" font-weight="600">Open for Internships &amp; Freelance</text>

      <!-- Action Strip -->
      <rect x="72" y="480" width="144" height="38" rx="9" fill="#10b981" />
      <text x="144" y="504" text-anchor="middle" fill="#052e16" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="700">Book Service →</text>

      <rect x="228" y="480" width="144" height="38" rx="9" fill="#11141c" stroke="rgba(255,255,255,0.14)" />
      <text x="300" y="504" text-anchor="middle" fill="#eef0f5" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="600">View Projects →</text>

      <rect x="384" y="480" width="136" height="38" rx="9" fill="#11141c" stroke="rgba(255,255,255,0.14)" />
      <text x="452" y="504" text-anchor="middle" fill="#eef0f5" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="600">Contact Me</text>

      <!-- Mini Social Buttons Row -->
      <rect x="72" y="538" width="34" height="34" rx="8" fill="#11141c" stroke="rgba(255,255,255,0.10)" />
      <text x="89" y="560" text-anchor="middle" fill="#cbd5e1" font-family="Consolas, monospace" font-size="12" font-weight="700">GH</text>

      <rect x="114" y="538" width="34" height="34" rx="8" fill="#11141c" stroke="rgba(255,255,255,0.10)" />
      <text x="131" y="560" text-anchor="middle" fill="#38bdf8" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700">in</text>

      <rect x="156" y="538" width="34" height="34" rx="8" fill="#11141c" stroke="rgba(255,255,255,0.10)" />
      <text x="173" y="560" text-anchor="middle" fill="#10b981" font-family="Segoe UI, Arial, sans-serif" font-size="11.5" font-weight="700">WA</text>

      <rect x="198" y="538" width="34" height="34" rx="8" fill="#11141c" stroke="rgba(255,255,255,0.10)" />
      <text x="215" y="560" text-anchor="middle" fill="#f472b6" font-family="Segoe UI, Arial, sans-serif" font-size="11.5" font-weight="700">IG</text>

      <!-- Bottom-right Ask floating badge -->
      <rect x="1084" y="568" width="76" height="34" rx="9" fill="#11141c" stroke="rgba(255,255,255,0.14)" />
      <text x="1122" y="590" text-anchor="middle" fill="#eef0f5" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="600">Ask AI</text>

      <!-- Portrait Ring Backdrop -->
      <circle cx="${AVATAR_LEFT + AVATAR_RADIUS}" cy="${AVATAR_TOP + AVATAR_RADIUS}" r="${AVATAR_RADIUS + 8}" fill="none" stroke="rgba(16,185,129,0.22)" stroke-width="2" />
      <circle cx="${AVATAR_LEFT + AVATAR_RADIUS}" cy="${AVATAR_TOP + AVATAR_RADIUS}" r="${AVATAR_RADIUS + 2}" fill="#11141c" stroke="url(#cardBorder)" stroke-width="2" />
    </svg>
  `);

  await sharp(backgroundSvg)
    .composite([
      {
        input: circularAvatar,
        left: AVATAR_LEFT,
        top: AVATAR_TOP,
      },
    ])
    .png({ compressionLevel: 9, palette: false })
    .toFile(outputPath);

  console.log("Generated OG preview image:", outputPath);
}

run().catch((err) => {
  console.error("Failed to generate OG preview card:", err);
  process.exit(1);
});
