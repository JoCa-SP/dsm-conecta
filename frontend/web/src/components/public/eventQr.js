const TOKEN_PATTERN = /^[A-Za-z0-9_-]{20,64}$/;

export function parseEventQr(value) {
  const text = value.trim();
  const prefixed = text.match(/^dsmconecta:event:([A-Za-z0-9_-]{20,64})$/);
  const token = prefixed ? prefixed[1] : text;

  if (!TOKEN_PATTERN.test(token)) {
    throw new Error('QR Code inválido. Use o código QR oficial do evento.');
  }

  return token;
}
