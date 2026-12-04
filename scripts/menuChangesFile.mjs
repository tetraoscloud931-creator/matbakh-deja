import path from 'node:path';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

export const CATEGORY_IDS = new Set(['grills', 'casseroles', 'frozen', 'cooking', 'desserts']);

const PHOTO_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const DATA_URL = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/;
const MAX_PHOTO_BYTES = 3_000_000;

function fail(message) {
  throw new Error(message);
}

function overridesPath(root) {
  return path.join(root, 'src/data/menuOverrides.json');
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

export function validateMenuPhotos(payload) {
  const photos = Array.isArray(payload?.photos) ? payload.photos : [];
  photos.forEach((photo, index) => {
    const where = `photo #${index + 1}`;
    if (!photo || typeof photo !== 'object') fail(`${where} is not an object.`);
    if (typeof photo.id !== 'string' || !/^[a-z0-9-]{1,64}$/i.test(photo.id)) {
      fail(`${where} has an invalid id.`);
    }
    if (typeof photo.dataUrl !== 'string' || !DATA_URL.test(photo.dataUrl)) {
      fail(`${where} is not a JPG, PNG or WebP data URL.`);
    }
    const bytes = Buffer.from(photo.dataUrl.split(',')[1], 'base64').length;
    if (bytes > MAX_PHOTO_BYTES) fail(`${where} is larger than 3 MB.`);
  });
  return photos;
}

async function readExistingChanges(root) {
  try {
    const parsed = JSON.parse(await readFile(overridesPath(root), 'utf8'));
    return Array.isArray(parsed.changes) ? parsed.changes : [];
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

async function savePhoto(root, photo) {
  const match = DATA_URL.exec(photo.dataUrl);
  const extension = PHOTO_TYPES[match[1]];
  const folder = path.join(root, 'public/dishes');
  await mkdir(folder, { recursive: true });
  await writeFile(path.join(folder, `${photo.id}.${extension}`), Buffer.from(match[2], 'base64'));
  return `/dishes/${photo.id}.${extension}`;
}

/**
 * Merges a dashboard save into the published overrides. Exports only contain
 * items that differ from the published menu, so previously published edits are
 * kept as-is instead of being replaced.
 */
export async function writeMenuOverrides(root, changes, revision, photos = []) {
  const merged = new Map((await readExistingChanges(root)).map((change) => [change.id, change]));

  for (const change of changes) merged.set(change.id, change);

  const savedPhotos = [];
  for (const photo of photos) {
    const imageUrl = await savePhoto(root, photo);
    const current = merged.get(photo.id) ?? { id: photo.id };
    merged.set(photo.id, { ...current, imageUrl });
    savedPhotos.push({ id: photo.id, path: imageUrl });
  }

  const target = overridesPath(root);
  const payload = { revision, changes: [...merged.values()] };
  await writeFile(target, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  return { target, photos: savedPhotos };
}
