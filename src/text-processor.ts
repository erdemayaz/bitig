import { CitationCompiledRule } from './types';
import { marked } from 'marked';

export class TextProcessor {
  /**
   * Shifts markdown header levels down by one level.
   * e.g., "# Header" -> "## Header"
   * Safely ignores any text inside markdown code blocks.
   * @param content
   * @returns string
   */
  public static shiftHeaders(content: string): string {
    if (!content) return '';

    let inCodeBlock = false;
    return content
      .split('\n')
      .map((line: string): string => {
        if (line.trim().startsWith('```')) {
          inCodeBlock = !inCodeBlock;
          return line;
        }
        if (inCodeBlock) {
          return line;
        }
        if (line.startsWith('# ')) return '## ' + line.slice(2);
        if (line.startsWith('## ')) return '### ' + line.slice(3);
        if (line.startsWith('### ')) return '#### ' + line.slice(4);
        if (line.startsWith('#### ')) return '##### ' + line.slice(5);
        return line;
      })
      .join('\n');
  }

  /**
   * Applies citation replacement rules to the content.
   * @param content
   * @param rules
   * @returns string
   */
  public static applyCitations(content: string, rules: CitationCompiledRule[]): string {
    if (!content || !Array.isArray(rules) || rules.length === 0) {
      return content;
    }

    let processedContent = content;
    for (const rule of rules) {
      if (rule && rule.term && typeof rule.replacement === 'string') {
        processedContent = processedContent.replace(rule.term, rule.replacement);
      }
    }
    return processedContent;
  }

  /**
   * Converts a heading string into a URL-friendly slug.
   * Handles Turkish character mapping appropriately.
   * @param text
   * @returns string
   */
  public static slugify(text: string): string {
    if (!text) return '';

    const trMap: { [key: string]: string } = {
      ç: 'c',
      ğ: 'g',
      ı: 'i',
      ö: 'o',
      ş: 's',
      ü: 'u',
      Ç: 'c',
      Ğ: 'g',
      İ: 'i',
      Ö: 'o',
      Ş: 's',
      Ü: 'u'
    };

    const slug = text
      .split('')
      .map((c: string): string => trMap[c] || c)
      .join('');
    return slug
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_]+/g, '-')
      .replace(/-+/g, '-');
  }

  /**
   * Parses Markdown content into HTML using marked, while protecting LaTeX math
   * expressions from Markdown parser syntax rules (such as underscore emphasis `_..._`).
   * @param mdContent
   * @returns string (HTML)
   */
  public static parseMarkdownWithMathProtection(mdContent: string): string {
    if (!mdContent) return '';
    const mathBlocks: string[] = [];
    const codeBlocks: string[] = [];

    // Protect code blocks first so math inside code blocks isn't touched
    let protectedMd = mdContent.replace(/(```[\s\S]*?```|`[^`\n]+`)/g, (match) => {
      const key = `BITIGCODEBLOCK${codeBlocks.length}BITIG`;
      codeBlocks.push(match);
      return key;
    });

    // Protect display math ($$ ... $$, \begin...\end, and \[...\])
    protectedMd = protectedMd.replace(
      /(\\begin\{[a-zA-Z0-9]+\*?\}[\s\S]*?\\end\{[a-zA-Z0-9]+\*?\}|\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\])/g,
      (match) => {
        const key = `BITIGMATHBLOCK${mathBlocks.length}BITIG`;
        mathBlocks.push(match);
        return key;
      }
    );

    // Protect inline math ($...$ and \(...\))
    protectedMd = protectedMd.replace(/((?<!\\)\$[^$\n]+\$|\\\([\s\S]*?\\\))/g, (match) => {
      const key = `BITIGMATHBLOCK${mathBlocks.length}BITIG`;
      mathBlocks.push(match);
      return key;
    });

    // Restore code blocks into markdown
    protectedMd = protectedMd.replace(
      /BITIGCODEBLOCK(\d+)BITIG/g,
      (_, id) => codeBlocks[parseInt(id, 10)]
    );

    // Now pass to marked
    let html = marked.parse(protectedMd) as string;

    // Restore math blocks in HTML (escape &, <, > for HTML/XHTML safety)
    html = html.replace(/BITIGMATHBLOCK(\d+)BITIG/g, (_, id) =>
      TextProcessor.escapeHtmlInMath(mathBlocks[parseInt(id, 10)])
    );

    return html;
  }

  private static escapeHtmlInMath(math: string): string {
    return math.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
}
