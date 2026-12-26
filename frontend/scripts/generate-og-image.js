/* global Buffer, process */

import sharp from "sharp";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.resolve(__dirname, "../public");
const sourceImage = path.resolve(publicDir, "images/profile/nikhil-upload-hero.png");
const primaryOutputPath = path.resolve(publicDir, "images/og-home-preview.png");
const legacyOutputPath = path.resolve(publicDir, "images/og-preview-card.png");

const WIDTH = 1200;
const HEIGHT = 630;
const CONTENT_X = 112;
const CONTENT_RIGHT = 1088;

const AVATAR_SIZE = 108;
const AVATAR_RX = 20;
const AVATAR_X = CONTENT_X;
const AVATAR_Y = 102;

const SERIF_FONT = "Georgia, 'Times New Roman', 'Liberation Serif', 'DejaVu Serif', serif";
const SANS_FONT = "'Segoe UI', 'Plus Jakarta Sans', 'Helvetica Neue', 'Liberation Sans', 'DejaVu Sans', sans-serif";
const MONO_FONT = "Consolas, 'JetBrains Mono', 'Liberation Mono', 'DejaVu Sans Mono', monospace";

const buildGridLines = () => {
  const lines = [];
  for (let x = 0; x <= WIDTH; x += 48) {
    lines.push(
      `<line x1="${x}" y1="0" x2="${x}" y2="${HEIGHT}" stroke="rgba(255,255,255,0.032)" stroke-width="1" />`,
    );
  }
  for (let y = 0; y <= HEIGHT; y += 48) {
    lines.push(
      `<line x1="0" y1="${y}" x2="${WIDTH}" y2="${y}" stroke="rgba(255,255,255,0.032)" stroke-width="1" />`,
    );
  }
  return lines.join("");
};

const renderNavbarReplica = () => {
  const links = [
    { label: "Home", x: 192, active: true },
    { label: "About", x: 250 },
    { label: "Skills", x: 306 },
    { label: "Projects", x: 356 },
    { label: "Journey", x: 424 },
    { label: "Blog", x: 492 },
    { label: "Services", x: 538 },
    { label: "Contact", x: 608 },
  ];

  const navMarkup = links
    .map((item) => {
      if (item.active) {
        return `
          <text x="${item.x}" y="37" fill="#eef0f5" font-family="${SANS_FONT}" font-size="14" font-weight="500">${item.label}</text>
          <line x1="${item.x}" y1="45" x2="${item.x + 38}" y2="45" stroke="#34d399" stroke-width="1.8" stroke-linecap="round" />
        `;
      }
      return `<text x="${item.x}" y="37" fill="#8b93a7" font-family="${SANS_FONT}" font-size="14" font-weight="500">${item.label}</text>`;
    })
    .join("");

  return `
    <!-- Top Navbar Replica -->
    <rect x="0" y="0" width="${WIDTH}" height="60" fill="#090a0f" />
    <line x1="0" y1="60" x2="${WIDTH}" y2="60" stroke="rgba(255,255,255,0.08)" stroke-width="1" />

    <!-- Brand Serif -->
    <text x="${CONTENT_X}" y="39" fill="#eef0f5" font-family="${SERIF_FONT}" font-size="24" font-weight="400">Nikhil</text>
    ${navMarkup}

    <!-- Find [Ctrl K] -->
    <rect x="752" y="14" width="106" height="32" rx="8" fill="#11141c" stroke="rgba(255,255,255,0.10)" />
    <circle cx="769" cy="29" r="4.5" fill="none" stroke="#8b93a7" stroke-width="1.4" />
    <line x1="772.2" y1="32.2" x2="775.5" y2="35.5" stroke="#8b93a7" stroke-width="1.4" stroke-linecap="round" />
    <text x="782" y="34" fill="#a3a9b8" font-family="${SANS_FONT}" font-size="12" font-weight="500">Find</text>
    <rect x="814" y="21" width="37" height="18" rx="4" fill="#090a0f" stroke="rgba(255,255,255,0.12)" />
    <text x="832.5" y="33.5" text-anchor="middle" fill="#8b93a7" font-family="${MONO_FONT}" font-size="9.5">Ctrl K</text>

    <!-- Theme Toggle -->
    <rect x="866" y="14" width="32" height="32" rx="8" fill="#11141c" stroke="rgba(255,255,255,0.10)" />
    <circle cx="882" cy="30" r="3.4" fill="none" stroke="#a3a9b8" stroke-width="1.4" />
    <line x1="882" y1="22.5" x2="882" y2="24.2" stroke="#a3a9b8" stroke-width="1.4" stroke-linecap="round" />
    <line x1="882" y1="35.8" x2="882" y2="37.5" stroke="#a3a9b8" stroke-width="1.4" stroke-linecap="round" />
    <line x1="874.5" y1="30" x2="876.2" y2="30" stroke="#a3a9b8" stroke-width="1.4" stroke-linecap="round" />
    <line x1="887.8" y1="30" x2="889.5" y2="30" stroke="#a3a9b8" stroke-width="1.4" stroke-linecap="round" />

    <!-- Primary Navbar Resume Pill -->
    <rect x="906" y="14" width="88" height="32" rx="8" fill="#eef0f5" />
    <text x="942" y="34" text-anchor="middle" fill="#090a0f" font-family="${SANS_FONT}" font-size="12.5" font-weight="600">Resume</text>
    <path d="M972 34 L979 27 M973.5 27 H979 V32.5" fill="none" stroke="#090a0f" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />

    <!-- Sign in Pill -->
    <rect x="1002" y="14" width="86" height="32" rx="8" fill="#11141c" stroke="rgba(255,255,255,0.10)" />
    <circle cx="1019" cy="27" r="3" fill="none" stroke="#a3a9b8" stroke-width="1.4" />
    <path d="M1014 35 C1014 32.5 1016.2 31.5 1019 31.5 C1021.8 31.5 1024 32.5 1024 35" fill="none" stroke="#a3a9b8" stroke-width="1.4" stroke-linecap="round" />
    <text x="1052" y="34" text-anchor="middle" fill="#eef0f5" font-family="${SANS_FONT}" font-size="12" font-weight="500">Sign in</text>
  `;
};

async function run() {
  console.log("Generating 1200x630 home-replica Open Graph preview card...");

  const croppedPortrait = await sharp(sourceImage)
    .extract({ left: 60, top: 0, width: 880, height: 880 })
    .resize(AVATAR_SIZE, AVATAR_SIZE, { fit: "cover", position: "top" })
    .toBuffer();

  const roundedMask = Buffer.from(`
    <svg width="${AVATAR_SIZE}" height="${AVATAR_SIZE}" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="${AVATAR_SIZE}" height="${AVATAR_SIZE}" rx="${AVATAR_RX}" ry="${AVATAR_RX}" fill="white" />
    </svg>
  `);

  const roundedAvatar = await sharp(croppedPortrait)
    .composite([{ input: roundedMask, blend: "dest-in" }])
    .png()
    .toBuffer();

  const svgCanvas = Buffer.from(`
    <svg width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
      <!-- Ink Base Canvas matching Home Page -->
      <rect width="${WIDTH}" height="${HEIGHT}" fill="#090a0f" />

      <!-- Crisp Grid Overlay -->
      ${buildGridLines()}

      ${renderNavbarReplica()}

      <!-- Rounded-Square Portrait Frame Border -->
      <rect x="${AVATAR_X - 1}" y="${AVATAR_Y - 1}" width="${AVATAR_SIZE + 2}" height="${AVATAR_SIZE + 2}" rx="${AVATAR_RX + 1}" fill="#11141c" stroke="rgba(255,255,255,0.14)" stroke-width="1.5" />

      <!-- Editorial Serif Display Name -->
      <text x="${AVATAR_X + AVATAR_SIZE + 26}" y="176" fill="#eef0f5" font-family="${SERIF_FONT}" font-size="60" font-weight="400" letter-spacing="0.4">Nikhil Agrahari</text>

      <!-- Primary Headline -->
      <text x="${CONTENT_X}" y="254" fill="#eef0f5" font-family="${SANS_FONT}" font-size="24" font-weight="600" letter-spacing="-0.3">
        Full-Stack Developer working with AI alongside SOC analysis.
      </text>

      <!-- Bio Copy with Underlined Project Links -->
      <text x="${CONTENT_X}" y="294" fill="#a3a9b8" font-family="${SANS_FONT}" font-size="18" font-weight="400">
        3rd-year BCA student at BBD University, Lucknow—shipping full-stack products like
        <tspan fill="#eef0f5" font-weight="600" text-decoration="underline"> VISTAGRAM</tspan> and
      </text>
      <text x="${CONTENT_X}" y="321" fill="#a3a9b8" font-family="${SANS_FONT}" font-size="18" font-weight="400">
        <tspan fill="#eef0f5" font-weight="600" text-decoration="underline">snapURL</tspan> alongside
        <tspan fill="#eef0f5" font-weight="600" text-decoration="underline"> AI Code Reviewer</tspan> and OWASP security audits. Open to internships, full-time roles,
      </text>
      <text x="${CONTENT_X}" y="348" fill="#a3a9b8" font-family="${SANS_FONT}" font-size="18" font-weight="400">
        and collaborations.
      </text>

      <!-- Monospace Location & Email with Copy Glyph -->
      <text x="${CONTENT_X}" y="395" fill="#8b93a7" font-family="${MONO_FONT}" font-size="14.5">
        Lucknow, India<tspan dx="26">nikhilagrahari.main@gmail.com</tspan>
      </text>
      <rect x="${CONTENT_X + 394}" y="384" width="9" height="9" rx="1.5" fill="none" stroke="#6e778c" stroke-width="1.3" />
      <path d="M${CONTENT_X + 391} 390 V381.5 C${CONTENT_X + 391} 380.7 ${CONTENT_X + 391.7} 380 ${CONTENT_X + 392.5} 380 H${CONTENT_X + 400}" fill="none" stroke="#6e778c" stroke-width="1.3" stroke-linecap="round" />

      <!-- Action Row -->
      <!-- Primary Services CTA (Desktop) -->
      <rect x="${CONTENT_X}" y="424" width="122" height="42" rx="9" fill="#eef0f5" />
      <text x="${CONTENT_X + 49}" y="450" text-anchor="middle" fill="#090a0f" font-family="${SANS_FONT}" font-size="15.5" font-weight="600">Services</text>
      <path d="M${CONTENT_X + 91} 445 H${CONTENT_X + 103} M${CONTENT_X + 99} 440.5 L${CONTENT_X + 103.5} 445 L${CONTENT_X + 99} 449.5" fill="none" stroke="#090a0f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />

      <!-- GitHub -->
      <rect x="${CONTENT_X + 134}" y="424" width="108" height="42" rx="9" fill="#11141c" stroke="rgba(255,255,255,0.12)" />
      <text x="${CONTENT_X + 177}" y="450" text-anchor="middle" fill="#a3a9b8" font-family="${MONO_FONT}" font-size="14">GitHub</text>
      <path d="M${CONTENT_X + 215} 449 L${CONTENT_X + 222} 442 M${CONTENT_X + 216.5} 442 H${CONTENT_X + 222} V447.5" fill="none" stroke="#8b93a7" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />

      <!-- LinkedIn -->
      <rect x="${CONTENT_X + 254}" y="424" width="120" height="42" rx="9" fill="#11141c" stroke="rgba(255,255,255,0.12)" />
      <text x="${CONTENT_X + 304}" y="450" text-anchor="middle" fill="#a3a9b8" font-family="${MONO_FONT}" font-size="14">LinkedIn</text>
      <path d="M${CONTENT_X + 349} 449 L${CONTENT_X + 356} 442 M${CONTENT_X + 350.5} 442 H${CONTENT_X + 356} V447.5" fill="none" stroke="#8b93a7" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />

      <!-- X -->
      <rect x="${CONTENT_X + 386}" y="424" width="76" height="42" rx="9" fill="#11141c" stroke="rgba(255,255,255,0.12)" />
      <text x="${CONTENT_X + 412}" y="450" text-anchor="middle" fill="#a3a9b8" font-family="${MONO_FONT}" font-size="14">X</text>
      <path d="M${CONTENT_X + 432} 449 L${CONTENT_X + 439} 442 M${CONTENT_X + 433.5} 442 H${CONTENT_X + 439} V447.5" fill="none" stroke="#8b93a7" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />

      <!-- Support -->
      <rect x="${CONTENT_X + 474}" y="424" width="124" height="42" rx="9" fill="#11141c" stroke="rgba(255,255,255,0.12)" />
      <path d="M${CONTENT_X + 502} 450 C${CONTENT_X + 498} 447 ${CONTENT_X + 494} 444.2 ${CONTENT_X + 494} 440.8 C${CONTENT_X + 494} 438.7 ${CONTENT_X + 495.7} 437.2 ${CONTENT_X + 497.7} 437.2 C${CONTENT_X + 499.1} 437.2 ${CONTENT_X + 500.5} 438 ${CONTENT_X + 502} 439.5 C${CONTENT_X + 503.5} 438 ${CONTENT_X + 504.9} 437.2 ${CONTENT_X + 506.3} 437.2 C${CONTENT_X + 508.3} 437.2 ${CONTENT_X + 510} 438.7 ${CONTENT_X + 510} 440.8 C${CONTENT_X + 510} 444.2 ${CONTENT_X + 506} 447 ${CONTENT_X + 502} 450 Z" fill="none" stroke="#db61a2" stroke-width="1.5" stroke-linejoin="round" />
      <text x="${CONTENT_X + 548}" y="450" text-anchor="middle" fill="#a3a9b8" font-family="${MONO_FONT}" font-size="14">Support</text>

      <!-- Bottom About Section Bar Peek (matching Home layout rhythm) -->
      <line x1="${CONTENT_X}" y1="518" x2="${CONTENT_RIGHT}" y2="518" stroke="rgba(255,255,255,0.08)" stroke-width="1" />
      <text x="${CONTENT_X}" y="544" fill="#8b93a7" font-family="${MONO_FONT}" font-size="14">About</text>
      <text x="${CONTENT_RIGHT}" y="544" text-anchor="end" fill="#a3a9b8" font-family="${MONO_FONT}" font-size="14">More about me →</text>
      <line x1="${CONTENT_X}" y1="564" x2="${CONTENT_RIGHT}" y2="564" stroke="rgba(255,255,255,0.08)" stroke-width="1" />
      <text x="${CONTENT_X}" y="596" fill="#a3a9b8" font-family="${SANS_FONT}" font-size="15.5">
        I build end-to-end web products—from Express APIs and MongoDB schemas to React interfaces—such as
        <tspan fill="#eef0f5" font-weight="600"> WhatsApp Clone</tspan>, <tspan fill="#eef0f5" font-weight="600">Kanoon-Mate</tspan>, and <tspan fill="#eef0f5" font-weight="600">Smart LMS</tspan>.
      </text>
    </svg>
  `);

  const pngBuffer = await sharp(svgCanvas)
    .composite([
      {
        input: roundedAvatar,
        left: AVATAR_X,
        top: AVATAR_Y,
      },
    ])
    .png({ compressionLevel: 9, palette: false })
    .toBuffer();

  await sharp(pngBuffer).toFile(primaryOutputPath);
  await sharp(pngBuffer).toFile(legacyOutputPath);

  console.log(
    `Generated OG preview images (${Math.round(pngBuffer.length / 1024)} KB):`,
    primaryOutputPath,
  );
}

run().catch((err) => {
  console.error("Failed to generate OG preview card:", err);
  process.exit(1);
});
