import { render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import Dashboard from './Dashboard';

vi.mock('../../hooks/useWebSocket', () => ({
  useWebSocket: vi.fn(() => ({ isConnected: true })),
}));

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

test('shows clearly labeled sample readings with the current date and time', () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-12-06T15:30:00'));
  vi.spyOn(Math, 'random').mockReturnValue(0);

  render(<Dashboard />);

  expect(screen.getByRole('status')).toHaveTextContent(
    'WebSocket: 🟢 Conectado',
  );
  expect(screen.getByText('Leituras de exemplo; não são dados reais de sensores.'))
    .toBeInTheDocument();
  expect(screen.getAllByText('Contagem: 10')).toHaveLength(3);
  expect(screen.getByText(/06\/12\/2026, 15:30:00/)).toBeInTheDocument();
});
