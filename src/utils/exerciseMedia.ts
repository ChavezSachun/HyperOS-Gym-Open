// Los ejercicios guardados o restaurados pueden conservar referencias del catálogo anterior.
export function isLegacyCatalogPhoto(url: URL): boolean {
  const path = url.pathname.toLowerCase();
  const jsDelivr = /^(?:[a-z0-9-]+\.)?jsdelivr\.net$/.test(url.hostname);
  if (jsDelivr) return /^\/gh\/yuhonas\/free-exercise-db(?:@[^/]+)?\/exercises\//.test(path);
  if (url.hostname === 'raw.githubusercontent.com') {
    return /^\/yuhonas\/free-exercise-db\/(?:refs\/(?:heads|tags)\/)?[^/]+\/exercises\//.test(path);
  }
  return false;
}
