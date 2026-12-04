// Applies a menu-changes file exported from the local dashboard.
// Usage: npm run menu:apply -- path/to/matbakh-deja-menu-2026-12-04.json
import { readFile } from 'node:fs/promises';
import { validateMenuChanges, writeMenuOverrides } from './menuChangesFile.mjs';

const inputPath = process.argv[2];
if (!inputPath) {
  console.error('✖ Pass the exported JSON file: npm run menu:apply -- <file>.json');
  process.exit(1);
}

let payload;
try {
  payload = JSON.parse(await readFile(inputPath, 'utf8'));
} catch (error) {
  console.error(`✖ Could not read ${inputPath}: ${error.message}`);
  process.exit(1);
}

let changes;
try {
  changes = validateMenuChanges(payload);
} catch (error) {
  console.error(`✖ ${error.message}`);
  process.exit(1);
}

const revision = new Date().toISOString();
const { target } = await writeMenuOverrides(process.cwd(), changes, revision);

console.log(`✔ Applied ${changes.length} change(s) to ${target.replace(process.cwd(), '.')}`);
console.log(`  Revision: ${revision}`);
console.log('  Next: npm run verify, then commit and push.');
