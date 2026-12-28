import { TextProcessor } from '../../text-processor';
import { BookComponent } from '../book-component';
import type { BookComponentType, ComponentRenderContext } from '../types';

export interface DedicationComponentOptions extends Record<string, unknown> {
  text?: string;
  alignment?: 'right' | 'center' | 'left';
}

/**
 * Renders a dedication page from inline options text or dedication.md.
 */
export class DedicationComponent extends BookComponent<DedicationComponentOptions> {
  public readonly type: BookComponentType = 'dedication';

  public override canRender(ctx: ComponentRenderContext): boolean {
    const text = this.resolveRawText(ctx);
    return text.trim().length > 0;
  }

  public renderMarkdown(ctx: ComponentRenderContext): string {
    const text = this.resolveRawText(ctx);
    return text ? `${text.trim()}\n\n` : '';
  }

  public renderHTML(ctx: ComponentRenderContext): string {
    const text = this.resolveRawText(ctx);
    if (!text.trim()) return '';

    const html = TextProcessor.parseMarkdownWithMathProtection(text);
    const alignment = this.options.alignment ?? 'right';
    return `<div class="dedication-page dedication-${alignment}">\n${html}\n</div>\n\n<div class="page-break"></div>\n`;
  }

  public override getScopedCSS(_ctx?: ComponentRenderContext): string {
    return [
      `.dedication-page { margin: 30% auto 0 auto; font-style: italic; max-width: 75%; }`,
      `.dedication-right { text-align: right; }`,
      `.dedication-center { text-align: center; }`,
      `.dedication-left { text-align: left; }`
    ].join('\n');
  }

  private resolveRawText(ctx: ComponentRenderContext): string {
    if (typeof this.options.text === 'string' && this.options.text.trim()) {
      return this.options.text;
    }
    return ctx.specialDocs.get('dedication') ?? '';
  }
}
