// Project colour: optional extraction from a screenshot, manual overrides, contrast checks.
import sharp from 'sharp';
import { join } from 'node:path';

type RGB = [number, number, number];
const hex = (c: RGB) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const toRgb = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;

function hsl([r, g, b]: RGB) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  const d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  return { s, l };
}
const mix = (a: RGB, b: RGB, t: number): RGB => a.map((v, i) => v + (b[i] - v) * t) as RGB;

function luminance(h: string) {
  return toRgb(h)
    .map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; })
    .reduce((acc, v, i) => acc + v * [0.2126, 0.7152, 0.0722][i], 0);
}
/** WCAG contrast ratio between two hex colours. */
export function contrast(a: string, b: string) {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100;
}

/** Bucket the screenshot's pixels and pick a saturated accent, a light paper tone and a deep tint. */
export async function extractPalette(assetPath: string) {
  const { data } = await sharp(join(process.cwd(), 'src/assets', assetPath))
    .resize(80, 80, { fit: 'inside' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const buckets = new Map<string, { n: number; sum: RGB }>();
  for (let i = 0; i < data.length; i += 3) {
    const c: RGB = [data[i], data[i + 1], data[i + 2]];
    const key = c.map((v) => v >> 5).join(',');
    const b = buckets.get(key) ?? { n: 0, sum: [0, 0, 0] };
    b.n++; b.sum = b.sum.map((v, k) => v + c[k]) as RGB;
    buckets.set(key, b);
  }
  const colours = [...buckets.values()].map((b) => ({ n: b.n, rgb: b.sum.map((v) => v / b.n) as RGB }))
    .map((c) => ({ ...c, ...hsl(c.rgb) }));
  const accent = colours.filter((c) => c.s > 0.3 && c.l > 0.22 && c.l < 0.62)
    .sort((a, b) => b.n * b.s - a.n * a.s)[0]?.rgb ?? [120, 120, 120];
  const paper = colours.filter((c) => c.l > 0.8).sort((a, b) => b.n - a.n)[0]?.rgb ?? [236, 237, 233];
  const deep = mix(accent, [16, 14, 14], 0.62);
  return { deep: hex(deep), accent: hex(accent), paper: hex(paper) };
}

export interface ResolvedPalette {
  deep: string; accent: string; paper: string;
  extracted: { deep: string; accent: string; paper: string } | null;
  overridden: string[];
  checks: { label: string; ratio: number; pass: boolean }[];
}

/** Manual values win over extracted ones. Fallbacks keep the global identity. */
export async function resolvePalette(
  manual: Partial<{ deep: string; accent: string; paper: string }> | undefined,
  extractFrom: string | undefined,
): Promise<ResolvedPalette> {
  const extracted = extractFrom ? await extractPalette(extractFrom) : null;
  const fallback = { deep: '#1c1f26', accent: '#5a5f69', paper: '#ecede9' };
  const pick = (k: 'deep' | 'accent' | 'paper') => manual?.[k] ?? extracted?.[k] ?? fallback[k];
  const p = { deep: pick('deep'), accent: pick('accent'), paper: pick('paper') };
  const checks = [
    { label: 'Light text on deep background', ratio: contrast('#f4f4f1', p.deep), min: 7 },
    { label: 'Ink text on paper background', ratio: contrast('#1c1f26', p.paper), min: 7 },
    { label: 'Accent on paper (large text and lines)', ratio: contrast(p.accent, p.paper), min: 3 },
  ].map((c) => ({ label: c.label, ratio: c.ratio, pass: c.ratio >= c.min }));
  return {
    ...p,
    extracted,
    overridden: (['deep', 'accent', 'paper'] as const).filter((k) => manual?.[k]),
    checks,
  };
}
