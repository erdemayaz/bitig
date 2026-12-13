import { ContextPackager } from '../src/context-packager';
import { BookCompiler } from '../src/book-compiler';
import { BookConfig } from '../src/book-config';
import { Section } from '../src/section';
import { Chapter } from '../src/chapter';
import { AgentMetadataGenerator } from '../src/agent-metadata-generator';

describe('ContextPackager', () => {
  it('should package AI context correctly in English', () => {
    const config = new BookConfig({
      title: 'Context Book',
      author: 'Ayla',
      description: 'Sci-fi novel',
      theme: 'academic',
      language: 'en',
      citations: [
        {
          term: 'Turing',
          replacement: 'Turing<sup>[1]</sup>'
        }
      ]
    });
    const compiler = new BookCompiler(config);
    jest.spyOn(compiler, 'scanAndLoad').mockImplementation(() => {});

    // Create sections and chapters
    const section1 = new Section(1, 'Introduction');
    const chapter1 = new Chapter('assets/section-1/1.1.md', './assets');
    chapter1.title = 'A New Dawn';
    chapter1.rawContent = 'Paragraph one of the first chapter. This is about Turing.';

    const chapter2 = new Chapter('assets/section-1/1.2.md', './assets');
    chapter2.title = 'The Machine Rise';
    chapter2.rawContent = 'This is the target chapter content.';

    section1.addChapter(chapter1);
    section1.addChapter(chapter2);
    compiler.sections = [section1];

    compiler.metadataGenerator = new AgentMetadataGenerator(config, compiler.sections);

    const packager = new ContextPackager(compiler);
    const result = packager.packageContextFor(1, 2);

    expect(result).toContain('# BOOK WRITING CONTEXT PACK');
    expect(result).toContain('Section 1, Chapter 2');
    expect(result).toContain('Context Book');
    expect(result).toContain('Ayla');
    expect(result).toContain('academic');
    expect(result).toContain('Term: "Turing"');
    expect(result).toContain('Paragraph one of the first chapter.');
    expect(result).toContain('This is the target chapter content.');
  });

  it('should package AI context correctly in Turkish', () => {
    const config = new BookConfig({
      title: 'Bağlam Kitabı',
      author: 'Ayla',
      description: 'Bilim kurgu',
      theme: 'serif',
      language: 'tr',
      citations: [
        {
          term: 'Turing',
          replacement: 'Turing<sup>[1]</sup>'
        }
      ]
    });
    const compiler = new BookCompiler(config);
    jest.spyOn(compiler, 'scanAndLoad').mockImplementation(() => {});

    // Create sections and chapters
    const section1 = new Section(1, 'Giriş');
    const chapter1 = new Chapter('assets/section-1/1.1.md', './assets');
    chapter1.title = 'Yeni Bir Şafak';
    chapter1.rawContent = 'İlk bölümün birinci paragrafı. Bu Turing hakkındadır.';

    const chapter2 = new Chapter('assets/section-1/1.2.md', './assets');
    chapter2.title = 'Makinelerin Yükselişi';
    chapter2.rawContent = 'Bu hedef bölüm içeriğidir.';

    section1.addChapter(chapter1);
    section1.addChapter(chapter2);
    compiler.sections = [section1];

    compiler.metadataGenerator = new AgentMetadataGenerator(config, compiler.sections);

    const packager = new ContextPackager(compiler);
    const result = packager.packageContextFor(1, 2);

    expect(result).toContain('# KİTAP YAZIM BAĞLAM PAKETİ');
    expect(result).toContain('Kısım 1, Bölüm 2');
    expect(result).toContain('Bağlam Kitabı');
    expect(result).toContain('Ayla');
    expect(result).toContain('serif');
    expect(result).toContain('Terim: "Turing"');
    expect(result).toContain('İlk bölümün birinci paragrafı.');
    expect(result).toContain('Bu hedef bölüm içeriğidir.');
  });

  it('should throw error if target chapter does not exist in the book', () => {
    const config = new BookConfig({
      title: 'Context Book',
      assetsDir: './assets',
      distDir: './dist'
    });
    const compiler = new BookCompiler(config);
    jest.spyOn(compiler, 'scanAndLoad').mockImplementation(() => {});
    compiler.sections = [new Section(1, 'S1')];

    const packager = new ContextPackager(compiler);
    expect(() => packager.packageContextFor(1, 10)).toThrow(
      'Target chapter 1.10 not found in the scanned files.'
    );
  });

  it('should package context with missing metadata, empty target chapter, no citations and no preceding chapter', () => {
    const config = new BookConfig({
      title: 'Minimal Context Book',
      assetsDir: './assets',
      distDir: './dist',
      citations: [],
      language: 'en'
    });
    const compiler = new BookCompiler(config);
    jest.spyOn(compiler, 'scanAndLoad').mockImplementation(() => {});

    const section = new Section(1, 'S1');
    const chapter1 = new Chapter('assets/section-1/1.1.md', './assets');
    chapter1.title = 'Empty Target';
    chapter1.rawContent = '';
    section.addChapter(chapter1);
    compiler.sections = [section];
    compiler.metadataGenerator = null;

    const packager = new ContextPackager(compiler);
    const result = packager.packageContextFor(1, 1);

    expect(result).toContain('Empty Target');
    expect(result).toContain('No citations defined.');
    expect(result).toContain('No preceding chapter exists.');
    expect(result).toContain('The target chapter is currently empty.');
  });
});
