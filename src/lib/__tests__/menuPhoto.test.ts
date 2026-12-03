import { describe, expect, it } from 'vitest';
import { normalizeMenuPhotoUrl } from '../menuPhoto';

describe('normalizeMenuPhotoUrl', () => {
  it('accepts hosted and bundled dish photos', () => {
    expect(normalizeMenuPhotoUrl('https://example.com/kofta.webp')).toBe(
      'https://example.com/kofta.webp',
    );
    expect(normalizeMenuPhotoUrl('/dishes/mandi.jpg')).toBe('/dishes/mandi.jpg');
  });

  it('rejects unsafe links and clears blank values', () => {
    expect(normalizeMenuPhotoUrl('javascript:alert(1)')).toBeNull();
    expect(normalizeMenuPhotoUrl('data:text/html;base64,abc123')).toBeNull();
    expect(normalizeMenuPhotoUrl('   ')).toBe('');
  });
});
