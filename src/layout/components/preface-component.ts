import type { BookComponentType, ComponentRenderContext } from '../types';
import { MarkdownDocComponent, type MarkdownDocComponentOptions } from './markdown-doc-component';

export type PrefaceComponentOptions = MarkdownDocComponentOptions;

/**
 * Renders the standalone preface/foreword document.
 */
export class PrefaceComponent extends MarkdownDocComponent<PrefaceComponentOptions> {
  public readonly type: BookComponentType = 'preface';
  protected readonly docKey = 'preface';
  protected readonly defaultApplyCitations = true;
  protected readonly containerClass = 'preface-page';

  public override getScopedCSS(_ctx?: ComponentRenderContext): string {
    return [
      `.preface-page { line-height: 1.7; }`,
      `.preface-page h1 { margin-bottom: 1.25rem; }`,
      `.preface-page p:last-child { margin-top: 1.5rem; }`
    ].join('\n');
  }
}
