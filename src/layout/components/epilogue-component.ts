import type { BookComponentType } from '../types';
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
}
