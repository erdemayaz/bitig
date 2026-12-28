import type { BookComponentType, ComponentRenderContext } from '../types';
import { MarkdownDocComponent, type MarkdownDocComponentOptions } from './markdown-doc-component';

export type EpilogueComponentOptions = MarkdownDocComponentOptions;

/**
 * Renders the standalone epilogue document.
 */
export class EpilogueComponent extends MarkdownDocComponent<EpilogueComponentOptions> {
  public readonly type: BookComponentType = 'epilogue';
  protected readonly docKey = 'epilogue';
  protected readonly defaultApplyCitations = true;
  protected readonly containerClass = 'epilogue-page';

  public override getScopedCSS(_ctx?: ComponentRenderContext): string {
    return [
      `.epilogue-page { line-height: 1.7; }`,
      `.epilogue-page::after { content: "✦"; display: block; text-align: center; margin-top: 2.5rem; opacity: 0.45; font-size: 1.1rem; }`
    ].join('\n');
  }
}
