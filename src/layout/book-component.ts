import type { BookComponentType, ComponentRenderContext } from './types';

/**
 * Contract for modular book components rendered within a layout pipeline.
 */
export interface IBookComponent {
  readonly type: BookComponentType;
  canRender(ctx: ComponentRenderContext): boolean;
  renderHTML(ctx: ComponentRenderContext): string;
  renderMarkdown(ctx: ComponentRenderContext): string;
  getScopedCSS(ctx: ComponentRenderContext): string;
  hasPageBreakAfter(): boolean;
}

/**
 * Base OOP class for configurable book components (Cover, TOC, Content, etc.).
 * Subclasses inherit option encapsulation and safe defaults while implementing
 * their own HTML/Markdown rendering strategies.
 */
export abstract class BookComponent<
  TOptions extends Record<string, unknown> = Record<string, unknown>
> implements IBookComponent {
  public abstract readonly type: BookComponentType;
  protected readonly options: Readonly<TOptions>;

  constructor(options: TOptions = {} as TOptions) {
    this.options = Object.freeze({ ...options });
  }

  /**
   * Returns an immutable view of the component's resolved options.
   */
  public getOptions(): Readonly<TOptions> {
    return this.options;
  }

  /**
   * Determines whether this component should be rendered for the given book context.
   */
  public canRender(_ctx: ComponentRenderContext): boolean {
    return true;
  }

  /**
   * Renders the component's HTML representation.
   */
  public abstract renderHTML(ctx: ComponentRenderContext): string;

  /**
   * Renders the component's Markdown representation.
   */
  public abstract renderMarkdown(ctx: ComponentRenderContext): string;

  /**
   * Returns optional CSS rules scoped to this component.
   */
  public getScopedCSS(_ctx: ComponentRenderContext): string {
    return '';
  }

  /**
   * Indicates whether a page break should follow this component in HTML output.
   */
  public hasPageBreakAfter(): boolean {
    return true;
  }
}
