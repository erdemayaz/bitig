/**
 * Dynamically loads the ESM-only Puppeteer package from CommonJS modules.
 */
export async function loadPuppeteer() {
  return (await import('puppeteer')).default;
}
