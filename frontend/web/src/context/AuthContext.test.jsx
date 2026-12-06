import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import { login as apiLogin } from '../api/endpoints';
import { AuthProvider } from './AuthContext';
import { useAuth } from './useAuth';

vi.mock('../api/endpoints', () => ({
  login: vi.fn(),
}));

function AuthProbe() {
  const { login, user } = useAuth();

  return (
    <>
      <button type="button" onClick={() => login('admin@example.test', 'secret')}>
        Sign in
      </button>
      {user && <p>{user.email}</p>}
    </>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  apiLogin.mockResolvedValue({ data: { access_token: 'test-token' } });
});

test('sends email and password as separate login arguments', async () => {
  render(
    <AuthProvider>
      <AuthProbe />
    </AuthProvider>,
  );

  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

  await waitFor(() => {
    expect(apiLogin).toHaveBeenCalledWith('admin@example.test', 'secret');
  });
  expect(await screen.findByText('admin@example.test')).toBeInTheDocument();
});
