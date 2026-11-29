// Release guard: a production build fails if any page still contains
// placeholder media, preview-only notes, or draft content markers.
import { readdir, readFile, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const MARKERS = ['data-placeholder', 'data-preview-only'];

async function htmlFiles(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await htmlFiles(full)));
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

export default function releaseGuard({ preview }) {
  return {
    name: 'release-guard',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        if (preview) {
          logger.warn('PREVIEW BUILD: placeholders and drafts are visible. Do not deploy this to the live site.');
          return;
        }
        const root = fileURLToPath(dir);
        const problems = [];
        for (const file of await htmlFiles(root)) {
          const html = await readFile(file, 'utf8');
          for (const marker of MARKERS) {
            if (html.includes(marker)) problems.push(`${file.replace(root, '/')} contains ${marker}`);
          }
        }
        if (problems.length) {
          throw new Error(
            'Release blocked. Pending or preview-only content found:\n' + problems.join('\n'),
          );
        }

        // Unused images never ship. Astro copies every image referenced in content files,
        // including uncleared ones, so delete any image that no page, style or script uses.
        const assetsDir = join(root, '_astro');
        const textFiles = [...(await htmlFiles(root))];
        for (const entry of await readdir(assetsDir).catch(() => [])) {
          if (/\.(css|js)$/.test(entry)) textFiles.push(join(assetsDir, entry));
        }
        const corpus = (await Promise.all(textFiles.map((f) => readFile(f, 'utf8')))).join('\n');
        let removed = 0;
        for (const entry of await readdir(assetsDir).catch(() => [])) {
          if (/\.(png|jpe?g|webp|avif|gif|svg)$/i.test(entry) && !corpus.includes(entry)) {
            await unlink(join(assetsDir, entry));
            removed++;
          }
        }
        if (removed) logger.info(`Removed ${removed} unused image file(s) from the release.`);
        logger.info('Release guard passed: no placeholders or preview-only content in the build.');
      },
    },
  };
}
