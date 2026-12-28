import { BookComponent } from '../book-component';
import type { BookComponentType, ComponentRenderContext } from '../types';

export type CoverVariant = 'full-page' | 'academic-header' | 'thesis-formal' | 'minimal';

export interface CoverComponentOptions extends Record<string, unknown> {
  variant?: CoverVariant;
  alignment?: 'center' | 'left';
  uppercaseTitle?: boolean;
  showSubtitle?: boolean;
  showAuthor?: boolean;
  showDescription?: boolean;
  institution?: string;
  advisor?: string;
  date?: string;
}

/**
 * Renders the book's cover page or academic header block depending on variant.
 */
export class CoverComponent extends BookComponent<CoverComponentOptions> {
  public readonly type: BookComponentType = 'cover';

  public override canRender(ctx: ComponentRenderContext): boolean {
    return Boolean(ctx.config.title);
  }

  public renderHTML(ctx: ComponentRenderContext): string {
    const variant = this.options.variant ?? 'full-page';
    if (variant === 'academic-header') {
      return this.renderAcademicHeader(ctx);
    }
    if (variant === 'thesis-formal') {
      return this.renderThesisFormal(ctx);
    }
    if (variant === 'minimal') {
      return this.renderMinimal(ctx);
    }
    return this.renderFullPage(ctx);
  }

  public renderMarkdown(_ctx: ComponentRenderContext): string {
    return '';
  }

  public override getScopedCSS(_ctx?: ComponentRenderContext): string {
    const variant = this.options.variant ?? 'full-page';
    const baseAlignmentCss = [
      `.cover-page.cover-align-left { text-align: left; align-items: flex-start; }`,
      `.cover-page.cover-align-center { text-align: center; align-items: center; }`,
      `.academic-header.cover-align-left { text-align: left; }`,
      `.academic-header.cover-align-center { text-align: center; }`
    ];

    if (variant === 'academic-header') {
      return [
        ...baseAlignmentCss,
        `.academic-header { margin-bottom: 1.5rem; padding-bottom: 1rem; border-bottom: 2px solid rgba(0,0,0,0.2); }`,
        `.academic-header-title { font-size: 1.8rem; margin: 0 0 0.4rem 0; }`,
        `.academic-header-subtitle { font-size: 1.1rem; font-weight: 400; margin: 0 0 0.5rem 0; opacity: 0.8; }`,
        `.academic-header-meta { font-size: 0.95rem; margin: 0.25rem 0 0 0; }`
      ].join('\n');
    }
    if (variant === 'thesis-formal') {
      return [
        ...baseAlignmentCss,
        `.thesis-cover { padding-top: 10%; }`,
        `.thesis-institution { font-size: 1.1rem; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; margin-bottom: 3rem; }`,
        `.thesis-meta { margin-top: 3rem; font-size: 0.95rem; line-height: 1.6; }`
      ].join('\n');
    }
    if (variant === 'minimal') {
      return [
        ...baseAlignmentCss,
        `.cover-minimal { justify-content: flex-start; padding-top: 18%; }`,
        `.cover-minimal .cover-title { font-size: 2rem; letter-spacing: 0; }`
      ].join('\n');
    }
    return this.options.alignment ? baseAlignmentCss.join('\n') : '';
  }

  public override hasPageBreakAfter(): boolean {
    return (this.options.variant ?? 'full-page') !== 'academic-header';
  }

  private renderFullPage(ctx: ComponentRenderContext): string {
    const {
      alignment,
      uppercaseTitle = true,
      showSubtitle = true,
      showAuthor = true,
      showDescription = true
    } = this.options;

    const titleText = uppercaseTitle ? ctx.config.title.toUpperCase() : ctx.config.title;
    const alignClass = alignment ? ` cover-align-${alignment}` : '';

    return `
<div class="cover-page${alignClass}">
  <h1 class="cover-title">${titleText}</h1>
  ${showSubtitle && ctx.config.subtitle ? `<h2 class="cover-subtitle">${ctx.config.subtitle}</h2>` : ''}
  ${showAuthor ? `<p class="cover-author">${ctx.config.author}</p>` : ''}
  ${showDescription && ctx.config.description ? `<p class="cover-description">${ctx.config.description}</p>` : ''}
</div>

<div class="page-break"></div>
`;
  }

  private renderAcademicHeader(ctx: ComponentRenderContext): string {
    const {
      alignment = 'center',
      showSubtitle = true,
      showAuthor = true,
      institution
    } = this.options;

    return `<header class="academic-header cover-align-${alignment}">
  <h1 class="academic-header-title">${ctx.config.title}</h1>
  ${showSubtitle && ctx.config.subtitle ? `<h2 class="academic-header-subtitle">${ctx.config.subtitle}</h2>` : ''}
  ${showAuthor ? `<p class="academic-header-meta">${ctx.config.author}${institution ? ` — ${institution}` : ''}</p>` : ''}
</header>\n`;
  }

  private renderThesisFormal(ctx: ComponentRenderContext): string {
    const {
      alignment = 'center',
      uppercaseTitle = true,
      showSubtitle = true,
      showAuthor = true,
      institution,
      advisor,
      date
    } = this.options;

    const titleText = uppercaseTitle ? ctx.config.title.toUpperCase() : ctx.config.title;
    const displayDate = date || ctx.config.publishDate;

    return `<div class="cover-page thesis-cover cover-align-${alignment}">
  ${institution ? `<p class="thesis-institution">${institution}</p>` : ''}
  <h1 class="cover-title">${titleText}</h1>
  ${showSubtitle && ctx.config.subtitle ? `<h2 class="cover-subtitle">${ctx.config.subtitle}</h2>` : ''}
  <div class="thesis-meta">
    ${showAuthor ? `<p class="cover-author">${ctx.config.author}</p>` : ''}
    ${advisor ? `<p class="thesis-advisor">${advisor}</p>` : ''}
    ${displayDate ? `<p class="thesis-date">${displayDate}</p>` : ''}
  </div>
</div>

<div class="page-break"></div>
`;
  }

  private renderMinimal(ctx: ComponentRenderContext): string {
    const { alignment = 'left', showSubtitle = true, showAuthor = true } = this.options;
    return `<div class="cover-page cover-minimal cover-align-${alignment}">
  <h1 class="cover-title">${ctx.config.title}</h1>
  ${showSubtitle && ctx.config.subtitle ? `<h2 class="cover-subtitle">${ctx.config.subtitle}</h2>` : ''}
  ${showAuthor ? `<p class="cover-author">${ctx.config.author}</p>` : ''}
</div>

<div class="page-break"></div>
`;
  }
}
