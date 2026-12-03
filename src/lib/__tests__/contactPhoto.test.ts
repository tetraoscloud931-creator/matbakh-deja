import { describe, expect, it } from 'vitest';
import { normalizeContactPhotoUrl } from '../contactPhoto';

describe('normalizeContactPhotoUrl', () => {
  it('accepts web, root-relative, and image data URLs', () => {
    expect(normalizeContactPhotoUrl('https://example.com/mariam.jpg')).toBe(
      'https://example.com/mariam.jpg',
    );
    expect(normalizeContactPhotoUrl('http://example.com/mariam.png')).toBe(
      'http://example.com/mariam.png',
    );
    expect(normalizeContactPhotoUrl('/images/mariam.webp')).toBe('/images/mariam.webp');
    expect(normalizeContactPhotoUrl('data:image/jpeg;base64,abc123')).toBe(
      'data:image/jpeg;base64,abc123',
    );
  });

  it('rejects unsafe or non-image URLs', () => {
    expect(normalizeContactPhotoUrl('javascript:alert(1)')).toBeNull();
    expect(normalizeContactPhotoUrl('data:text/html;base64,abc123')).toBeNull();
    expect(normalizeContactPhotoUrl('not a url')).toBeNull();
    expect(normalizeContactPhotoUrl('//example.com/avatar.jpg')).toBeNull();
  });

  it('treats blank input as no photo', () => {
    expect(normalizeContactPhotoUrl('   ')).toBe('');
  });
});
