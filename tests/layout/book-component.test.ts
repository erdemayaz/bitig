import {
  BookComponent,
  BookConfig,
  BOOK_COMPONENT_TYPES,
  ConfigInvalidError,
  type BookComponentType,
  type ComponentRenderContext
} from '../../src';

interface DummyCoverOptions extends Record<string, unknown> {
  variant: 'full-page' | 'academic-header';
  showSubtitle?: boolean;
}

class DummyCoverComponent extends BookComponent<DummyCoverOptions> {
  public readonly type: BookComponentType = 'cover';

  public override canRender(ctx: ComponentRenderContext): boolean {
    return Boolean(ctx.config.title);
  }

  public renderHTML(ctx: ComponentRenderContext): string {
    return `<div class="cover-${this.options.variant}">${ctx.config.title}</div>`;
  }

  public renderMarkdown(ctx: ComponentRenderContext): string {
    return `# ${ctx.config.title}`;
  }
}

function createContext(config: BookConfig): ComponentRenderContext {
  return {
    config,
    sections: [],
    specialDocs: new Map<string, string>(),
    language: config.language,
    geometry: {
      size: 'A4',
      margins: { top: '2cm', right: '2cm', bottom: '2cm', left: '2cm' }
    }
  };
}

describe('BookComponent & Layout Types (Phase 1)', () => {
  test('BOOK_COMPONENT_TYPES exposes core component identifiers', () => {
    expect(BOOK_COMPONENT_TYPES).toContain('cover');
    expect(BOOK_COMPONENT_TYPES).toContain('toc');
    expect(BOOK_COMPONENT_TYPES).toContain('content');
    expect(BOOK_COMPONENT_TYPES).toContain('bibliography');
  });

  test('BookComponent encapsulates immutable options and provides sensible defaults', () => {
    const cover = new DummyCoverComponent({ variant: 'full-page', showSubtitle: true });
    const opts = cover.getOptions();

    expect(opts).toEqual({ variant: 'full-page', showSubtitle: true });
    expect(Object.isFrozen(opts)).toBe(true);
    expect(cover.getScopedCSS(createContext(new BookConfig({ title: 'Test' })))).toBe('');
    expect(cover.hasPageBreakAfter()).toBe(true);

    const ctx = createContext(new BookConfig({ title: 'My Book' }));
    expect(cover.canRender(ctx)).toBe(true);
    expect(cover.renderHTML(ctx)).toBe('<div class="cover-full-page">My Book</div>');
    expect(cover.renderMarkdown(ctx)).toBe('# My Book');
  });

  test('BookConfig accepts valid optional layout, page, and components fields', () => {
    const config = new BookConfig({
      title: 'Academic Paper',
      layout: 'academic-article',
      page: {
        size: 'A4',
        columns: 2,
        pageNumbering: 'decimal',
        margins: { top: '1.8cm', left: '2cm' }
      },
      components: [
        { type: 'cover', options: { variant: 'academic-header' } },
        { type: 'abstract' },
        { type: 'content' },
        { type: 'bibliography' }
      ]
    });

    expect(config.validate()).toBe(true);
    expect(config.layout).toBe('academic-article');
    expect(config.page?.columns).toBe(2);
    expect(config.components).toHaveLength(4);
  });

  test('BookConfig rejects invalid layout, page, or components values', () => {
    expect(() => new BookConfig({ title: 'Test', layout: '   ' }).validate()).toThrow(
      ConfigInvalidError
    );

    expect(() =>
      new BookConfig({
        title: 'Test',
        page: { size: 'B5' as unknown as 'A4' }
      }).validate()
    ).toThrow(ConfigInvalidError);

    expect(() =>
      new BookConfig({
        title: 'Test',
        page: { columns: 3 as unknown as 1 }
      }).validate()
    ).toThrow(ConfigInvalidError);

    expect(() =>
      new BookConfig({
        title: 'Test',
        components: [{ type: 'unknown-block' as unknown as BookComponentType }]
      }).validate()
    ).toThrow(ConfigInvalidError);
  });
});
