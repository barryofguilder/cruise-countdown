import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';

const TEMPLATE = new URL('./service-worker.js', import.meta.url);

/** Built files the page never loads, so phones don't need to save them. */
const SKIP = new Set(['og-image.png', 'robots.txt', 'sw.js']);

/**
 * Writes sw.js into the production build, the service worker that lets the
 * countdown open offline. It's lib/service-worker.js with the list of built
 * files to save and a VERSION made from their contents, so every deploy that
 * changes a file gives phones a new service worker.
 */
export function offline() {
  let outDir;

  return {
    name: 'cruise-countdown:offline',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir;
    },
    async closeBundle() {
      const files = (await listFiles(outDir))
        .map((path) => relative(outDir, path).split(sep).join('/'))
        .filter((file) => !SKIP.has(file))
        .sort();

      const hash = createHash('sha256');
      for (const file of files) {
        hash.update(file);
        hash.update(await readFile(join(outDir, file)));
      }
      const version = hash.digest('hex').slice(0, 12);

      // index.html is saved as './', the address the page is opened at.
      const urls = files.map((file) => (file === 'index.html' ? './' : file));

      const template = await readFile(TEMPLATE, 'utf8');
      await writeFile(
        join(outDir, 'sw.js'),
        `const VERSION = ${JSON.stringify(version)};\n` +
          `const FILES = ${JSON.stringify(urls, null, 2)};\n\n` +
          template,
      );
    },
  };
}

async function listFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true, recursive: true });
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name));
}
