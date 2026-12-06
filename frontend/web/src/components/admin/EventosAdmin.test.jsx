import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, expect, test, vi } from 'vitest';
import { criarEvento, listarEventosDisponiveis } from '../../api/endpoints';
import EventosAdmin from './EventosAdmin';

vi.mock('../../api/endpoints', () => ({
  criarEvento: vi.fn(),
  listarEventosDisponiveis: vi.fn(),
}));

beforeEach(() => {
  vi.clearAllMocks();
  listarEventosDisponiveis.mockResolvedValue({ data: [] });
});

test('cria evento com coordenadas e apresenta seu QR Code', async () => {
  criarEvento.mockResolvedValue({
    data: {
      id: 8,
      titulo: 'Seminário DSM',
      inicio: '2027-01-03T10:00:00Z',
      fim: '2027-01-03T12:00:00Z',
      qr_token: 'a'.repeat(43),
    },
  });
  render(
    <MemoryRouter>
      <EventosAdmin />
    </MemoryRouter>,
  );

  fireEvent.change(screen.getByLabelText('Nome do evento'), {
    target: { value: 'Seminário DSM' },
  });
  fireEvent.change(screen.getByLabelText('Início'), {
    target: { value: '2027-01-03T10:00' },
  });
  fireEvent.change(screen.getByLabelText('Encerramento'), {
    target: { value: '2027-01-03T12:00' },
  });
  fireEvent.change(screen.getByLabelText('Latitude'), {
    target: { value: '-23.55' },
  });
  fireEvent.change(screen.getByLabelText('Longitude'), {
    target: { value: '-46.63' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Criar evento e gerar QR' }));

  await waitFor(() => {
    expect(criarEvento).toHaveBeenCalledWith({
      titulo: 'Seminário DSM',
      inicio: new Date('2027-01-03T10:00').toISOString(),
      fim: new Date('2027-01-03T12:00').toISOString(),
      latitude: -23.55,
      longitude: -46.63,
    });
  });
  expect(
    await screen.findByRole('img', { name: 'QR Code de presença: Seminário DSM' }),
  ).toBeInTheDocument();
});

test('não cria evento quando somente uma coordenada foi informada', async () => {
  render(
    <MemoryRouter>
      <EventosAdmin />
    </MemoryRouter>,
  );
  fireEvent.change(screen.getByLabelText('Nome do evento'), {
    target: { value: 'Seminário DSM' },
  });
  fireEvent.change(screen.getByLabelText('Início'), {
    target: { value: '2027-01-03T10:00' },
  });
  fireEvent.change(screen.getByLabelText('Encerramento'), {
    target: { value: '2027-01-03T12:00' },
  });
  fireEvent.change(screen.getByLabelText('Latitude'), {
    target: { value: '-23.55' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Criar evento e gerar QR' }));

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Informe latitude e longitude juntas ou deixe ambas vazias.',
  );
  expect(criarEvento).not.toHaveBeenCalled();
});
