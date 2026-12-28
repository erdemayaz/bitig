import { Locale } from '../../locale';
import { TextProcessor } from '../../text-processor';
import { BookComponent } from '../book-component';
import type { BookComponentType, ComponentRenderContext } from '../types';

export interface ContentComponentOptions extends Record<string, unknown> {
  sectionHeaderStyle?: 'combined' | 'split' | 'title-only' | 'hidden';
  chapterBreak?: 'always' | 'section-only' | 'none';
  applyCitations?: boolean;
}

/**
 * Renders the main manuscript sections and chapters.
 */
export class ContentComponent extends BookComponent<ContentComponentOptions> {
  public readonly type: BookComponentType = 'content';

  public override canRender(ctx: ComponentRenderContext): boolean {
    return Array.isArray(ctx.sections) && ctx.sections.length > 0;
  }

  public renderMarkdown(ctx: ComponentRenderContext): string {
    const style = this.options.sectionHeaderStyle ?? ctx.config.sectionHeaderStyle;
    const chapterBreak = this.options.chapterBreak ?? 'always';
    const shouldApplyCitations = this.options.applyCitations !== false;
    const citationRules = shouldApplyCitations ? ctx.config.getCitationRules() : [];

    let markdownContent = '';
    let currentSectionNum: number | null = null;

    ctx.sections.forEach((section, sIndex) => {
      if (section.sectionNum !== currentSectionNum) {
        currentSectionNum = section.sectionNum;
        if (section.sectionNum > 0) {
          markdownContent += this.renderSectionHeader(
            section.sectionNum,
            section.title,
            style,
            ctx.language
          );
        }
      }

      section.chapters.forEach((chapter, cIndex) => {
        let shifted = TextProcessor.shiftHeaders(chapter.rawContent);

        const isBibliography = chapter.sectionNum === 999;
        if (shouldApplyCitations && !isBibliography) {
          shifted = TextProcessor.applyCitations(shifted, citationRules);
        }

        markdownContent += `<div class="chapter-container" id="chapter-${chapter.sectionNum}-${chapter.chapterNum}" data-coords="${chapter.sectionNum}.${chapter.chapterNum}">\n\n${shifted}\n\n</div>\n\n`;

        if (chapterBreak === 'always' && cIndex < section.chapters.length - 1) {
          markdownContent += `<div class="page-break"></div>\n\n`;
        }
      });

      if (chapterBreak !== 'none' && sIndex < ctx.sections.length - 1) {
        markdownContent += `<div class="page-break"></div>\n\n`;
      }
    });

    return markdownContent;
  }

  public renderHTML(ctx: ComponentRenderContext): string {
    const bodyHtml = TextProcessor.parseMarkdownWithMathProtection(this.renderMarkdown(ctx));
    return `  <div class="book-body">\n    ${bodyHtml}\n  </div>`;
  }

  public override hasPageBreakAfter(): boolean {
    return false;
  }

  private renderSectionHeader(
    sectionNum: number,
    title: string,
    style: 'combined' | 'split' | 'title-only' | 'hidden',
    language: string
  ): string {
    if (style === 'split') {
      const isSpecial = sectionNum >= 998;
      if (isSpecial) {
        return `\n\n<div class="section-header" id="section-header-${sectionNum}">\n  <h1 class="section-title">${title}</h1>\n</div>\n\n`;
      }
      const sectionLabel = Locale.get('sectionLabel', language, { num: sectionNum });
      return `\n\n<div class="section-header" id="section-header-${sectionNum}">\n  <div class="section-number">${sectionLabel}</div>\n  <h1 class="section-title">${title}</h1>\n</div>\n\n`;
    }

    if (style === 'hidden') {
      const sectionSlug = TextProcessor.slugify(title);
      return `\n\n<div id="${sectionSlug}"></div>\n\n`;
    }

    return `\n\n# ${title}\n\n`;
  }
}
