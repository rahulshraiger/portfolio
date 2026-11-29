// Project colour system.
// 1. Optionally extract colours from a real screenshot (sharp, at build time).
// 2. Normalise the hue into fixed house bands (OKLCH), so every project feels like
//    itself but the whole site stays one family.
// 3. Manual overrides win. 4. Every pairing is contrast-checked.
import sharp from 'sharp';
import { join } from 'node:path';

type RGB = [number, number, number];
export const hexOf = (c: RGB) => '#' + c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('');
const rgbOf = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;

// sRGB <-> OKLCH
const toLin = (c: number) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const fromLinSafe = (c: number) => 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);
export function toOklch(h: string) {
  const [r, g, b] = rgbOf(h).map(toLin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { L, C: Math.hypot(A, B), H: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360 };
}
function oklchToRgb(L: number, C: number, H: number): RGB | null {
  const a = C * Math.cos((H * Math.PI) / 180), b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  if (lin.some((v) => v < -0.0005 || v > 1.0005)) return null;
  return lin.map((v) => fromLinSafe(Math.min(1, Math.max(0, v)))) as RGB;
}
/** Build a colour at a given lightness and hue, reducing chroma until it fits in sRGB. */
export function oklch(L: number, C: number, H: number) {
  for (let c = C; c >= 0; c -= 0.002) { const rgb = oklchToRgb(L, c, H); if (rgb) return hexOf(rgb); }
  return hexOf(oklchToRgb(L, 0, H)!);
}

// House bands: the same lightness and restraint for every project.
export const BANDS = {
  deep: { L: 0.27, Cmin: 0.012, Cmax: 0.055 },
  accent: { L: 0.5, Cmin: 0.03, Cmax: 0.13 },
  paper: { L: 0.94, Cmin: 0.004, Cmax: 0.022 },
};
export function bandsFor(hue: number, chroma = 0.1) {
  const fit = (b: { L: number; Cmin: number; Cmax: number }, k: number) => oklch(b.L, Math.min(b.Cmax, Math.max(b.Cmin, chroma * k)), hue);
  return { deep: fit(BANDS.deep, 0.45), accent: fit(BANDS.accent, 1), paper: fit(BANDS.paper, 0.18) };
}

function luminance(h: string) {
  return rgbOf(h).map(toLin).reduce((acc, v, i) => acc + v * [0.2126, 0.7152, 0.0722][i], 0);
}
export function contrast(a: string, b: string) {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100;
}

/** Raw colours from a screenshot: a saturated accent, a light tone and a derived deep. */
export async function extractPalette(assetPath: string) {
  const { data } = await sharp(join(process.cwd(), 'src/assets', assetPath))
    .resize(80, 80, { fit: 'inside' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const buckets = new Map<string, { n: number; sum: RGB }>();
  for (let i = 0; i < data.length; i += 3) {
    const c: RGB = [data[i], data[i + 1], data[i + 2]];
    const key = c.map((v) => v >> 5).join(',');
    const b = buckets.get(key) ?? { n: 0, sum: [0, 0, 0] };
    b.n++; b.sum = b.sum.map((v, k) => v + c[k]) as RGB; buckets.set(key, b);
  }
  const cols = [...buckets.values()].map((b) => { const hex = hexOf(b.sum.map((v) => v / b.n) as RGB); return { n: b.n, hex, ...toOklch(hex) }; });
  const accent = cols.filter((c) => c.C > 0.06 && c.L > 0.35 && c.L < 0.75).sort((a, b) => b.n * b.C - a.n * a.C)[0] ?? cols.sort((a, b) => b.n - a.n)[0];
  const paper = cols.filter((c) => c.L > 0.88).sort((a, b) => b.n - a.n)[0];
  return { accent: accent.hex, paper: paper?.hex ?? '#ecede9', hue: accent.H, chroma: accent.C };
}

export interface ResolvedPalette {
  deep: string; accent: string; paper: string;
  hue: number;
  source: 'manual' | 'extracted' | 'hue' | 'default';
  extracted: { accent: string; paper: string } | null;
  overridden: string[];
  checks: { label: string; ratio: number; min: number; pass: boolean }[];
}
type Manual = Partial<{ deep: string; accent: string; paper: string; hue: number }>;

/**
 * Order of precedence: manual colours > manual hue > extracted hue > fallback hue.
 * Extracted and hue-based colours are normalised into the house bands.
 */
export async function resolvePalette(manual: Manual | undefined, extractFrom?: string, fallbackHue = 260, fallbackChroma = 0.02): Promise<ResolvedPalette> {
  const ex = extractFrom ? await extractPalette(extractFrom) : null;
  const hue = manual?.hue ?? ex?.hue ?? fallbackHue;
  const chroma = manual?.hue !== undefined ? 0.1 : ex?.chroma ?? fallbackChroma;
  const base = bandsFor(hue, chroma);
  const p = { deep: manual?.deep ?? base.deep, accent: manual?.accent ?? base.accent, paper: manual?.paper ?? base.paper };
  const checks = [
    { label: 'Light text on deep', ratio: contrast('#f4f4f1', p.deep), min: 7 },
    { label: 'Ink text on paper', ratio: contrast('#1c1f26', p.paper), min: 7 },
    { label: 'Accent on paper (large text, lines)', ratio: contrast(p.accent, p.paper), min: 3 },
    { label: 'Accent on deep (large text, lines)', ratio: contrast(p.accent, p.deep), min: 1.4 },
  ].map((c) => ({ ...c, pass: c.ratio >= c.min }));
  return {
    ...p, hue,
    source: manual?.deep || manual?.accent || manual?.paper ? 'manual' : manual?.hue !== undefined ? 'hue' : ex ? 'extracted' : 'default',
    extracted: ex ? { accent: ex.accent, paper: ex.paper } : null,
    overridden: (['deep', 'accent', 'paper'] as const).filter((k) => manual?.[k]),
    checks,
  };
}

/** Production builds refuse palettes that fail contrast. */
export function assertContrast(name: string, p: ResolvedPalette, preview: boolean) {
  const failed = p.checks.filter((c) => !c.pass && c.min >= 3);
  if (!preview && failed.length) throw new Error(`Release blocked: "${name}" colours fail contrast (${failed.map((f) => f.label).join(', ')}).`);
}
