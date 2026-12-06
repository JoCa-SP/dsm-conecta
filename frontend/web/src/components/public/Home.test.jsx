// src/components/__tests__/Home.test.jsx
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import Home from '../public/Home';

describe('Home component', () => {
  it('deve renderizar o título do projeto', () => {
    render(<Home />);
    expect(screen.getByRole('heading', { name: /DSM Conecta/i })).toBeInTheDocument();
  });

  it('deve renderizar o título principal', () => {
    render(<Home />);
    expect(screen.getByText(/Curso Superior de Tecnologia em Desenvolvimento de Software Multiplataforma/i)).toBeInTheDocument();
  });
});