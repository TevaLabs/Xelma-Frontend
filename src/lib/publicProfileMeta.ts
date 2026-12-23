const DEFAULT_TITLE = 'Xelma — Stellar Prediction Market';

const META_SELECTORS = [
  'meta[name="description"]',
  'meta[property="og:title"]',
  'meta[property="og:description"]',
  'meta[name="twitter:title"]',
  'meta[name="twitter:description"]',
] as const;

type MetaSnapshot = {
  element: HTMLMetaElement;
  content: string | null;
};

function updateMeta(selector: string, content: string): MetaSnapshot | null {
  const element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) return null;

  const previousContent = element.getAttribute('content');
  element.setAttribute('content', content);
  return { element, content: previousContent };
}

/** Sets share-friendly metadata for a public profile and restores the page defaults on cleanup. */
export function setPublicProfileMetadata(handle: string, displayName: string): () => void {
  const previousTitle = document.title;
  const profileTitle = `@${handle} | ${displayName} on Xelma`;
  const description = `View @${handle}'s public trader profile on Xelma, the Stellar prediction market.`;

  document.title = profileTitle;
  const snapshots = META_SELECTORS.map((selector) => {
    const content = selector.includes('description') ? description : profileTitle;
    return updateMeta(selector, content);
  }).filter((snapshot): snapshot is MetaSnapshot => snapshot !== null);

  return () => {
    document.title = previousTitle || DEFAULT_TITLE;
    snapshots.forEach(({ element, content }) => {
      if (content === null) element.removeAttribute('content');
      else element.setAttribute('content', content);
    });
  };
}
