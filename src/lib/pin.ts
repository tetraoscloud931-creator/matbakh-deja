import { isRecord, readStorage, writeStorage } from './storage';

const PIN_HASH_KEY = 'matbakh-deja:v1:pin';
const ITERATIONS = 210_000;

export interface PinRecord {
  salt: string;
  hash: string;
  iterations: number;
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function fromHex(value: string): Uint8Array | null {
  if (!/^[0-9a-f]+$/i.test(value) || value.length % 2 !== 0) return null;
  const bytes = new Uint8Array(value.length / 2);
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(value.slice(index * 2, index * 2 + 2), 16);
  }
  return bytes;
}

async function derive(pin: string, salt: string, iterations: number): Promise<string> {
  const key = await globalThis.crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(pin),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bytes = fromHex(salt);
  if (!bytes) throw new Error('Invalid PIN salt');
  const saltBuffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(saltBuffer).set(bytes);
  const bits = await globalThis.crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: saltBuffer, iterations, hash: 'SHA-256' },
    key,
    256,
  );
  return toHex(new Uint8Array(bits));
}

export async function hashPin(pin: string, fixedSalt?: string): Promise<PinRecord> {
  const salt = fixedSalt ?? toHex(globalThis.crypto.getRandomValues(new Uint8Array(16)));
  return { salt, hash: await derive(pin, salt, ITERATIONS), iterations: ITERATIONS };
}

export async function verifyPin(pin: string, record: PinRecord | null): Promise<boolean> {
  if (!record || !pin || !/^[0-9a-f]{64}$/i.test(record.hash)) return false;
  if (!fromHex(record.salt) || record.iterations < 100_000 || record.iterations > 1_000_000)
    return false;
  const expected = await derive(pin, record.salt, record.iterations);
  return expected === record.hash.toLowerCase();
}

export function loadPinRecord(): PinRecord | null {
  const stored = readStorage<unknown>(PIN_HASH_KEY, null);
  if (!isRecord(stored)) return null;
  const { salt, hash, iterations } = stored;
  if (typeof salt !== 'string' || typeof hash !== 'string' || typeof iterations !== 'number')
    return null;
  if (iterations < 100_000 || iterations > 1_000_000) return null;
  return { salt, hash, iterations };
}

export function savePinRecord(record: PinRecord | null): void {
  if (record) writeStorage(PIN_HASH_KEY, record);
  else localStorage.removeItem(PIN_HASH_KEY);
}

export function getSetupKey(): string {
  return import.meta.env.VITE_DASHBOARD_SETUP_KEY?.trim() ?? '';
}

export function isSetupKeyConfigured(): boolean {
  return getSetupKey().length > 0;
}
