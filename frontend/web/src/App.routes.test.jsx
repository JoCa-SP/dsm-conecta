import { render, screen } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import { getEventos, getNoticias } from './api/endpoints';
import App from './App';

vi.mock('./api/endpoints', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    getEventos: vi.fn(),
    getNoticias: vi.fn(),
  };
});

beforeEach(() => {
  window.history.pushState({}, '', '/');
  vi.clearAllMocks();
  getEventos.mockResolvedValue({ data: '<!doctype html>' });
  getNoticias.mockResolvedValue({ data: '<!doctype html>' });
});

test.each([
  ['/projetos', /Projetos dos Estudantes/i, 'Aplicativo de Mobilidade Urbana'],
  ['/agenda', /Agenda de Eventos/i, '15/09/2026'],
])('opens the public page at %s when the API returns unexpected data', async (path, heading, content) => {
  window.history.pushState({}, '', path);

  render(<App />);

  expect(await screen.findByRole('heading', { name: heading })).toBeInTheDocument();
  expect(await screen.findByRole('status')).toHaveTextContent('Exibindo exemplos');
  expect(await screen.findByText(content)).toBeInTheDocument();
});

test('renders event descriptions using the API content fields', async () => {
  getEventos.mockResolvedValue({
    data: [{
      id: 1,
      titulo: 'Evento retornado pela API',
      data_criacao: '2026-01-15T12:00:00',
      corpo: 'Descrição vinda da API',
    }],
  });
  window.history.pushState({}, '', '/agenda');

  render(<App />);

  expect(await screen.findByText('Descrição vinda da API')).toBeInTheDocument();
});

test('shows demo projects when the API returns an empty list', async () => {
  getNoticias.mockResolvedValue({ data: [] });
  window.history.pushState({}, '', '/projetos');

  render(<App />);

  expect(
    await screen.findByText('Aplicativo de Mobilidade Urbana'),
  ).toBeInTheDocument();
  expect(await screen.findByRole('status')).toHaveTextContent(
    'Exibindo exemplos demonstrativos',
  );
});

test('shows demo events when the API returns an empty list', async () => {
  getEventos.mockResolvedValue({ data: [] });
  window.history.pushState({}, '', '/agenda');

  render(<App />);

  expect(await screen.findByText('Fatec Portas Abertas')).toBeInTheDocument();
  expect(await screen.findByRole('status')).toHaveTextContent(
    'Exibindo exemplos demonstrativos',
  );
});
