import type { BookComponentType } from '../types';
import { MarkdownDocComponent, type MarkdownDocComponentOptions } from './markdown-doc-component';

export type BibliographyComponentOptions = MarkdownDocComponentOptions;

/**
 * Renders the standalone bibliography/references document without applying citation replacements.
 */
export class BibliographyComponent extends MarkdownDocComponent<BibliographyComponentOptions> {
  public readonly type: BookComponentType = 'bibliography';
  protected readonly docKey = 'bibliography';
  protected readonly defaultApplyCitations = false;
  protected readonly containerClass = 'bibliography-page';
}
