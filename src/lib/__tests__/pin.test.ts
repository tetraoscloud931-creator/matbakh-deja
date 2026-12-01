import { describe, expect, it } from 'vitest';
import { hashPin, verifyPin } from '../pin';

const salt = 'a1b2c3d4e5f60718293a4b5c6d7e8f90';

describe('PIN derivation', () => {
  it('is deterministic for a fixed salt and distinguishes different PINs', async () => {
    const first = await hashPin('a-strong-pin', salt);
    const second = await hashPin('a-strong-pin', salt);
    const third = await hashPin('another-pin', salt);

    expect(first.hash).toMatch(/^[a-f0-9]{64}$/);
    expect(first.hash).toBe(second.hash);
    expect(first.hash).not.toBe(third.hash);
  });

  it('uses a distinct random salt for each newly created PIN', async () => {
    const first = await hashPin('same-pin');
    const second = await hashPin('same-pin');

    expect(first.salt).not.toBe(second.salt);
    expect(first.hash).not.toBe(second.hash);
    expect(first.iterations).toBeGreaterThanOrEqual(100_000);
  });

  it('verifies the correct PIN and rejects wrong or malformed records', async () => {
    const record = await hashPin('correct-pin', salt);

    expect(await verifyPin('correct-pin', record)).toBe(true);
    expect(await verifyPin('wrong-pin', record)).toBe(false);
    expect(await verifyPin('correct-pin', null)).toBe(false);
    expect(
      await verifyPin('correct-pin', {
        salt: 'zz',
        hash: record.hash,
        iterations: record.iterations,
      }),
    ).toBe(false);
  });
});
