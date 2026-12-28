import type { BookComponentType, ComponentRenderContext } from '../types';
import { MarkdownDocComponent, type MarkdownDocComponentOptions } from './markdown-doc-component';

export type AppendixComponentOptions = MarkdownDocComponentOptions;

/**
 * Renders the standalone appendix document.
 */
export class AppendixComponent extends MarkdownDocComponent<AppendixComponentOptions> {
  public readonly type: BookComponentType = 'appendix';
  protected readonly docKey = 'appendix';
  protected readonly defaultApplyCitations = false;
  protected readonly containerClass = 'appendix-page';

  public override getScopedCSS(_ctx?: ComponentRenderContext): string {
    return [
      `.appendix-page { line-height: 1.65; }`,
      `.appendix-page table { width: 100%; border-collapse: collapse; margin: 1.25rem 0; font-size: 0.92em; }`,
      `.appendix-page th, .appendix-page td { border: 1px solid rgba(0,0,0,0.16); padding: 0.45rem 0.65rem; text-align: left; }`
    ].join('\n');
  }
}
