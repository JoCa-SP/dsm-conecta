import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import ConsentBanner from './ConsentBanner';

test('confirms the privacy notice without sending consent to an API', () => {
  render(<ConsentBanner />);

  fireEvent.click(screen.getByRole('button', { name: 'Entendi' }));

  expect(screen.getByRole('status')).toHaveTextContent(
    'Aviso de privacidade aceito. Nenhum dado foi enviado.',
  );
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
