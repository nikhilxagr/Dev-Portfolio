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
const AVATAR_SIZE = 344;
const AVATAR_RADIUS = AVATAR_SIZE / 2;
const AVATAR_LEFT = 776;
const AVATAR_TOP = Math.round((HEIGHT - AVATAR_SIZE) / 2);

const buildGridLines = () => {
  const lines = [];
  for (let x = 0; x <= WIDTH; x += 48) {
    lines.push(`<line x1="${x}" y1="0" x2="${x}" y2="${HEIGHT}" stroke="rgba(255,255,255,0.035)" stroke-width="1" />`);
  }
  for (let y = 0; y <= HEIGHT; y += 48) {
    lines.push(`<line x1="0" y1="${y}" x2="${WIDTH}" y2="${y}" stroke="rgba(255,255,255,0.035)" stroke-width="1" />`);
  }
  return lines.join("");
};

async function run() {
  console.log("Generating 1200x630 Open Graph preview card...");

  const croppedPortrait = await sharp(sourceImage)
    .extract({ left: 100, top: 20, width: 800, height: 800 })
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

  const backgroundSvg = Buffer.from(`
    <svg width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="topGlow" cx="78%" cy="46%" r="55%">
          <stop offset="0%" stop-color="#10b981" stop-opacity="0.16" />
          <stop offset="60%" stop-color="#090a0f" stop-opacity="0" />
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

      <!-- Subtle top bar divider -->
      <line x1="0" y1="68" x2="${WIDTH}" y2="68" stroke="rgba(255,255,255,0.08)" stroke-width="1" />
      <text x="72" y="42" fill="#eef0f5" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="700">Nikhil</text>
      <text x="1128" y="42" text-anchor="end" fill="#7a8296" font-family="Consolas, monospace" font-size="16">nikhilxagr.vercel.app</text>

      <!-- Welcome pill -->
      <rect x="72" y="106" width="234" height="34" rx="17" fill="#11141c" stroke="rgba(255,255,255,0.12)" />
      <circle cx="94" cy="123" r="4.5" fill="#10b981" />
      <text x="108" y="128" fill="#cbd5e1" font-family="Segoe UI, Arial, sans-serif" font-size="15" font-weight="500">Welcome to my portfolio</text>

      <!-- Hero Name -->
      <text x="72" y="220" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="80" font-weight="800" letter-spacing="-2">Nikhil</text>
      <text x="72" y="302" fill="#10b981" font-family="Segoe UI, Arial, sans-serif" font-size="80" font-weight="800" letter-spacing="-2">Agrahari</text>

      <!-- Subtitle -->
      <text x="72" y="352" fill="#a3a9b8" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="500">Full-Stack Developer &amp; Security Researcher</text>

      <!-- Tech / Role Chips -->
      <rect x="72" y="382" width="108" height="36" rx="9" fill="#11141c" stroke="rgba(255,255,255,0.12)" />
      <text x="126" y="406" text-anchor="middle" fill="#e2e8f0" font-family="Segoe UI, Arial, sans-serif" font-size="15" font-weight="600">Python</text>

      <rect x="192" y="382" width="122" height="36" rx="9" fill="#11141c" stroke="rgba(255,255,255,0.12)" />
      <text x="253" y="406" text-anchor="middle" fill="#e2e8f0" font-family="Segoe UI, Arial, sans-serif" font-size="15" font-weight="600">Full Stack</text>

      <rect x="326" y="382" width="140" height="36" rx="9" fill="#11141c" stroke="rgba(255,255,255,0.12)" />
      <text x="396" y="406" text-anchor="middle" fill="#e2e8f0" font-family="Segoe UI, Arial, sans-serif" font-size="15" font-weight="600">SOC Analyst</text>

      <!-- Education / Location -->
      <text x="72" y="454" fill="#94a3b8" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="500">BCA at BBDU · Lucknow, Uttar Pradesh, India</text>

      <!-- Availability badge -->
      <rect x="72" y="478" width="290" height="36" rx="18" fill="rgba(16,185,129,0.10)" stroke="rgba(16,185,129,0.38)" />
      <circle cx="94" cy="496" r="4.5" fill="#10b981" />
      <text x="108" y="501" fill="#6ee7b7" font-family="Segoe UI, Arial, sans-serif" font-size="15" font-weight="600">Open for Internships &amp; Freelance</text>

      <!-- Action Strip at Bottom -->
      <rect x="72" y="538" width="154" height="42" rx="10" fill="#10b981" />
      <text x="149" y="565" text-anchor="middle" fill="#052e16" font-family="Segoe UI, Arial, sans-serif" font-size="15" font-weight="700">Book Service →</text>

      <rect x="238" y="538" width="152" height="42" rx="10" fill="#11141c" stroke="rgba(255,255,255,0.16)" />
      <text x="314" y="565" text-anchor="middle" fill="#eef0f5" font-family="Segoe UI, Arial, sans-serif" font-size="15" font-weight="600">View Projects →</text>

      <rect x="402" y="538" width="144" height="42" rx="10" fill="#11141c" stroke="rgba(255,255,255,0.16)" />
      <text x="474" y="565" text-anchor="middle" fill="#eef0f5" font-family="Segoe UI, Arial, sans-serif" font-size="15" font-weight="600">Contact Me</text>

      <!-- Portrait Ring Backdrop -->
      <circle cx="${AVATAR_LEFT + AVATAR_RADIUS}" cy="${AVATAR_TOP + AVATAR_RADIUS}" r="${AVATAR_RADIUS + 10}" fill="none" stroke="rgba(16,185,129,0.22)" stroke-width="2" />
      <circle cx="${AVATAR_LEFT + AVATAR_RADIUS}" cy="${AVATAR_TOP + AVATAR_RADIUS}" r="${AVATAR_RADIUS + 3}" fill="#11141c" stroke="url(#cardBorder)" stroke-width="2.5" />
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
