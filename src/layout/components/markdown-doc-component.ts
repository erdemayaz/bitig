import { TextProcessor } from '../../text-processor';
import { BookComponent } from '../book-component';
import type { ComponentRenderContext } from '../types';

export interface MarkdownDocComponentOptions extends Record<string, unknown> {
  heading?: string;
  applyCitations?: boolean;
}

/**
 * Shared base class for standalone markdown-backed book components
 * (e.g., Epilogue, Bibliography, Abstract, Preface).
 */
export abstract class MarkdownDocComponent<
  TOptions extends MarkdownDocComponentOptions = MarkdownDocComponentOptions
> extends BookComponent<TOptions> {
  protected abstract readonly docKey: string;
  protected abstract readonly defaultApplyCitations: boolean;
  protected abstract readonly containerClass: string;

  public override canRender(ctx: ComponentRenderContext): boolean {
    const raw = ctx.specialDocs.get(this.docKey);
    return typeof raw === 'string' && raw.trim().length > 0;
  }

  public renderMarkdown(ctx: ComponentRenderContext): string {
    const raw = ctx.specialDocs.get(this.docKey);
    if (!raw) return '';

    let content = TextProcessor.shiftHeaders(raw);
    const shouldApplyCitations = this.options.applyCitations ?? this.defaultApplyCitations;
    if (shouldApplyCitations) {
      content = TextProcessor.applyCitations(content, ctx.config.getCitationRules());
    }

    if (this.options.heading) {
      return `\n\n# ${this.options.heading}\n\n${content}\n\n`;
    }
    return `${content}\n\n`;
  }

  public renderHTML(ctx: ComponentRenderContext): string {
    const md = this.renderMarkdown(ctx);
    if (!md.trim()) return '';
    const html = TextProcessor.parseMarkdownWithMathProtection(md);
    return `<div class="${this.containerClass}">\n${html}\n</div>\n\n<div class="page-break"></div>\n`;
  }
}
