function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function wrapLines(text: string, maxChars: number, maxLines: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    if ((current + " " + word).trim().length <= maxChars) {
      current = (current + " " + word).trim();
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

const PALETTES = [
  {
    bg1: "#12151f",
    bg2: "#1b2136",
    ink: "#f4f5f7",
    sub: "#a5b4fc",
    accent: "#818cf8",
    shape: "#4f46e5",
    badgeBg: "#252b45",
    badgeText: "#c7d2fe",
  },
  {
    bg1: "#0f1916",
    bg2: "#142923",
    ink: "#f4f5f7",
    sub: "#a7f3d0",
    accent: "#34d399",
    shape: "#059669",
    badgeBg: "#17332b",
    badgeText: "#a7f3d0",
  },
  {
    bg1: "#1b1610",
    bg2: "#2b2114",
    ink: "#f4f5f7",
    sub: "#fde68a",
    accent: "#fbbf24",
    shape: "#d97706",
    badgeBg: "#362916",
    badgeText: "#fde68a",
  },
  {
    bg1: "#1c1216",
    bg2: "#2d1820",
    ink: "#f4f5f7",
    sub: "#fecdd3",
    accent: "#fb7185",
    shape: "#e11d48",
    badgeBg: "#3a1d28",
    badgeText: "#fecdd3",
  },
] as const;

export function buildThematicSvgDataUrl(
  titulo: string,
  subtitulo: string,
  tag: string,
  index: number
): string {
  const palette = PALETTES[index % PALETTES.length];
  const titleLines = wrapLines(titulo, 28, 2);
  const subLines = wrapLines(subtitulo, 44, 3);

  const titleSvg = titleLines
    .map(
      (line, i) =>
        `<text x="52" y="${178 + i * 40}" fill="${palette.ink}" font-family="system-ui, -apple-system, sans-serif" font-size="30" font-weight="700" letter-spacing="-0.5">${escapeXml(line)}</text>`
    )
    .join("");

  const subStartY = 178 + titleLines.length * 40 + 18;
  const subSvg = subLines
    .map(
      (line, i) =>
        `<text x="52" y="${subStartY + i * 25}" fill="${palette.sub}" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="500" opacity="0.88">${escapeXml(line)}</text>`
    )
    .join("");

  const badgeWidth = Math.min(280, Math.max(150, tag.length * 10 + 44));

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${palette.bg1}" />
      <stop offset="100%" stop-color="${palette.bg2}" />
    </linearGradient>
  </defs>
  <rect width="800" height="450" fill="url(#bg)" />
  <circle cx="695" cy="92" r="155" fill="${palette.shape}" opacity="0.16" />
  <circle cx="725" cy="365" r="115" fill="${palette.shape}" opacity="0.12" />
  <rect x="570" y="135" width="165" height="165" rx="28" fill="none" stroke="${palette.accent}" stroke-width="1.5" opacity="0.22" transform="rotate(12 652 217)" />
  <circle cx="652" cy="217" r="46" fill="none" stroke="${palette.accent}" stroke-width="1.5" stroke-dasharray="6 6" opacity="0.3" />
  <rect x="52" y="48" width="${badgeWidth}" height="34" rx="17" fill="${palette.badgeBg}" />
  <text x="${52 + badgeWidth / 2}" y="70" text-anchor="middle" fill="${palette.badgeText}" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="700" letter-spacing="0.8">${escapeXml(tag.toUpperCase())}</text>
  ${titleSvg}
  ${subSvg}
  <line x1="52" y1="384" x2="748" y2="384" stroke="${palette.accent}" stroke-opacity="0.18" stroke-width="1.5" />
  <text x="52" y="414" fill="${palette.accent}" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="600">Aula prof isa · Referência Visual</text>
</svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
