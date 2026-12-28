import { AgentMetadataGenerator, BookCompiler, BookConfig, Chapter, Section } from '../../src';

function buildCompiler(config: BookConfig): BookCompiler {
  const compiler = new BookCompiler(config);
  const sec1 = new Section(1, 'Foundations');
  const ch1 = new Chapter('/tmp/assets/section-1/1.1.md', '/tmp/assets');
  ch1.sectionNum = 1;
  ch1.chapterNum = 1;
  ch1.title = 'First Principle';
  ch1.rawContent = '# First Principle\nBody paragraph [1].';
  sec1.addChapter(ch1);

  compiler.sections = [sec1];
  compiler.specialDocs.set('epilogue', '# Epilogue\nClosing thoughts.');
  compiler.specialDocs.set('bibliography', '# Bibliography\n[1] Reference One');
  compiler.metadataGenerator = new AgentMetadataGenerator(config, compiler.sections);
  return compiler;
}

describe('BookCompiler Layout Pipeline Integration (Phase 4)', () => {
  test('minimal layout omits cover, copyright, TOC, epilogue, and bibliography', () => {
    const config = new BookConfig({
      title: 'Minimal Doc',
      layout: 'minimal',
      isbn: '978-0-00-000000-0'
    });
    const compiler = buildCompiler(config);
    const { html, markdown } = compiler.compile();

    expect(html).not.toContain('class="cover-page"');
    expect(html).not.toContain('class="copyright-page"');
    expect(html).not.toContain('class="toc-page"');
    expect(html).not.toContain('class="epilogue-page"');
    expect(html).not.toContain('class="bibliography-page"');
    expect(html).toContain('class="book-body"');
    expect(markdown).toContain('First Principle');
    expect(markdown).not.toContain('Closing thoughts.');
  });

  test('academic-article layout applies academic theme, 2 columns, custom margins, and bibliography', () => {
    const config = new BookConfig({
      title: 'Quantum Paper',
      layout: 'academic-article'
    });
    const compiler = buildCompiler(config);
    const { html } = compiler.compile();

    expect(compiler.styleManager.themeName).toBe('academic');
    expect(html).toContain('data-bitig-page-size');
    expect(html).toContain('margin: 1.8cm 1.8cm 1.8cm 1.8cm');
    expect(html).toContain('data-bitig-columns');
    expect(html).toContain('column-count: 2');
    expect(html).toContain('class="academic-header cover-align-center"');
    expect(html).toContain('data-bitig-component-styles');
    expect(html).not.toContain('class="toc-page"');
    expect(html).toContain('class="bibliography-page"');
    expect(html).not.toContain('class="epilogue-page"');
  });

  test('novel layout applies A5 geometry and title-only section headers', () => {
    const config = new BookConfig({
      title: 'The Novel',
      layout: 'novel'
    });
    const compiler = buildCompiler(config);
    const { html, markdown } = compiler.compile();

    expect(html).toContain('size: A5;');
    expect(html).toContain('class="epilogue-page"');
    expect(html).not.toContain('class="bibliography-page"');
    expect(markdown).toContain('# Foundations');
  });

  test('custom components override reorders and filters rendered blocks', () => {
    const config = new BookConfig({
      title: 'Custom Order',
      layout: 'standard-book',
      components: [{ type: 'bibliography' }, { type: 'content', options: { chapterBreak: 'none' } }]
    });
    const compiler = buildCompiler(config);
    const { html } = compiler.compile();

    expect(html).not.toContain('class="cover-page"');
    expect(html).not.toContain('class="toc-page"');
    const bibIndex = html.indexOf('class="bibliography-page"');
    const bodyIndex = html.indexOf('class="book-body"');
    expect(bibIndex).toBeGreaterThan(-1);
    expect(bodyIndex).toBeGreaterThan(bibIndex);
  });

  test('thesis layout renders formal cover, abstract, preface, dedication, and appendix', () => {
    const config = new BookConfig({
      title: 'Doctoral Thesis',
      layout: 'thesis'
    });
    const compiler = buildCompiler(config);
    compiler.specialDocs.set('abstract', '# Abstract\nThesis summary.');
    compiler.specialDocs.set('preface', '# Preface\nAcknowledgements.');
    compiler.specialDocs.set('dedication', 'To science.');
    compiler.specialDocs.set('appendix', '# Appendix\nRaw data.');

    const { html } = compiler.compile();
    expect(html).toContain('thesis-cover');
    expect(html).toContain('class="dedication-page');
    expect(html).toContain('class="abstract-page"');
    expect(html).toContain('class="preface-page"');
    expect(html).toContain('class="appendix-page"');
    expect(html).toContain('margin: 2.5cm 2.5cm 2.5cm 3.5cm');
  });
});
