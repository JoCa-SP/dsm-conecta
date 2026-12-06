import { render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import Dashboard from './Dashboard';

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
    'Estes dados são fictícios',
  );
  expect(screen.getAllByText('Contagem: 10')).toHaveLength(3);
  expect(screen.getByText(/06\/12\/2026, 15:30:00/)).toBeInTheDocument();
});
