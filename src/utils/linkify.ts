const SAFE_URL_SCHEMES = ['http:', 'https:'];

export function linkifyText(text: string): string {
  const urlRegex = /(?:https?:\/\/)[^\s<>"]+/g;
  
  return text.replace(urlRegex, (url) => {
    try {
      const parsed = new URL(url);
      if (SAFE_URL_SCHEMES.includes(parsed.protocol)) {
        const escaped = url
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
        return `<a href="${escaped}" target="_blank" rel="noopener noreferrer" class="text-xelma-blue hover:underline">${escaped}</a>`;
      }
      return url;
    } catch {
      return url;
    }
  });
}
