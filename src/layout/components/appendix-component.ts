import type { BookComponentType } from '../types';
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
}
