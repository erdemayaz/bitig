import { Locale } from '../../locale';
import { BookComponent } from '../book-component';
import type { BookComponentType, ComponentRenderContext } from '../types';

export interface CopyrightComponentOptions extends Record<string, unknown> {
  showPublisher?: boolean;
  showPublishDate?: boolean;
  showIsbn?: boolean;
  customNotice?: string;
}

/**
 * Renders the legal/copyright metadata page when publishing details are present.
 */
export class CopyrightComponent extends BookComponent<CopyrightComponentOptions> {
  public readonly type: BookComponentType = 'copyright';

  public override canRender(ctx: ComponentRenderContext): boolean {
    return Boolean(
      ctx.config.isbn ||
      ctx.config.publisher ||
      ctx.config.publishDate ||
      ctx.config.copyright ||
      this.options.customNotice
    );
  }

  public renderHTML(ctx: ComponentRenderContext): string {
    const {
      showPublisher = true,
      showPublishDate = true,
      showIsbn = true,
      customNotice
    } = this.options;

    const title = ctx.config.title;
    const author = ctx.config.author;
    const lang = ctx.language;

    const pageTitle = Locale.get('copyrightPageTitle', lang);
    const publisherLabel = Locale.get('copyrightPublisherLabel', lang);
    const publishedLabel = Locale.get('copyrightPublishedLabel', lang);
    const isbnLabel = Locale.get('copyrightIsbnLabel', lang);
    const noticeText = Locale.get('copyrightNoticeText', lang);

    const year = new Date().getFullYear();
    const copyrightStatement =
      customNotice || ctx.config.copyright || `© ${year} ${author}. ${noticeText}`;

    const publisherBlock =
      showPublisher && ctx.config.publisher
        ? `<p class="copyright-publisher"><strong>${publisherLabel}:</strong> ${ctx.config.publisher}</p>`
        : '';

    const publishedBlock =
      showPublishDate && ctx.config.publishDate
        ? `<p class="copyright-date"><strong>${publishedLabel}:</strong> ${ctx.config.publishDate}</p>`
        : '';

    const isbnBlock =
      showIsbn && ctx.config.isbn
        ? `<p class="copyright-isbn"><strong>${isbnLabel}:</strong> ${ctx.config.isbn}</p>`
        : '';

    return `
<div class="copyright-page">
  <div class="copyright-header">
    <h2 class="copyright-page-title">${pageTitle}</h2>
    <p class="copyright-book-title">${title}</p>
    ${ctx.config.subtitle ? `<p class="copyright-book-subtitle">${ctx.config.subtitle}</p>` : ''}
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

  public renderMarkdown(_ctx: ComponentRenderContext): string {
    return '';
  }
}
