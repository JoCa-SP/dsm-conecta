import { describe, expect, it } from 'vitest';
import { parseEventQr } from './eventQr';

const eventToken = 'aBcdefghijklmnopqrstuvwxyz_0123456789-AB';

describe('parseEventQr', () => {
  it('accepts a raw event token', () => {
    expect(parseEventQr(eventToken)).toBe(eventToken);
  });

  it('extracts the token from the official QR format', () => {
    expect(parseEventQr(`dsmconecta:event:${eventToken}`)).toBe(eventToken);
  });

  it('rejects event ids and malformed QR values', () => {
    expect(() => parseEventQr('123')).toThrow('QR Code inválido');
  });
});
