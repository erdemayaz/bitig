import {
  BookComponent,
  BookComponentFactory,
  BookConfig,
  BUILTIN_LAYOUT_PROFILES,
  ConfigInvalidError,
  DEFAULT_LAYOUT_PROFILE_ID,
  LayoutProfileRegistry,
  LayoutResolver,
  type BookComponentType,
  type ComponentRenderContext
} from '../../src';

class CustomDedicationComponent extends BookComponent<{ text?: string }> {
  public readonly type: BookComponentType = 'dedication';

  public renderHTML(): string {
    return `<div class="dedication">${this.options.text ?? ''}</div>`;
  }

  public renderMarkdown(): string {
    return this.options.text ?? '';
  }
}

describe('LayoutProfileRegistry, BookComponentFactory & LayoutResolver (Phase 3)', () => {
  test('LayoutProfileRegistry registers built-in profiles and supports custom extensions', () => {
    const registry = new LayoutProfileRegistry();
    const ids = registry.list().map((p) => p.id);

    expect(ids).toEqual(BUILTIN_LAYOUT_PROFILES.map((p) => p.id));
    expect(registry.has(DEFAULT_LAYOUT_PROFILE_ID)).toBe(true);
    expect(registry.has('novel')).toBe(true);
    expect(registry.has('academic-article')).toBe(true);
    expect(registry.has('thesis')).toBe(true);
    expect(registry.has('minimal')).toBe(true);

    registry.register({
      id: 'zine',
      name: 'Zine',
      description: 'Custom zine profile',
      defaultTheme: 'sans-serif',
      geometry: {
        size: 'A5',
        margins: { top: '1cm', right: '1cm', bottom: '1cm', left: '1cm' }
      },
      components: [{ type: 'cover' }, { type: 'content' }]
    });
    expect(registry.get('zine')?.name).toBe('Zine');
  });

  test('BookComponentFactory creates built-in components, skips disabled slots, and allows custom registration', () => {
    const factory = new BookComponentFactory();

    expect(factory.has('cover')).toBe(true);
    expect(factory.has('content')).toBe(true);
    expect(factory.create({ type: 'toc', enabled: false })).toBeNull();

    const cover = factory.create({ type: 'cover', options: { uppercaseTitle: false } });
    expect(cover?.type).toBe('cover');

    expect(() => factory.create({ type: 'dedication' })).not.toThrow();

    const emptyFactory = new BookComponentFactory(false);
    expect(() => emptyFactory.create({ type: 'dedication' })).toThrow(ConfigInvalidError);

    emptyFactory.register('dedication', (opts) => new CustomDedicationComponent(opts));
    const dedication = emptyFactory.create({ type: 'dedication', options: { text: 'For Ada' } });
    const ctx: ComponentRenderContext = {
      config: new BookConfig({ title: 'Test' }),
      sections: [],
      specialDocs: new Map(),
      language: 'en',
      geometry: {
        size: 'A4',
        margins: { top: '2cm', right: '2cm', bottom: '2cm', left: '2cm' }
      }
    };
    expect(dedication?.renderHTML(ctx)).toBe('<div class="dedication">For Ada</div>');
  });

  test('LayoutResolver defaults to standard-book when layout is omitted', () => {
    const resolver = new LayoutResolver();
    const resolved = resolver.resolve(new BookConfig({ title: 'Classic' }));

    expect(resolved.profile.id).toBe('standard-book');
    expect(resolved.theme).toBe('serif');
    expect(resolved.geometry.size).toBe('A4');
    expect(resolved.components.map((c) => c.type)).toEqual([
      'cover',
      'copyright',
      'toc',
      'content'
    ]);
  });

  test('LayoutResolver applies profile defaults and respects config overrides', () => {
    const resolver = new LayoutResolver();
    const config = new BookConfig({
      title: 'My Paper',
      layout: 'academic-article',
      page: {
        margins: { left: '2.4cm' }
      },
      components: [
        { type: 'cover', enabled: false },
        { type: 'content', options: { chapterBreak: 'section-only' } },
        { type: 'bibliography' }
      ]
    });

    const resolved = resolver.resolve(config);
    expect(resolved.profile.id).toBe('academic-article');
    expect(resolved.theme).toBe('academic');
    expect(resolved.geometry.columns).toBe(2);
    expect(resolved.geometry.margins).toEqual({
      top: '1.8cm',
      right: '1.8cm',
      bottom: '1.8cm',
      left: '2.4cm'
    });
    expect(resolved.components.map((c) => c.type)).toEqual(['content', 'bibliography']);
  });

  test('LayoutResolver respects explicit theme and legacy pageSize overrides', () => {
    const resolver = new LayoutResolver();

    const novelDefault = resolver.resolve(new BookConfig({ title: 'Novel', layout: 'novel' }));
    expect(novelDefault.geometry.size).toBe('A5');
    expect(novelDefault.theme).toBe('serif');

    const config = new BookConfig({
      title: 'My Thesis',
      layout: 'thesis',
      theme: 'serif',
      pageSize: 'A5'
    });

    const resolved = resolver.resolve(config);
    expect(resolved.theme).toBe('serif');
    expect(resolved.geometry.size).toBe('A5');
    expect(resolved.geometry.margins.left).toBe('3.5cm');
  });

  test('LayoutResolver throws ConfigInvalidError for unknown layout profiles', () => {
    const resolver = new LayoutResolver();
    const config = new BookConfig({ title: 'Test', layout: 'nonexistent-layout' });

    expect(() => resolver.resolve(config)).toThrow(ConfigInvalidError);
  });
});
