import { describe, expect, it } from 'vitest';
import { buildOrderMessage, normalizeEgyptianPhone, whatsappLink } from '../whatsapp';
import type { OrderLine } from '../../types';

const lines: OrderLine[] = [
  {
    id: 'g1',
    name: 'Rice meal',
    qty: 2,
    unitPrice: 110,
    lineTotal: 220,
    priceOnWa: false,
    nuts: false,
  },
  { id: 'd1', name: 'Brownies', qty: 1, unitPrice: 0, lineTotal: 0, priceOnWa: true, nuts: true },
];

describe('buildOrderMessage', () => {
  it('replaces template variables and appends customer details', () => {
    const message = buildOrderMessage(
      lines,
      {
        name: 'Sara',
        area: 'Maadi',
        phone: '01012345678',
        date: '2026-12-10',
        time: 'evening',
        notes: 'Extra nuts',
      },
      'Hello {name}. Items:\n{items}\nTotal {total}\nPickup {date}',
      220,
      'en',
    );

    expect(message).toContain('Hello Sara');
    expect(message).toContain('2 × Rice meal — (220 EGP)');
    expect(message).toContain('1 × Brownies (+ زبيب ومكسرات) — (Price on WhatsApp)');
    expect(message).toContain('Total 220');
    expect(message).toContain('Pickup 2026-12-10');
    expect(message).toContain('Pickup time: Evening (4pm – 7pm)');
    expect(message).toContain('Area: Maadi');
    expect(message).toContain('Notes: Extra nuts');
  });
});

describe('WhatsApp helpers', () => {
  it('normalizes Egyptian numbers', () => {
    expect(normalizeEgyptianPhone('01038856644')).toBe('201038856644');
    expect(normalizeEgyptianPhone('+20 103 885 6644')).toBe('201038856644');
    expect(normalizeEgyptianPhone('abc')).toBeNull();
  });

  it('encodes the message in the wa.me link', () => {
    const link = whatsappLink('line one\nline two', '201038856644');
    expect(link).toBe('https://wa.me/201038856644?text=line%20one%0Aline%20two');
  });
});
