export interface SiteMeta {
  title: string;
  icon: string;
}

const getFaviconFromUrl = (url: string): string => {
  try {
    const u = new URL(url);
    return `https://www.google.com/s2/favicons?domain=${u.hostname}&sz=64`;
  } catch {
    return '';
  }
};

export const fetchSiteMeta = async (url: string): Promise<SiteMeta> => {
  // Normalize URL
  let normalizedUrl = url;
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    normalizedUrl = 'https://' + url;
  }

  // Use Google favicon service as primary icon source (works for most sites)
  const icon = getFaviconFromUrl(normalizedUrl);

  // Try to get title via a CORS proxy or microlink
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    const mlUrl = `https://api.microlink.io/?url=${encodeURIComponent(normalizedUrl)}&meta=true`;
    const res = await fetch(mlUrl, { signal: controller.signal });
    clearTimeout(timeout);

    if (res.ok) {
      const data = await res.json();
      if (data.status === 'success') {
        const title = data.data?.title || extractDomain(normalizedUrl);
        const mlIcon =
          data.data?.logo?.url ||
          data.data?.image?.url ||
          icon;
        return { title, icon: mlIcon };
      }
    }
  } catch {
    // fallback
  }

  return {
    title: extractDomain(normalizedUrl),
    icon,
  };
};

export const extractDomain = (url: string): string => {
  try {
    const u = new URL(url);
    return u.hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
};

export const getMicrolinkScreenshot = (url: string): string => {
  return `https://api.microlink.io/?url=${encodeURIComponent(url)}&screenshot=true&embed=screenshot.url&meta=false`;
};
