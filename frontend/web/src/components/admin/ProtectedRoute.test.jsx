import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import ProtectedRoute from './ProtectedRoute';

vi.mock('../../context/useAuth', () => ({
  useAuth: vi.fn(),
}));

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

function renderProtectedRoute() {
  return render(
    <MemoryRouter initialEntries={['/admin']}>
      <Routes>
        <Route path="/login" element={<p>Login</p>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/admin" element={<p>Painel</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

test('allows direct panel access during local development', () => {
  vi.stubEnv('DEV', true);
  useAuth.mockReturnValue({ user: null });

  renderProtectedRoute();

  expect(screen.getByText('Painel')).toBeInTheDocument();
  expect(screen.queryByText('Login')).not.toBeInTheDocument();
});

test('keeps requiring login outside local development', () => {
  vi.stubEnv('DEV', false);
  useAuth.mockReturnValue({ user: null });

  renderProtectedRoute();

  expect(screen.getByText('Login')).toBeInTheDocument();
  expect(screen.queryByText('Painel')).not.toBeInTheDocument();
});
