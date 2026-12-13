import * as fs from 'fs';
import * as path from 'path';

/**
 * Displays the comprehensive diagnostics and quality scoring guide.
 * Reads diagnostics-guide.md from resources.
 */
export function handleDiagnosticsGuide(): void {
  const guidePath = path.join(__dirname, '..', '..', 'resources', 'diagnostics-guide.md');
  if (fs.existsSync(guidePath)) {
    try {
      const content = fs.readFileSync(guidePath, 'utf8');
      console.log(content);
      return;
    } catch (_e) {
      // Fallback if read failed
    }
  }

  console.log(
    `
# BITIG - SEMANTIC DIAGNOSTICS & QUALITY SCORING GUIDE

This guide explains the workflow for quality guidelines and scoring.
1. Run "bitig analyze:init [--file template.json]" to setup quality criteria.
2. Run "bitig analyze:context <coords>" to package manuscript and criteria for the AI.
3. Generate the scoring output JSON file using your LLM.
4. Run "bitig analyze:report <coords> --file <temp.json>" to see the formatted scoring table.
  `.trim()
  );
}

/**
 * Displays the comprehensive English writing workflow guide.
 * Reads README.md if available, otherwise prints the built-in guide.
 */
export function handleGuide(): void {
  const readmePath = path.join(__dirname, '..', '..', '..', 'README.md');
  if (fs.existsSync(readmePath)) {
    try {
      const content = fs.readFileSync(readmePath, 'utf8');
      console.log(content);
      return;
    } catch (_e) {
      // Fallback if read failed
    }
  }

  console.log(`
# BITIG - AI-FRIENDLY BOOK WRITING WORKFLOW GUIDE

Welcome to Bitig! This guide details the workflow steps to write, refine, and compile a structured book with AI assistance.

## WORKFLOW STEPS

1. INITIALIZATION
   Create a new book directory, navigate into it, and run:
     bitig init
   This scaffolds the default structure:
     - book.json: Main book metadata, outline, citations, and themes.
     - assets/: Directory containing section folders and markdown chapters.

2. STRUCTURE MANAGEMENT
   Manage your book hierarchy using structural CLI commands:
     - bitig add:section <secNum> --title "<title>"
     - bitig add:chapter <secNum>.<chapNum> --title "<title>"
     - bitig move:chapter <from> <to>
     - bitig delete:chapter <secNum>.<chapNum>

3. AI CONTEXT PACKAGING & AUTONOMOUS LOOP (For AI Writers)
   When using an LLM / AI Agent to write or continue a chapter, do NOT pass the entire book.
   Instead, package a focused context prompt:
     bitig context <secNum>.<chapNum> [--memory <layers>]
   This generates a prompt pack containing outlines, synopses, preceding chapter content, visual theme guidelines, and injected memory layers.

   🤖 THE AI-FIRST AUTONOMOUS LOOP:
    AI agents can execute a complete autonomous cycle to write, verify, and score content quality:
      1. bitig context 2.3  --> Retrieve prompt pack (including memory logs)
      2. Write/edit manuscript chapter file (assets/section-2/2.3.md)
      3. bitig capture --coords 2.3 (or --epub-chapter 2.3) --> Visual validation
      4. bitig analyze:context 2.3 --> Package chapter content + quality guidelines for AI evaluation
      5. [AI Agent evaluates/scores chapter based on guidelines, outputting a temp JSON file]
      6. bitig analyze:report 2.3 --file temp_diagnostic.json --> Render ASCII report table and save log
      7. bitig learn 2.3 --feedback "feedback" --> Feed style/routine/feedback back into memory
      8. bitig update:metadata 2.3 --synopsis "..." --> AI feedback loop to update index

4. AI AGENT LEARNING & MEMORY
   AI agents learn from feedback and styling decisions, persisting logs inside memory.json:
     bitig learn <scope> [options]
   Options include:
     --feedback "<text>"   Add feedback corrections.
     --style "<text>"      Add styling instructions.
     --routine "<text>"    Add workflow routine rules.
     --clear               Clear memory for the specified scope.

5. DIAGNOSTICS & QUALITY CHECKS
   Run static diagnostics to check for unclosed code blocks, broken internal links, and unused citation terms:
     bitig check

6. COMPILING & PUBLISHING
   Generate your final distribution formats inside the 'dist/' folder:
     bitig build
   This compiles:
     - <bookName>.md: Assembled manuscript with shifted headers and applied citation superscripts.
     - <bookName>.html: Print-styled HTML layout.
     - <bookName>.pdf: Print-ready A4 PDF with covers and page-number aligned TOC (requires Puppeteer).
     - book-metadata.json: Comprehensive structural metadata and chapter summaries for AI search/indexing.

7. LOCAL PREVIEW
   Start a local HTTP preview server that watches assets/ and book.json for changes, recompiles, and hot-reloads the browser automatically (PDF compiling is bypassed to keep reload times under 50ms):
     bitig dev [--port <port>]

8. PROGRAMMATIC METADATA UPDATES
   Update chapter titles and synopses programmatically:
     bitig update:metadata <secNum>.<chapNum> [--synopsis "<text>"] [--title "<title>"]

9. VISUAL SCREENSHOT CAPTURE
   Capture PNG screenshots of PDF pages or specific HTML sections/chapters:
     bitig capture [--page <number>] [--range <start>-<end>] [--coords <coords>] [--selector <selector>] [--output-dir <dir>]

10. SEMANTIC DIAGNOSTICS & QUALITY SCORING
   Facilitate AI-driven quality and consistency evaluations based on customizable rubrics:
     - bitig analyze:init [--file <customTemplatePath>]
       Initializes a template 'quality-guidelines.json' with configurable scoring criteria and weights. If --file is supplied, validates and initializes using the custom template.
     - bitig analyze:context <secNum>.<chapNum>
       Combines the target chapter manuscript with the quality guidelines into a single package.
     - bitig analyze:report <secNum>.<chapNum> --file <tempJsonPath>
       Renders a zero-dependency ASCII table scoring report from an AI evaluation JSON output, and logs the report permanently under 'diagnostics/'.

For detailed command options, run:
  bitig --help

For detailed semantic diagnostics workflow and JSON schemas, run:
  bitig diagnostics-guide

================================================================================
## BOOK CONFIGURATION REFERENCE (book.json)
================================================================================

book.json is the central configuration file of your book project. It governs both structural properties and visual styling.

### 1. Structural Configuration Options

* title: (Required) The primary title of the book.
* subtitle: (Optional) The subtitle of the book.
* author: (Optional) The author's name.
* description: (Optional) A brief summary of the book.
* assetsDir: (Required) Path to the manuscript directory (default: "./assets").
* distDir: (Required) Path to the output directory (default: "./dist").
* outputFilename: (Required) Filename of the compiled book (default: "book.md").
* epilogueFile: (Optional) Epilogue markdown file (default: "epilogue.md").
* bibliographyFile: (Optional) Bibliography markdown file (default: "bibliography.md").
* pdf: (Optional) Enable/disable PDF compilation (default: true).
* language: (Optional) Locale of the book (default: "tr", supported: "tr", "en", "de", "es", "fr").
* sectionTitles: (Optional) Section folder to header title mappings.
* citations: (Optional) Rules for auto-replacement of citations.
* synopses: (Optional) Chapter summaries coordinate map (e.g. {"1.1": "summary"}).

### 2. Styling & Layout Customization

#### Theme Configurations
* theme: Set a predefined style theme (default: "serif").
  - serif: Merriweather (body) + Montserrat (headings). Classic literary look.
  - sans-serif: Inter (body) + Outfit (headings). Modern, clean look.
  - academic: EB Garamond. Classical look with 3cm margins and paragraph indentation.
* customThemePath: Path to a custom CSS stylesheet file. Completely overrides themes.

#### Customizing Layout and Design using CSS (customThemePath)
By pointing customThemePath to a local CSS file, you can customize every detail:

* Typography: Import Google Fonts and define sizes:
  @import url('https://fonts.googleapis.com/css2?family=Lora&family=Playfair+Display&display=swap');
  body { font-family: 'Lora', serif; font-size: 11.5pt; line-height: 1.7; }
  h1, h2 { font-family: 'Playfair Display', serif; }

* Page Dimensions & Margins: Alter margins and page numbering using CSS @page:
  @page {
    size: A4;
    margin: 2.5cm;
    @bottom-center { content: counter(page); font-size: 9pt; }
  }

* Selective Page Layouts: Customize cover page and TOC specifically to hide page numbers:
  @page cover-page-layout { margin: 0; @bottom-center { content: none; } }
  .cover-page { page: cover-page-layout; padding: 3cm; }
  @page toc-page-layout { @bottom-center { content: none; } }
  .toc-page { page: toc-page-layout; }

* Paragraph Styling: Define alignment, spacing, and indents:
  p { text-align: justify; text-indent: 1cm; margin-bottom: 1.2em; orphans: 3; widows: 3; }
  p:first-of-type { text-indent: 0; }

* Custom Containers: Style blockquotes, code blocks, lists, and tables:
  blockquote { font-style: italic; background-color: #f9f9f9; border-left: 5px solid #d2b48c; padding: 10px 20px; }
`);
}
