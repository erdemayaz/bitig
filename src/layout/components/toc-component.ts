import { TOCGenerator } from '../../toc-generator';
import { BookComponent } from '../book-component';
import type { BookComponentType, ComponentRenderContext } from '../types';

export type TocComponentOptions = Record<string, unknown>;

/**
 * Renders the Table of Contents from the loaded book sections.
 */
export class TocComponent extends BookComponent<TocComponentOptions> {
  public readonly type: BookComponentType = 'toc';

  public override canRender(ctx: ComponentRenderContext): boolean {
    return Array.isArray(ctx.sections) && ctx.sections.length > 0;
  }

  public renderHTML(ctx: ComponentRenderContext): string {
    return TOCGenerator.generateHTML([...ctx.sections], ctx.language);
  }

  public renderMarkdown(ctx: ComponentRenderContext): string {
    return TOCGenerator.generateMarkdown([...ctx.sections], ctx.language);
  }
}
