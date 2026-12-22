import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import i18n from '../i18n';
import NotFound from './NotFound';

describe('NotFound', () => {
  it('renders translated Spanish copy, CTAs, and a main landmark', async () => {
    await i18n.changeLanguage('es');

    render(
      <MemoryRouter>
        <NotFound />
      </MemoryRouter>,
    );

    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Esta ruta no existe' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Volver al inicio' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Abrir terminal' })).toHaveAttribute('href', '/dashboard');

    await i18n.changeLanguage('en');
  });
});
