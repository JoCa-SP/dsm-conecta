import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import App from './App';

test('renderiza a página inicial do DSM Conecta', () => {
  render(<App />);
  const headingElement = screen.getByRole('heading', { name: /DSM Conecta/i });
  expect(headingElement).toBeInTheDocument();
});