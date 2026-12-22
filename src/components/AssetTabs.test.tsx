import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, useSearchParams } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import { AssetTabs } from './AssetTabs';
import { ASSETS } from '../constants/assets';

/** Surfaces the live `?asset=` query param so it can be asserted on. */
function SearchParamsProbe() {
  const [searchParams] = useSearchParams();
  return <div data-testid="asset-param">{searchParams.get('asset') ?? ''}</div>;
}

function renderAssetTabs(initialEntry: string, onAssetChange?: (asset: string) => void) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <AssetTabs onAssetChange={onAssetChange} />
      <SearchParamsProbe />
    </MemoryRouter>,
  );
}

const tabs = () => screen.getAllByRole('tab');
const activeTab = () => tabs().find((tab) => tab.getAttribute('aria-selected') === 'true');

describe('AssetTabs (#1157)', () => {
  it('defaults to XLM when no ?asset= param is present', () => {
    renderAssetTabs('/dashboard');

    // No ?asset= param is written to the URL for the default case - the
    // component only normalizes (and writes) when the param is present but
    // invalid. Only the rendered selection is asserted here.
    expect(activeTab()).toHaveAttribute('id', 'asset-tab-XLM');
  });

  it('normalizes an invalid ?asset= value to XLM', () => {
    renderAssetTabs('/dashboard?asset=DOGE');

    expect(screen.getByTestId('asset-param')).toHaveTextContent('XLM');
    expect(activeTab()).toHaveAttribute('id', 'asset-tab-XLM');
  });

  it('respects a valid ?asset= param on mount', () => {
    renderAssetTabs('/dashboard?asset=BTC');

    expect(screen.getByTestId('asset-param')).toHaveTextContent('BTC');
    expect(activeTab()).toHaveAttribute('id', 'asset-tab-BTC');
  });

  it('moves selection with ArrowRight/ArrowLeft and wraps at the ends', () => {
    renderAssetTabs('/dashboard?asset=XLM');

    const xlmIndex = ASSETS.indexOf('XLM');
    fireEvent.keyDown(tabs()[xlmIndex], { key: 'ArrowRight' });
    const nextAsset = ASSETS[(xlmIndex + 1) % ASSETS.length];
    expect(screen.getByTestId('asset-param')).toHaveTextContent(nextAsset);

    const nextIndex = ASSETS.indexOf(nextAsset);
    fireEvent.keyDown(tabs()[nextIndex], { key: 'ArrowLeft' });
    expect(screen.getByTestId('asset-param')).toHaveTextContent('XLM');
  });

  it('moves selection to the first/last asset with Home/End', () => {
    renderAssetTabs(`/dashboard?asset=${ASSETS[0]}`);

    fireEvent.keyDown(activeTab()!, { key: 'End' });
    expect(screen.getByTestId('asset-param')).toHaveTextContent(ASSETS[ASSETS.length - 1]);

    fireEvent.keyDown(activeTab()!, { key: 'Home' });
    expect(screen.getByTestId('asset-param')).toHaveTextContent(ASSETS[0]);
  });

  it('calls onAssetChange with the newly selected asset on click', () => {
    const onAssetChange = vi.fn();
    renderAssetTabs('/dashboard?asset=XLM', onAssetChange);

    const btcTab = screen.getByRole('tab', { name: /Bitcoin/i });
    fireEvent.click(btcTab);

    expect(onAssetChange).toHaveBeenCalledWith('BTC');
  });

  it('calls onAssetChange via keyboard navigation too', () => {
    const onAssetChange = vi.fn();
    renderAssetTabs('/dashboard?asset=XLM', onAssetChange);

    fireEvent.keyDown(activeTab()!, { key: 'ArrowRight' });

    expect(onAssetChange).toHaveBeenCalledTimes(1);
  });
});
