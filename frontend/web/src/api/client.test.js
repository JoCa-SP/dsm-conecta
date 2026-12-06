import { expect, test } from 'vitest';
import { getWebSocketUrl } from './client';

test('uses an insecure WebSocket for a local HTTP API', () => {
  expect(getWebSocketUrl('http://localhost:8000/api/v1')).toBe(
    'ws://localhost:8000/ws',
  );
});

test('uses a secure WebSocket for an HTTPS API', () => {
  expect(getWebSocketUrl('https://api.example.test/api/v1')).toBe(
    'wss://api.example.test/ws',
  );
});

test('uses the frontend origin when no API URL is configured', () => {
  expect(getWebSocketUrl('', 'https://app.example.test')).toBe(
    'wss://app.example.test/ws',
  );
});
