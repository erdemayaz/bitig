import * as fs from 'fs';
import * as path from 'path';

let cachedPagedScript: string | null = null;

/**
 * Loads and caches the local pagedjs polyfill bundle for offline-safe HTML compilation.
 */
export function getPagedPolyfillScript(): string {
  if (cachedPagedScript !== null) {
    return cachedPagedScript;
  }

  // Resolve package root via its exported entry (pagedjs/package.json is not in its exports map).
  const entryPath = require.resolve('pagedjs');
  const scriptPath = path.resolve(path.dirname(entryPath), '..', 'dist', 'paged.polyfill.js');
  const raw = fs.readFileSync(scriptPath, 'utf8');
  // Prevent any literal </script> inside the bundle from closing the inline <script> tag.
  cachedPagedScript = raw.replace(/<\/script/gi, '<\\/script');
  return cachedPagedScript;
}

/**
 * Waits for Paged.js pagination to finish in Puppeteer when the HTML includes the readiness hook.
 */
export async function waitForPagedReady(
  page: { waitForFunction?: (fn: string, options?: { timeout?: number }) => Promise<unknown> },
  htmlContent: string
): Promise<void> {
  if (htmlContent.includes('__BITIG_PAGED_READY__') && typeof page.waitForFunction === 'function') {
    await page.waitForFunction('window.__BITIG_PAGED_READY__ === true', { timeout: 30000 });
  }
}
