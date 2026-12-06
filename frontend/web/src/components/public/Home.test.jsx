// src/components/__tests__/Home.test.jsx
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { getMetricasGerais } from '../../api/endpoints';
import Home from '../public/Home';

vi.mock('../../api/endpoints', () => ({
  getMetricasGerais: vi.fn(),
}));

describe('Home component', () => {
  it('deve renderizar o título do projeto', () => {
    getMetricasGerais.mockResolvedValue({ data: null });
    render(<Home />);
    expect(screen.getByRole('heading', { name: /DSM Conecta/i })).toBeInTheDocument();
  });

  it('deve renderizar o título principal', () => {
    getMetricasGerais.mockResolvedValue({ data: null });
    render(<Home />);
    expect(screen.getByText(/Curso Superior de Tecnologia em Desenvolvimento de Software Multiplataforma/i)).toBeInTheDocument();
  });
});