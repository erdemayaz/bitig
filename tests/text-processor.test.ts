import { TextProcessor } from '../src/text-processor';
import { CitationCompiledRule } from '../src/types';

describe('TextProcessor', () => {
  describe('shiftHeaders', () => {
    it('should shift headers down by one level', () => {
      const content = '# Header 1\n## Header 2\nSome text';
      const expected = '## Header 1\n### Header 2\nSome text';
      expect(TextProcessor.shiftHeaders(content)).toBe(expected);
    });

    it('should not shift headers inside code blocks', () => {
      const content = '# Header 1\n```markdown\n# Code Header\n```\n## Header 2';
      const expected = '## Header 1\n```markdown\n# Code Header\n```\n### Header 2';
      expect(TextProcessor.shiftHeaders(content)).toBe(expected);
    });

    it('should handle deeply nested headers (H3 and H4)', () => {
      const content = '### Header 3\n#### Header 4';
      const expected = '#### Header 3\n##### Header 4';
      expect(TextProcessor.shiftHeaders(content)).toBe(expected);
    });

    it('should return empty string if content is empty', () => {
      expect(TextProcessor.shiftHeaders('')).toBe('');
      expect(TextProcessor.shiftHeaders(undefined as any)).toBe('');
    });
  });

  describe('applyCitations', () => {
    it('should replace matched terms with citation markup', () => {
      const rules: CitationCompiledRule[] = [
        {
          term: /quantum entanglement/g,
          replacement: 'quantum entanglement<sup>[1]</sup>'
        }
      ];
      const content = 'This is a discussion on quantum entanglement.';
      const expected = 'This is a discussion on quantum entanglement<sup>[1]</sup>.';
      expect(TextProcessor.applyCitations(content, rules)).toBe(expected);
    });

    it('should handle multiple rules', () => {
      const rules: CitationCompiledRule[] = [
        {
          term: /term A/g,
          replacement: 'term A<sup>[1]</sup>'
        },
        {
          term: /term B/g,
          replacement: 'term B<sup>[2]</sup>'
        }
      ];
      const content = 'Matching term A and term B here.';
      const expected = 'Matching term A<sup>[1]</sup> and term B<sup>[2]</sup> here.';
      expect(TextProcessor.applyCitations(content, rules)).toBe(expected);
    });

    it('should return content unchanged if it is empty, or if rules is empty/invalid', () => {
      expect(TextProcessor.applyCitations('', [])).toBe('');
      expect(TextProcessor.applyCitations('hello', [])).toBe('hello');
      expect(TextProcessor.applyCitations('hello', null as any)).toBe('hello');
    });

    it('should skip citation rules that are invalid or malformed', () => {
      const rules: CitationCompiledRule[] = [
        null as any,
        { term: null as any, replacement: 'replacement' },
        { term: /term/g, replacement: 1234 as any }
      ];
      expect(TextProcessor.applyCitations('This is a term.', rules)).toBe('This is a term.');
    });
  });

  describe('slugify', () => {
    it('should convert heading to a url slug', () => {
      expect(TextProcessor.slugify('Hello World!')).toBe('hello-world');
      expect(TextProcessor.slugify('  Spaced  Out  ')).toBe('spaced-out');
    });

    it('should correctly map Turkish characters', () => {
      expect(TextProcessor.slugify('Çalışma Odası Şenliği')).toBe('calisma-odasi-senligi');
      expect(TextProcessor.slugify('Ilık Göller Öksüz Kalmasın')).toBe(
        'ilik-goller-oksuz-kalmasin'
      );
    });

    it('should return empty string if text is empty', () => {
      expect(TextProcessor.slugify('')).toBe('');
      expect(TextProcessor.slugify(undefined as any)).toBe('');
    });
  });

  describe('parseMarkdownWithMathProtection', () => {
    it('should return empty string for empty or nullish input', () => {
      expect(TextProcessor.parseMarkdownWithMathProtection('')).toBe('');
      expect(TextProcessor.parseMarkdownWithMathProtection(undefined as any)).toBe('');
    });

    it('should parse standard markdown normally', () => {
      const html = TextProcessor.parseMarkdownWithMathProtection('# Title\n\nSome _italic_ text.');
      expect(html).toContain('<h1>Title</h1>');
      expect(html).toContain('<em>italic</em>');
    });

    it('should protect inline $...$ and \\(...\\) math from markdown emphasis', () => {
      const md = 'Inline $x_1 + x_2 = y_i$ and paren \\(a_1 + b_2\\) with _emphasis_.';
      const html = TextProcessor.parseMarkdownWithMathProtection(md);
      expect(html).toContain('$x_1 + x_2 = y_i$');
      expect(html).toContain('\\(a_1 + b_2\\)');
      expect(html).toContain('<em>emphasis</em>');
    });

    it('should protect display math blocks ($$...$$, \\[...\\], \\begin...\\end)', () => {
      const md = [
        '$$\\sum_{i=1}^{n} x_i$$',
        '',
        '\\[\\alpha_1 + \\beta_2\\]',
        '',
        '\\begin{align*}a_1 &= b_1 \\\\ c_2 &= d_2\\end{align*}'
      ].join('\n');
      const html = TextProcessor.parseMarkdownWithMathProtection(md);
      expect(html).toContain('$$\\sum_{i=1}^{n} x_i$$');
      expect(html).toContain('\\[\\alpha_1 + \\beta_2\\]');
      expect(html).toContain('\\begin{align*}a_1 &amp;= b_1 \\\\ c_2 &amp;= d_2\\end{align*}');
      expect(html).not.toContain('<em>');
    });

    it('should escape <, >, and & inside restored math blocks for HTML/XHTML safety', () => {
      const md = 'Inequality $a < b$ and $x > y$ and $$p & q$$.';
      const html = TextProcessor.parseMarkdownWithMathProtection(md);
      expect(html).toContain('$a &lt; b$');
      expect(html).toContain('$x &gt; y$');
      expect(html).toContain('$$p &amp; q$$');
    });

    it('should not treat math-like syntax inside inline code or fenced code blocks as math', () => {
      const md = [
        'Use `$x_1 + y_2$` in code.',
        '',
        '```bash',
        'echo "$HOME_DIR" && echo "$$a_1$$"',
        '```'
      ].join('\n');
      const html = TextProcessor.parseMarkdownWithMathProtection(md);
      expect(html).toContain('<code>$x_1 + y_2$</code>');
      expect(html).toContain('echo &quot;$HOME_DIR&quot; &amp;&amp; echo &quot;$$a_1$$&quot;');
    });

    it('should not treat escaped dollar signs as math delimiters', () => {
      const md = 'Costs \\$5 and \\$10 for _special_ items.';
      const html = TextProcessor.parseMarkdownWithMathProtection(md);
      expect(html).toContain('<em>special</em>');
    });
  });
});
