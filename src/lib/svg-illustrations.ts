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
  { bg1: "#1e1b4b", bg2: "#312e81", accent: "#818cf8", badge: "#4f46e5" },
  { bg1: "#064e3b", bg2: "#065f46", accent: "#34d399", badge: "#059669" },
  { bg1: "#4c0519", bg2: "#881337", accent: "#fb7185", badge: "#e11d48" },
  { bg1: "#451a03", bg2: "#78350f", accent: "#fbbf24", badge: "#d97706" },
];

export function buildThematicSvgDataUrl(
  titulo: string,
  subtitulo: string,
  tag: string,
  index: number
): string {
  const palette = PALETTES[index % PALETTES.length];
  const titleLines = wrapLines(titulo, 30, 2);
  const subLines = wrapLines(subtitulo, 44, 3);

  const titleSvg = titleLines
    .map(
      (line, i) =>
        `<text x="48" y="${170 + i * 38}" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="28" font-weight="700">${escapeXml(line)}</text>`
    )
    .join("");

  const subStartY = 170 + titleLines.length * 38 + 16;
  const subSvg = subLines
    .map(
      (line, i) =>
        `<text x="48" y="${subStartY + i * 24}" fill="#e2e8f0" font-family="system-ui, -apple-system, sans-serif" font-size="16" opacity="0.9">${escapeXml(line)}</text>`
    )
    .join("");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${palette.bg1}" />
      <stop offset="100%" stop-color="${palette.bg2}" />
    </linearGradient>
  </defs>
  <rect width="800" height="450" rx="24" fill="url(#g)" />
  <circle cx="680" cy="95" r="140" fill="${palette.accent}" opacity="0.14" />
  <circle cx="720" cy="360" r="100" fill="${palette.accent}" opacity="0.1" />
  <path d="M560 360 Q640 240 760 280" stroke="${palette.accent}" stroke-width="3" fill="none" opacity="0.4" />
  <rect x="48" y="48" width="210" height="34" rx="17" fill="${palette.badge}" />
  <text x="153" y="70" text-anchor="middle" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="600">${escapeXml(tag.toUpperCase())}</text>
  ${titleSvg}
  ${subSvg}
  <line x1="48" y1="382" x2="752" y2="382" stroke="${palette.accent}" stroke-opacity="0.25" stroke-width="1.5" />
  <text x="48" y="410" fill="${palette.accent}" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="600">ENEM IA · Referência Visual de Repertório</text>
</svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
