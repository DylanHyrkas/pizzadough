import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = path.join(rootDir, 'src');
const distDir = path.join(rootDir, 'dist');
const docsDir = path.join(rootDir, 'docs');

for (const outDir of [distDir, docsDir]) {
  const outSrcDir = path.join(outDir, 'src');
  await rm(outDir, { recursive: true, force: true });
  await mkdir(outSrcDir, { recursive: true });

  const entries = await readdir(srcDir);
  for (const entry of entries) {
    const srcPath = path.join(srcDir, entry);
    if (entry.endsWith('.ts')) {
      const tsSource = await readFile(srcPath, 'utf8');
      const jsSource = stripTypeScriptTypes(tsSource, { mode: 'strip' }).replace(
        /(from\s+['"]\.\/[^'"]+)\.ts(['"])/g,
        '$1.js$2',
      );
      const outName = entry.replace(/\.ts$/, '.js');
      await writeFile(path.join(outSrcDir, outName), jsSource, 'utf8');
    } else {
      await cp(srcPath, path.join(outSrcDir, entry));
    }
  }

  await cp(path.join(rootDir, 'index.html'), path.join(outDir, 'index.html'));
}

await writeFile(path.join(docsDir, '.nojekyll'), '', 'utf8');
console.log('Built dist/ and docs/ for GitHub Pages.');
