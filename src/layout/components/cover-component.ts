import { BookComponent } from '../book-component';
import type { BookComponentType, ComponentRenderContext } from '../types';

export interface CoverComponentOptions extends Record<string, unknown> {
  uppercaseTitle?: boolean;
  showSubtitle?: boolean;
  showAuthor?: boolean;
  showDescription?: boolean;
}

/**
 * Renders the book's cover page in HTML output.
 */
export class CoverComponent extends BookComponent<CoverComponentOptions> {
  public readonly type: BookComponentType = 'cover';

  public override canRender(ctx: ComponentRenderContext): boolean {
    return Boolean(ctx.config.title);
  }

  public renderHTML(ctx: ComponentRenderContext): string {
    const {
      uppercaseTitle = true,
      showSubtitle = true,
      showAuthor = true,
      showDescription = true
    } = this.options;

    const titleText = uppercaseTitle ? ctx.config.title.toUpperCase() : ctx.config.title;

    return `
<div class="cover-page">
  <h1 class="cover-title">${titleText}</h1>
  ${showSubtitle && ctx.config.subtitle ? `<h2 class="cover-subtitle">${ctx.config.subtitle}</h2>` : ''}
  ${showAuthor ? `<p class="cover-author">${ctx.config.author}</p>` : ''}
  ${showDescription && ctx.config.description ? `<p class="cover-description">${ctx.config.description}</p>` : ''}
</div>

<div class="page-break"></div>
`;
  }

  public renderMarkdown(_ctx: ComponentRenderContext): string {
    return '';
  }
}
