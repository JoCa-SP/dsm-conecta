import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { expect, test } from 'vitest';
import { AuthProvider } from '../../context/AuthContext';
import Header from './Header';

function CurrentPath() {
  const location = useLocation();
  return <output>{location.pathname}</output>;
}

test('admin can log out and is sent to the login page', async () => {
  window.localStorage.setItem('access_token', 'admin-token');
  window.localStorage.setItem('admin_email', 'admin@example.test');

  render(
    <MemoryRouter initialEntries={['/admin']}>
      <AuthProvider>
        <Header />
        <CurrentPath />
      </AuthProvider>
    </MemoryRouter>,
  );

  fireEvent.click(screen.getByRole('button', { name: 'Sair' }));

  expect(await screen.findByText('/login')).toBeInTheDocument();
  expect(window.localStorage.getItem('access_token')).toBeNull();
  expect(window.localStorage.getItem('admin_email')).toBeNull();
});
