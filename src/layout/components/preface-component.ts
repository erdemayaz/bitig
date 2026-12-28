import type { BookComponentType } from '../types';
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
}
