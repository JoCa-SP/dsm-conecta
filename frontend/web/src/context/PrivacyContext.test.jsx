import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import { excluirDadosSessao, registrarConsentimento } from '../api/endpoints';
import ConsentBanner from '../components/public/ConsentBanner';
import { PrivacyProvider } from './PrivacyContext';

vi.mock('../api/endpoints', () => ({
  excluirDadosSessao: vi.fn(),
  registrarConsentimento: vi.fn(),
}));

function renderBanner() {
  return render(
    <PrivacyProvider>
      <ConsentBanner />
    </PrivacyProvider>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
});

test('shows an error and does not save consent when the API rejects it', async () => {
  const apiError = new Error('Request failed');
  apiError.response = { data: { detail: 'API indisponível' } };
  registrarConsentimento.mockRejectedValue(apiError);
  renderBanner();

  fireEvent.click(screen.getByRole('button', { name: 'Aceitar e continuar' }));

  expect(await screen.findByRole('alert')).toHaveTextContent('API indisponível');
  expect(window.localStorage.getItem('dsm_consentimento')).toBeNull();
});

test('keeps consent active and reports failure if revocation fails', async () => {
  window.localStorage.setItem('dsm_consentimento', 'true');
  excluirDadosSessao.mockRejectedValue(new Error('Request failed'));
  renderBanner();

  fireEvent.click(screen.getByRole('button', { name: 'Revogar consentimento' }));

  await waitFor(() => {
    expect(screen.getByRole('button', { name: 'Revogar consentimento' })).toBeInTheDocument();
  });
  expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível revogar');
  expect(window.localStorage.getItem('dsm_consentimento')).toBe('true');
});
