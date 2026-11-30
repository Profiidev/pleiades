import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// svelte-package must rewrite every `#lib` (and legacy `$lib`) import to a relative path; consumers cannot resolve them.
// Every relative import must also point at an existing file: extensionless imports only work in bundlers, not Node ESM.
const distPath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '../dist'
);
const importSpecifier = /(?:from\s*|import\s*\(\s*|import\s+)['"]([^'"]+)['"]/g;
const libImport = /^[$#]lib(?:\/|$)/;

// Comments may hold usage examples with import statements; they are not real imports.
const stripComments = (source) =>
  source.replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|^\s*\/\/.*$/gm, '');

const isFile = (file) => fs.existsSync(file) && fs.statSync(file).isFile();

// Declaration files may keep `.ts`/`.js` specifiers; TypeScript maps them to the sibling `.d.ts`.
const resolves = (file, specifier) => {
  const target = path.resolve(path.dirname(file), specifier);
  if (isFile(target)) return true;
  if (!file.endsWith('.d.ts')) return false;
  return [target.replace(/\.[jt]s$/, '.d.ts'), `${target}.d.ts`].some(isFile);
};

const problems = [];
for (const file of fs.readdirSync(distPath, { recursive: true })) {
  if (!/\.(?:js|ts|svelte)$/.test(file)) continue;
  const fullPath = path.join(distPath, file);
  const source = stripComments(fs.readFileSync(fullPath, 'utf8'));
  for (const [, specifier] of source.matchAll(importSpecifier)) {
    if (libImport.test(specifier)) {
      problems.push(`dist/${file}: unresolved alias '${specifier}'`);
    } else if (specifier.startsWith('.') && !resolves(fullPath, specifier)) {
      problems.push(`dist/${file}: missing file '${specifier}'`);
    }
  }
}

if (problems.length > 0) {
  console.error(`dist has ${problems.length} broken imports, e.g.:`);
  for (const problem of problems.slice(0, 20)) {
    console.error(`  ${problem}`);
  }
  process.exit(1);
}
console.log('dist imports all resolve');
