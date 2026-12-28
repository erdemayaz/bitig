import {
  AbstractComponent,
  AppendixComponent,
  BibliographyComponent,
  BookConfig,
  Chapter,
  ContentComponent,
  CopyrightComponent,
  CoverComponent,
  DedicationComponent,
  EpilogueComponent,
  PrefaceComponent,
  Section,
  StyleManager,
  TocComponent,
  TOCGenerator,
  type ComponentRenderContext
} from '../../src';

function createChapter(
  sectionNum: number,
  chapterNum: number,
  title: string,
  rawContent: string
): Chapter {
  const chapter = new Chapter(
    `/tmp/assets/section-${sectionNum}/${sectionNum}.${chapterNum}.md`,
    '/tmp/assets'
  );
  chapter.sectionNum = sectionNum;
  chapter.chapterNum = chapterNum;
  chapter.title = title;
  chapter.rawContent = rawContent;
  return chapter;
}

function createContext(
  config: BookConfig,
  sections: Section[] = [],
  specialDocs: Map<string, string> = new Map()
): ComponentRenderContext {
  return {
    config,
    sections,
    specialDocs,
    language: config.language,
    geometry: {
      size: config.pageSize,
      margins: { top: '2cm', right: '2cm', bottom: '2cm', left: '2cm' }
    }
  };
}

describe('Concrete BookComponents (Phase 2)', () => {
  test('CoverComponent matches StyleManager.generateCoverPage and supports options', () => {
    const config = new BookConfig({
      title: 'Quantum Mind',
      subtitle: 'A Study',
      author: 'Ada Lovelace',
      description: 'Foundations'
    });
    const ctx = createContext(config);
    const defaultCover = new CoverComponent();

    expect(defaultCover.canRender(ctx)).toBe(true);
    expect(defaultCover.renderHTML(ctx)).toBe(new StyleManager().generateCoverPage(config));
    expect(defaultCover.renderMarkdown(ctx)).toBe('');

    const minimalCover = new CoverComponent({
      uppercaseTitle: false,
      showSubtitle: false,
      showAuthor: false,
      showDescription: false
    });
    const html = minimalCover.renderHTML(ctx);
    expect(html).toContain('Quantum Mind');
    expect(html).not.toContain('QUANTUM MIND');
    expect(html).not.toContain('A Study');
    expect(html).not.toContain('Ada Lovelace');
    expect(html).not.toContain('Foundations');
  });

  test('CopyrightComponent checks publishing metadata and matches StyleManager', () => {
    const bareConfig = new BookConfig({ title: 'Bare' });
    const copyright = new CopyrightComponent();
    expect(copyright.canRender(createContext(bareConfig))).toBe(false);

    const publishedConfig = new BookConfig({
      title: 'Published',
      author: 'Erdem',
      isbn: '978-0-00-000000-0',
      publisher: 'Bitig Press',
      publishDate: '2026',
      language: 'en'
    });
    const ctx = createContext(publishedConfig);

    expect(copyright.canRender(ctx)).toBe(true);
    expect(copyright.renderHTML(ctx)).toBe(
      new StyleManager().generateCopyrightPage(publishedConfig)
    );

    const customNotice = new CopyrightComponent({ customNotice: 'CC BY 4.0', showIsbn: false });
    expect(customNotice.canRender(createContext(bareConfig))).toBe(true);
    expect(customNotice.renderHTML(ctx)).toContain('CC BY 4.0');
    expect(customNotice.renderHTML(ctx)).not.toContain('978-0-00-000000-0');
  });

  test('TocComponent delegates to TOCGenerator and skips empty sections', () => {
    const config = new BookConfig({ title: 'Book', language: 'en' });
    const toc = new TocComponent();

    expect(toc.canRender(createContext(config, []))).toBe(false);

    const section = new Section(1, 'Part One');
    section.addChapter(createChapter(1, 1, 'Intro', '# Intro\nHello'));
    const ctx = createContext(config, [section]);

    expect(toc.canRender(ctx)).toBe(true);
    expect(toc.renderHTML(ctx)).toBe(TOCGenerator.generateHTML([section], 'en'));
    expect(toc.renderMarkdown(ctx)).toBe(TOCGenerator.generateMarkdown([section], 'en'));
  });

  test('ContentComponent renders sections, headers, citations, and page breaks', () => {
    const config = new BookConfig({
      title: 'Book',
      language: 'en',
      sectionHeaderStyle: 'split',
      citations: [{ term: '[1]', replacement: '<sup>[1]</sup>' }]
    });
    const sec1 = new Section(1, 'Origins');
    sec1.addChapter(createChapter(1, 1, 'First', '# First\nRef [1]'));
    sec1.addChapter(createChapter(1, 2, 'Second', '# Second\nText'));

    const content = new ContentComponent();
    const ctx = createContext(config, [sec1]);

    expect(content.canRender(ctx)).toBe(true);
    expect(content.hasPageBreakAfter()).toBe(false);

    const md = content.renderMarkdown(ctx);
    expect(md).toContain('class="section-header"');
    expect(md).toContain('## First');
    expect(md).toContain('Ref <sup>[1]</sup>');
    expect(md).toContain('<div class="page-break"></div>');

    const html = content.renderHTML(ctx);
    expect(html).toContain('<div class="book-body">');
    expect(html).toContain('data-coords="1.1"');

    const noBreaks = new ContentComponent({ chapterBreak: 'none', applyCitations: false });
    const noBreakMd = noBreaks.renderMarkdown(ctx);
    expect(noBreakMd).not.toContain('<div class="page-break"></div>');
    expect(noBreakMd).toContain('Ref [1]');
  });

  test('EpilogueComponent and BibliographyComponent read from specialDocs cleanly', () => {
    const config = new BookConfig({
      title: 'Book',
      citations: [{ term: '[1]', replacement: '<sup>[1]</sup>' }]
    });
    const epilogue = new EpilogueComponent();
    const bibliography = new BibliographyComponent();

    const emptyCtx = createContext(config, [], new Map());
    expect(epilogue.canRender(emptyCtx)).toBe(false);
    expect(bibliography.canRender(emptyCtx)).toBe(false);

    const specialDocs = new Map<string, string>([
      ['epilogue', '# Epilogue\nFinal note [1]'],
      ['bibliography', '# References\n[1] Source A']
    ]);
    const ctx = createContext(config, [], specialDocs);

    expect(epilogue.canRender(ctx)).toBe(true);
    expect(epilogue.renderMarkdown(ctx)).toContain('<sup>[1]</sup>');
    expect(epilogue.renderHTML(ctx)).toContain('class="epilogue-page"');

    expect(bibliography.canRender(ctx)).toBe(true);
    expect(bibliography.renderMarkdown(ctx)).toContain('[1] Source A');
    expect(bibliography.renderMarkdown(ctx)).not.toContain('<sup>[1]</sup>');
    expect(bibliography.renderHTML(ctx)).toContain('class="bibliography-page"');
  });

  test('CoverComponent supports academic-header, thesis-formal, and minimal variants', () => {
    const config = new BookConfig({
      title: 'Relativity',
      subtitle: 'Special & General',
      author: 'A. Einstein',
      publishDate: '2026'
    });
    const ctx = createContext(config);

    const academic = new CoverComponent({
      variant: 'academic-header',
      alignment: 'left',
      institution: 'ETH Zurich'
    });
    expect(academic.hasPageBreakAfter()).toBe(false);
    expect(academic.renderHTML(ctx)).toContain('class="academic-header cover-align-left"');
    expect(academic.renderHTML(ctx)).toContain('ETH Zurich');
    expect(academic.getScopedCSS(ctx)).toContain('.academic-header');

    const thesis = new CoverComponent({
      variant: 'thesis-formal',
      institution: 'ITU',
      advisor: 'Prof. Dr. X'
    });
    expect(thesis.hasPageBreakAfter()).toBe(true);
    expect(thesis.renderHTML(ctx)).toContain('class="cover-page thesis-cover cover-align-center"');
    expect(thesis.renderHTML(ctx)).toContain('Prof. Dr. X');

    const minimal = new CoverComponent({ variant: 'minimal', alignment: 'left' });
    expect(minimal.renderHTML(ctx)).toContain('cover-minimal');
  });

  test('AbstractComponent, PrefaceComponent, AppendixComponent, and DedicationComponent render cleanly', () => {
    const config = new BookConfig({ title: 'Thesis' });
    const specialDocs = new Map<string, string>([
      ['abstract', '# Abstract\nSummary text.'],
      ['preface', '# Preface\nForeword text.'],
      ['appendix', '# Appendix A\nData table.'],
      ['dedication', 'To my family.']
    ]);
    const ctx = createContext(config, [], specialDocs);

    const abstractComp = new AbstractComponent({ keywords: ['quantum', 'logic'] });
    expect(abstractComp.canRender(ctx)).toBe(true);
    expect(abstractComp.renderHTML(ctx)).toContain('class="abstract-page"');
    expect(abstractComp.renderHTML(ctx)).toContain('quantum, logic');
    expect(abstractComp.hasPageBreakAfter()).toBe(false);

    const preface = new PrefaceComponent();
    expect(preface.canRender(ctx)).toBe(true);
    expect(preface.renderHTML(ctx)).toContain('class="preface-page"');

    const appendix = new AppendixComponent();
    expect(appendix.canRender(ctx)).toBe(true);
    expect(appendix.renderHTML(ctx)).toContain('class="appendix-page"');

    const dedicationFromDoc = new DedicationComponent({ alignment: 'center' });
    expect(dedicationFromDoc.canRender(ctx)).toBe(true);
    expect(dedicationFromDoc.renderHTML(ctx)).toContain('dedication-center');

    const dedicationInline = new DedicationComponent({ text: 'For Ada' });
    expect(dedicationInline.canRender(createContext(config))).toBe(true);
    expect(dedicationInline.renderHTML(createContext(config))).toContain('For Ada');
    expect(dedicationInline.getScopedCSS(ctx)).toContain('dedication-page-layout');

    expect(abstractComp.getScopedCSS(ctx)).toContain('.abstract-page');
    expect(preface.getScopedCSS(ctx)).toContain('.preface-page');
    expect(appendix.getScopedCSS(ctx)).toContain('.appendix-page table');
    expect(new EpilogueComponent().getScopedCSS(ctx)).toContain('.epilogue-page::after');

    const bibDefault = new BibliographyComponent();
    expect(bibDefault.getScopedCSS(ctx)).toContain('text-indent: -2em');
    const bibPlain = new BibliographyComponent({ hangingIndent: false });
    expect(bibPlain.getScopedCSS(ctx)).not.toContain('text-indent: -2em');
  });
});
