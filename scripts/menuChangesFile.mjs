import path from 'node:path';
import { writeFile } from 'node:fs/promises';
import { format, resolveConfig } from 'prettier';

export const CATEGORY_IDS = new Set(['grills', 'casseroles', 'frozen', 'cooking', 'desserts']);

function fail(message) {
  throw new Error(message);
}

/** Accepts either the exported `{ changes }` file or a bare array. */
export function validateMenuChanges(payload) {
  const changes = Array.isArray(payload) ? payload : payload?.changes;
  if (!Array.isArray(changes)) fail('The payload must contain a "changes" array.');

  changes.forEach((change, index) => {
    const where = `change #${index + 1}`;
    if (!change || typeof change !== 'object') fail(`${where} is not an object.`);
    if (typeof change.id !== 'string' || !change.id.trim()) fail(`${where} has no id.`);
    if (!CATEGORY_IDS.has(change.category)) fail(`${where} has an unknown category.`);
    if (typeof change.ar !== 'string' || !change.ar.trim()) fail(`${where} has no Arabic name.`);
    if (typeof change.en !== 'string') fail(`${where} has no English name.`);
    if (typeof change.unitAr !== 'string' || typeof change.unitEn !== 'string') {
      fail(`${where} is missing its unit labels.`);
    }
    if (change.price !== null && !(Number.isFinite(change.price) && change.price >= 0)) {
      fail(`${where} has an invalid price.`);
    }
    if (typeof change.available !== 'boolean') fail(`${where} has no availability flag.`);
  });

  const seen = new Set();
  for (const change of changes) {
    if (seen.has(change.id)) fail(`Duplicate change for "${change.id}".`);
    seen.add(change.id);
  }

  return changes;
}

export async function writeMenuOverrides(root, changes, revision) {
  const target = path.join(root, 'src/data/menuOverrides.ts');
  const source = `// Written by \`npm run menu:apply\` — this file is the published version of the
// changes Mariam exported from the local dashboard.
import type { MenuItem } from '../types';

export const MENU_REVISION = ${JSON.stringify(revision)};

export const MENU_OVERRIDES: Array<Partial<MenuItem> & { id: string }> = ${JSON.stringify(
    changes,
    null,
    2,
  )};
`;

  await writeFile(
    target,
    await format(source, { ...(await resolveConfig(target)), parser: 'typescript' }),
    'utf8',
  );
  return target;
}
