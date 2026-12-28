import type { BookComponentType, ComponentRenderContext } from '../types';
import { MarkdownDocComponent, type MarkdownDocComponentOptions } from './markdown-doc-component';

export interface BibliographyComponentOptions extends MarkdownDocComponentOptions {
  hangingIndent?: boolean;
}

/**
 * Renders the standalone bibliography/references document without applying citation replacements.
 */
export class BibliographyComponent extends MarkdownDocComponent<BibliographyComponentOptions> {
  public readonly type: BookComponentType = 'bibliography';
  protected readonly docKey = 'bibliography';
  protected readonly defaultApplyCitations = false;
  protected readonly containerClass = 'bibliography-page';

  public override getScopedCSS(_ctx?: ComponentRenderContext): string {
    if (this.options.hangingIndent === false) {
      return `.bibliography-page { line-height: 1.6; }`;
    }
    return [
      `.bibliography-page { line-height: 1.55; }`,
      `.bibliography-page ul, .bibliography-page ol { list-style: none; padding-left: 0; }`,
      `.bibliography-page p, .bibliography-page li { padding-left: 2em; text-indent: -2em; margin-bottom: 0.65em; }`
    ].join('\n');
  }
}
