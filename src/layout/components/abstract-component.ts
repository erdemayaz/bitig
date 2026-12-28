import { TextProcessor } from '../../text-processor';
import type { BookComponentType, ComponentRenderContext } from '../types';
import { MarkdownDocComponent, type MarkdownDocComponentOptions } from './markdown-doc-component';

export interface AbstractComponentOptions extends MarkdownDocComponentOptions {
  keywords?: string[];
}

/**
 * Renders the abstract/summary block for academic articles and theses.
 */
export class AbstractComponent extends MarkdownDocComponent<AbstractComponentOptions> {
  public readonly type: BookComponentType = 'abstract';
  protected readonly docKey = 'abstract';
  protected readonly defaultApplyCitations = false;
  protected readonly containerClass = 'abstract-page';

  public override renderHTML(ctx: ComponentRenderContext): string {
    const md = this.renderMarkdown(ctx);
    if (!md.trim()) return '';

    const html = TextProcessor.parseMarkdownWithMathProtection(md);
    const keywords = this.options.keywords;
    const keywordsHtml =
      Array.isArray(keywords) && keywords.length > 0
        ? `\n<p class="abstract-keywords"><strong>Keywords:</strong> ${keywords.join(', ')}</p>`
        : '';

    const pageBreak = ctx.geometry.columns === 2 ? '' : '\n\n<div class="page-break"></div>\n';
    return `<div class="${this.containerClass}">\n${html}${keywordsHtml}\n</div>${pageBreak}`;
  }

  public override getScopedCSS(ctx: ComponentRenderContext): string {
    if (ctx.geometry.columns === 2) {
      return `.abstract-page { margin-bottom: 1.5rem; padding-bottom: 1rem; border-bottom: 1px solid rgba(0,0,0,0.12); }\n.abstract-keywords { font-size: 0.9em; margin-top: 0.5rem; }`;
    }
    return `.abstract-keywords { font-size: 0.9em; margin-top: 0.75rem; }`;
  }

  public override hasPageBreakAfter(): boolean {
    return false;
  }
}
