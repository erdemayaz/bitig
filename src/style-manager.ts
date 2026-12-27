import * as fs from 'fs';
import * as path from 'path';
import { BookConfig } from './book-config';
import { Locale } from './locale';
import { PREDEFINED_THEMES } from './styles';
import { consoleLogger, ILogger } from './types';
import { ThemeNotFoundError } from './errors';

export const PAGED_SCREEN_CSS = `@media screen {
  html,
  body {
    background-color: transparent !important;
    margin: 0 !important;
    padding: 0 !important;
  }

  .pagedjs_pages {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 24px;
    padding: 8px 16px 40px 16px;
    box-sizing: border-box;
    transform-origin: top center;
  }

  .pagedjs_page {
    background-color: #ffffff;
    box-shadow: 0 2px 12px rgba(20, 20, 18, 0.08);
    border-radius: 2px;
    flex-shrink: 0;
  }
}`;

const SCREEN_PREVIEW_CSS = `@media screen {
  html {
    background-color: transparent;
  }

  body {
    background-color: transparent !important;
    margin: 0 auto !important;
    padding: 8px 16px 40px 16px !important;
    max-width: 210mm;
    box-sizing: border-box;
  }

  .cover-page,
  .copyright-page,
  .toc-page,
  .book-body {
    background-color: #ffffff;
    box-shadow: 0 2px 12px rgba(20, 20, 18, 0.08);
    border-radius: 2px;
    box-sizing: border-box;
    width: 100%;
    max-width: none;
    margin: 0 auto 24px auto !important;
    padding: clamp(24px, 8%, 3cm);
    min-height: 297mm;
  }

  .cover-page {
    height: auto;
    padding: clamp(24px, 8%, 2cm) !important;
  }

  .page-break {
    height: 0;
    margin: 2.5rem 0;
    border-top: 1px dashed rgba(0, 0, 0, 0.14);
  }
}`;

export class StyleManager {
  public themeName: string;
  public customCSS: string;
  public customCSSPath: string;
  private readonly logger: ILogger;

  constructor(logger: ILogger = consoleLogger) {
    this.themeName = 'serif';
    this.customCSS = '';
    this.customCSSPath = '';
    this.logger = logger;
  }

  /**
   * Set a predefined theme.
   * @param themeName - Options: 'serif', 'sans-serif', 'academic'
   */
  public usePredefinedTheme(themeName: string): void {
    if (Object.prototype.hasOwnProperty.call(PREDEFINED_THEMES, themeName)) {
      this.themeName = themeName;
      this.customCSS = '';
      this.customCSSPath = '';
    } else {
      this.logger.warn(`Warning: Theme "${themeName}" is not predefined. Defaulting to "serif".`);
      this.themeName = 'serif';
    }
  }

  /**
   * Loads custom CSS from a file path.
   * @param cssPath
   */
  public useCustomTheme(cssPath: string): void {
    if (!cssPath) return;

    const absolutePath = path.resolve(cssPath);
    if (!fs.existsSync(absolutePath)) {
      throw new ThemeNotFoundError(cssPath);
    }

    this.customCSSPath = absolutePath;
    this.customCSS = fs.readFileSync(absolutePath, 'utf8').trim();
  }

  /**
   * Get raw CSS code for the active theme.
   * @returns string
   */
  public getCSS(): string {
    if (this.customCSS) {
      return this.customCSS;
    }

    return PREDEFINED_THEMES[this.themeName] || PREDEFINED_THEMES.serif;
  }

  /**
   * Get CSS code wrapped in a <style> tag, optionally appending page-size
   * overrides and screen preview layout rules (Paged.js or reflowable).
   * @returns string
   */
  public getStyleBlock(options: { pageSize?: 'A4' | 'A5'; paged?: boolean } = {}): string {
    const { pageSize = 'A4', paged = true } = options;
    const blocks = [`<style>\n${this.getCSS()}\n</style>`];

    if (pageSize === 'A5') {
      blocks.push(
        `<style data-bitig-page-size>\n@page {\n  size: A5;\n  margin: 2cm 2cm 2cm 2cm;\n}\n</style>`
      );
    }

    if (paged) {
      blocks.push(`<style data-bitig-paged-screen>\n${PAGED_SCREEN_CSS}\n</style>`);
    } else {
      blocks.push(`<style data-bitig-screen-preview>\n${SCREEN_PREVIEW_CSS}\n</style>`);
    }

    return blocks.join('\n');
  }

  /**
   * Get a stripped version of the active CSS safe for EPUB readers.
   * Removes PDF-specific @page rules, page-break properties, orphans/widows,
   * and print media queries that EPUB readers cannot process.
   * @returns string
   */
  public getEpubCSS(): string {
    const raw = this.getCSS();

    // Remove @import statements (like Google Fonts) that fail offline
    let stripped = raw
      .replace(/@import\s+url\([^)]+\)\s*;/gi, '')
      .replace(/@import\s+['"][^'"]+['"]\s*;/gi, '');

    // Remove @page { ... } blocks (including nested @bottom-center etc.)
    stripped = stripped.replace(/@page\s*[^{]*\{[^{}]*(\{[^{}]*\}[^{}]*)?\}/g, '');

    // Remove @media print { ... } blocks
    stripped = stripped.replace(/@media\s+print\s*\{[\s\S]*?\}\s*\}/g, '');

    // Remove individual print-related CSS properties line by line
    stripped = stripped
      .split('\n')
      .filter((line) => {
        const trimmed = line.trim().toLowerCase();
        return (
          !trimmed.startsWith('page-break-before') &&
          !trimmed.startsWith('page-break-after') &&
          !trimmed.startsWith('page-break-inside') &&
          !trimmed.startsWith('break-before') &&
          !trimmed.startsWith('break-after') &&
          !trimmed.startsWith('break-inside') &&
          !trimmed.startsWith('orphans') &&
          !trimmed.startsWith('widows') &&
          !trimmed.startsWith('page:') // named page references
        );
      })
      .join('\n');

    // Collapse multiple blank lines from removed blocks
    stripped = stripped.replace(/\n{3,}/g, '\n\n');

    return stripped.trim();
  }

  /**
   * Generates HTML for the cover page.
   * @param config
   * @returns string
   */
  public generateCoverPage(config: BookConfig): string {
    return `
<div class="cover-page">
  <h1 class="cover-title">${config.title.toUpperCase()}</h1>
  ${config.subtitle ? `<h2 class="cover-subtitle">${config.subtitle}</h2>` : ''}
  <p class="cover-author">${config.author}</p>
  ${config.description ? `<p class="cover-description">${config.description}</p>` : ''}
</div>

<div class="page-break"></div>
`;
  }

  /**
   * Generates HTML for the copyright page.
   * @param config
   * @returns string
   */
  public generateCopyrightPage(config: BookConfig): string {
    const title = config.title;
    const author = config.author;
    const lang = config.language;

    const pageTitle = Locale.get('copyrightPageTitle', lang);
    const publisherLabel = Locale.get('copyrightPublisherLabel', lang);
    const publishedLabel = Locale.get('copyrightPublishedLabel', lang);
    const isbnLabel = Locale.get('copyrightIsbnLabel', lang);
    const noticeText = Locale.get('copyrightNoticeText', lang);

    const year = new Date().getFullYear();
    const copyrightStatement = config.copyright || `© ${year} ${author}. ${noticeText}`;

    let publisherBlock = '';
    if (config.publisher) {
      publisherBlock = `<p class="copyright-publisher"><strong>${publisherLabel}:</strong> ${config.publisher}</p>`;
    }

    let publishedBlock = '';
    if (config.publishDate) {
      publishedBlock = `<p class="copyright-date"><strong>${publishedLabel}:</strong> ${config.publishDate}</p>`;
    }

    let isbnBlock = '';
    if (config.isbn) {
      isbnBlock = `<p class="copyright-isbn"><strong>${isbnLabel}:</strong> ${config.isbn}</p>`;
    }

    return `
<div class="copyright-page">
  <div class="copyright-header">
    <h2 class="copyright-page-title">${pageTitle}</h2>
    <p class="copyright-book-title">${title}</p>
    ${config.subtitle ? `<p class="copyright-book-subtitle">${config.subtitle}</p>` : ''}
    <p class="copyright-book-author">${author}</p>
  </div>
  
  <div class="copyright-details">
    <p class="copyright-statement">${copyrightStatement}</p>
    ${publisherBlock}
    ${publishedBlock}
    ${isbnBlock}
  </div>
</div>

<div class="page-break"></div>
`;
  }
}
