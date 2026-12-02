import { copyFile, lstat, mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Only these public application assets are shipped. No user progress, source
// textbook files, tests, package metadata or development scripts enter dist.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = join(root, 'dist');
const assets = [
  'index.html',
  'styles.css',
  'app.js',
  'engine.js',
  'media.js',
  'icon.svg',
  'manifest.webmanifest',
  'sw.js',
  'data/catalog.js',
  'data/book1-2.js',
  'data/book3-4.js',
  'data/book5-6.js',
];

// Validate sources before replacing the previous build. Reject symlinks so an
// accidental link cannot copy material from outside the source checkout.
for (const asset of assets) {
  const info = await lstat(join(root, asset));
  if (!info.isFile()) throw new Error(`Expected a regular application file: ${asset}`);
}

await rm(output, { recursive: true, force: true });
await mkdir(join(output, 'data'), { recursive: true });
for (const asset of assets) await copyFile(join(root, asset), join(output, asset));
await writeFile(join(output, '.nojekyll'), '', 'utf8');
console.log(`Built dist/: ${assets.length} public assets and .nojekyll.`);
