import * as fs from 'fs';
import * as path from 'path';
import { BookConfig } from './book-config';
import { CopyrightComponent, CoverComponent } from './layout/components';
import type { ComponentRenderContext, PageGeometry } from './layout/types';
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
  .dedication-page,
  .abstract-page,
  .preface-page,
  .appendix-page,
  .epilogue-page,
  .bibliography-page,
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
   * overrides, column layout, component scoped CSS, and screen preview rules.
   * @returns string
   */
  public getStyleBlock(
    options: {
      pageSize?: 'A4' | 'A5';
      paged?: boolean;
      geometry?: PageGeometry;
      scopedCSS?: string[];
    } = {}
  ): string {
    const { pageSize = 'A4', paged = true, geometry, scopedCSS = [] } = options;
    const blocks = [`<style>\n${this.getCSS()}\n</style>`];

    if (geometry) {
      const { size, margins, columns } = geometry;
      const hasCustomMargins =
        margins.top !== '2cm' ||
        margins.right !== '2cm' ||
        margins.bottom !== '2cm' ||
        margins.left !== '2cm';
      if (size !== 'A4' || hasCustomMargins) {
        blocks.push(
          `<style data-bitig-page-size>\n@page {\n  size: ${size};\n  margin: ${margins.top} ${margins.right} ${margins.bottom} ${margins.left};\n}\n</style>`
        );
      }
      if (columns === 2) {
        blocks.push(
          `<style data-bitig-columns>\n.book-body {\n  column-count: 2;\n  column-gap: 1.5rem;\n}\n.book-body h1, .book-body h2 {\n  column-span: all;\n}\n</style>`
        );
      }
    } else if (pageSize === 'A5') {
      blocks.push(
        `<style data-bitig-page-size>\n@page {\n  size: A5;\n  margin: 2cm 2cm 2cm 2cm;\n}\n</style>`
      );
    }

    const validScopedCss = scopedCSS.filter((css) => css.trim().length > 0);
    if (validScopedCss.length > 0) {
      blocks.push(`<style data-bitig-component-styles>\n${validScopedCss.join('\n\n')}\n</style>`);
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
    return new CoverComponent().renderHTML(this.createComponentContext(config));
  }

  /**
   * Generates HTML for the copyright page.
   * @param config
   * @returns string
   */
  public generateCopyrightPage(config: BookConfig): string {
    return new CopyrightComponent().renderHTML(this.createComponentContext(config));
  }

  private createComponentContext(config: BookConfig): ComponentRenderContext {
    return {
      config,
      sections: [],
      specialDocs: new Map<string, string>(),
      language: config.language,
      geometry: {
        size: config.pageSize,
        margins: { top: '2cm', right: '2cm', bottom: '2cm', left: '2cm' }
      }
    };
  }
}
