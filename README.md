# Bitig - OOP Book Compiler and Writing Workflow CLI

![TypeScript](https://img.shields.io/badge/TypeScript-%23007ACC.svg?logo=typescript&logoColor=white)
![NPM Version](https://img.shields.io/npm/v/@erdemayaz/bitig.svg)
![License](https://img.shields.io/npm/l/@erdemayaz/bitig.svg)
![Coverage](https://img.shields.io/badge/coverage-97%25-brightgreen)
![Code Style](https://img.shields.io/badge/code_style-prettier-ff69b4.svg)
![Languages](https://img.shields.io/badge/languages-TR%20%7C%20EN%20%7C%20DE%20%7C%20ES%20%7C%20FR-blueviolet)

Bitig is a structured, type-safe TypeScript command-line tool, SDK, and MCP server designed for authors and AI agents to outline, write, analyze, lint, and compile manuscripts into high-quality publications (Markdown, HTML, PDF, opt-in EPUB 3, and AI-readable metadata).

📍 **[Project Roadmap](roadmap.md)** — View our active roadmap and upcoming features.

---

## Getting Started

Requires **Node.js `>= 20.0.0`**.

Install globally for CLI usage, or as a project dependency for the TypeScript SDK:

```bash
# Global CLI installation
npm install -g @erdemayaz/bitig

# Or local installation (for TypeScript SDK / project scripts)
npm install @erdemayaz/bitig
```

To initialize a minimal book structure in your current working directory, run:

```bash
bitig init
```

This creates:

- `book.json`: Minimal English configuration (`Untitled Book`, `language: "en"`, `sectionTitles`, etc.).
- `assets/section-1/1.1.md`: Initial chapter markdown file (`# Chapter 1`).

### Project Directory Structure

As you write, compile, and run AI diagnostics, a Bitig workspace looks like this:

```text
my-book/
├── book.json                       # Central book configuration & metadata
├── quality-guidelines.json         # Optional custom AI scoring rubric (via analyze:init)
├── memory.json                     # Optional persistent AI agent memory (via learn)
├── assets/                         # Manuscript source files
│   ├── section-1/
│   │   ├── 1.1.md
│   │   └── 1.2.md
│   ├── abstract.md                 # Optional abstract (for academic-article / thesis)
│   ├── preface.md                  # Optional preface/foreword
│   ├── dedication.md               # Optional dedication page
│   ├── appendix.md                 # Optional appendix
│   ├── epilogue.md                 # Optional epilogue (Section 998)
│   └── bibliography.md             # Optional bibliography (Section 999)
├── diagnostics/                    # Saved evaluation logs (diagnostic_1.1.json, etc.)
└── dist/                           # Compiled outputs (book.md, book.html, book.pdf, book.epub, screenshots/)
```

> **Note on PDF & Visual Capture Environments (Docker / CI):** Bitig uses **Puppeteer** for PDF compilation and visual screenshot capture. In minimal Linux containers or CI runners, ensure Chromium system dependencies are installed (or pass `--no-pdf` when PDF rendering is not needed).

---

## Command Reference

### 1. Compiling the Book

```bash
bitig build [options]
```

Generates compiled outputs inside the `dist/` directory (Markdown, HTML, PDF by default, AI metadata JSON, and optionally EPUB 3).

- `--pdf` / `--no-pdf`: Enables (default) or skips Puppeteer PDF rendering while still compiling Markdown, HTML, and AI metadata.
- `--epub` / `--no-epub`: Enables or disables EPUB 3 compilation (disabled by default; `--epub` overrides `epub: false` in `book.json`, `--no-epub` overrides `epub: true`).
- `-t, --theme <serif|sans-serif|academic>`: Overrides the visual stylesheet.
- `-l, --layout <profile>`: Overrides the layout profile (`standard-book`, `novel`, `academic-article`, `thesis`, `minimal`).
- `--page-size <A4|A5>`: Overrides the page size.
- `-o, --output <name>`: Overrides the compiled markdown output filename (e.g. `book.md`).
- `-d, --dist <dir>`: Overrides the output distribution directory.
- `-c, --config <path>`: Points to a custom configuration JSON (defaults to `./book.json`).

> **Tip:** Run `bitig layouts` to inspect all built-in layout profiles, their page geometry, and default component pipelines, or initialize directly with `bitig init --layout <profile>`.

### 2. Local Preview Server (Hot-Reload)

```bash
bitig dev [options]
# Alias: bitig serve
```

Starts a local HTTP development server that watches manuscript files, recompiles HTML on change, and hot-reloads connected browsers in real time.

- `-p, --port <number>`: Port for the preview server (defaults to `3000`).
- `-c, --config <path>`: Path to a custom `book.json` configuration file.

### 3. Manuscript Structure & Metadata Management

Manage sections, chapters, and chapter metadata without manually renaming files or editing JSON indexes:

```bash
# Add a new section folder and update book.json
bitig add:section 2 --title "The Silicon Mind"

# Add a chapter file under section 2
bitig add:chapter 2.1 --title "First Breath of the Machine"

# Move/re-index a chapter file and references
bitig move:chapter 2.1 2.2

# Delete a chapter markdown file
bitig delete:chapter 2.2

# Programmatically update a chapter's synopsis in book.json and/or its H1 title
bitig update:metadata 2.2 --title "Updated Title" --synopsis "Concise chapter summary."
```

- `--title "<title>"`: Sets the section/chapter title (`add:section`, `add:chapter`) or updates the chapter's H1 heading (`update:metadata`).
- `--synopsis "<text>"`: Updates the chapter synopsis entry in `book.json` (`update:metadata`).

### 4. Writing Statistics

```bash
bitig stats
```

Displays draft statistics (word count, reading time estimation) and structural layout mapping.

### 5. Integrity Checks & Diagnostics

```bash
bitig check
```

Scans the manuscript for:

- Odd number of backticks (unclosed code blocks).
- Broken internal links pointing to non-existent markdown chapters.
- Citation terms declared in `book.json` that are unused in the text.

### 6. Semantic Search

```bash
bitig search "<keyword>"
```

Crawls all chapter files and returns line matches, files, line numbers, and headings.

### 7. AI Agent Context Packaging

```bash
bitig context <sectionNum>.<chapterNum> [--memory <layers>]
```

Produces a focused context window prompt pack for LLM/RAG writers to edit or continue the target chapter. Contains outlines, synopses, preceding chapter content, visual theme guidelines, and injected memory layers.

- `--target <sec>.<chap>`: Alternative flag form to specify the target chapter coordinates.
- `--memory <layers>`: Comma-separated list of memory layers to inject (`global`, `section`, `chapter`, or `none`. Default: all layers).

### 8. AI Agent Learning & Memory

```bash
bitig learn <scope> [options]
```

Updates the persistent AI agent memory log (`memory.json`).

- `<scope>`: Can be `global`, `section:<secNum>` (or `<secNum>`), or `chapter:<coords>` (or `<coords>`, e.g., `1.3`).
- `--feedback "<text>"`: Adds user/agent feedback comments.
- `--style "<text>"`: Adds layout or style instructions.
- `--routine "<text>"`: Adds workflow/action rule constraints.
- `--clear`: Clears memory for the specified scope.

_Example:_

```bash
bitig learn global --feedback "Never run git commit without permission"
bitig learn 1.3 --style "Render mathematical formulas in italics"
```

### 9. Visual Screenshot Capture

```bash
bitig capture [options]
```

Generates PNG screenshots of compiled PDF pages, specific HTML sections/chapters, or EPUB chapter renders for layout verification (useful for visual regression checks by AI agents).

> **Prerequisite:** Options targeting PDF or HTML (`--page`, `--range`, `--coords`, `--selector`) inspect the compiled artifacts in `dist/`, so run `bitig build` first. By contrast, `--epub-chapter` generates chapter XHTML on-the-fly and does **not** require a pre-built `.epub` file.

- `--page <number>`: Capture a specific page of the compiled PDF (default: `1` when no HTML/EPUB option is given).
- `--range <start>-<end>`: Capture a range of PDF pages (e.g. `1-3`).
- `--coords <coords>`: Capture a specific chapter by section/chapter coordinates from the compiled HTML (e.g. `1.1`).
- `--selector <selector>`: Capture a specific HTML element using a CSS selector (e.g. `".cover-page"`).
- `--epub-chapter <coords>`: Render and screenshot a specific EPUB chapter by coordinates (e.g. `1.1`). No `.epub` file is required — XHTML is generated on-the-fly.
- `--output-dir <dir>`: Custom folder to save screenshots (defaults to `dist/screenshots`).

### 10. Workflow Guide

```bash
bitig guide
```

Outputs this writing workflow guide directly to the terminal for easy reading by AI agents.

### 11. Semantic Diagnostics Guide

```bash
bitig diagnostics-guide
```

Outputs the detailed step-by-step semantic diagnostics and quality scoring guide directly to the terminal for easy reading by AI agents.

### 12. Semantic Diagnostics & Quality Scoring

Provide a framework to analyze manuscript quality (e.g. style consistency, narrative flow, readability) using AI evaluations based on custom rubrics. For a complete guide on how this loop works, run `bitig diagnostics-guide`.

```bash
# Initialize a template quality-guidelines.json schema in the project root
bitig analyze:init [--file <custom_template_json>]

# Generate a unified payload of the chapter manuscript + quality guidelines for the AI agent
bitig analyze:context <sectionNum>.<chapterNum>

# Format and record the AI evaluation JSON report into an ASCII table and save it to the diagnostics/ folder
bitig analyze:report <sectionNum>.<chapterNum> --file <path_to_ai_evaluation_json>
```

- **`analyze:init`**: Creates `quality-guidelines.json` where editors or AI agents define evaluation criteria and weights. If `--file <path>` is supplied, it validates and initializes from your custom JSON template.
- **`analyze:context`**: Combines the guidelines and target chapter content into a text package for AI evaluation.
- **`analyze:report`**: Reads an evaluation JSON file (`{ "scores": { "<CriteriaKey>": 0..100 }, "feedback": "..." }`), computes a weighted score out of 100 (normalized across enabled criteria weights), prints an ASCII table, and saves `diagnostics/diagnostic_<section>.<chapter>.json`.

**`quality-guidelines.json` Schema Example:**

```json
{
  "projectType": "technical-book",
  "baseScore": 100,
  "criteria": {
    "AccuracyAndVeracity": {
      "weight": 0.4,
      "description": "Technical accuracy and verifiable claims.",
      "enabled": true
    },
    "LogicalProgression": {
      "weight": 0.3,
      "description": "Clear progression of concepts and examples.",
      "enabled": true
    },
    "ReadabilityAndMechanics": {
      "weight": 0.3,
      "description": "Grammar, clarity, and tone consistency.",
      "enabled": true
    }
  },
  "customRules": ["Avoid passive voice in step-by-step tutorials."]
}
```

_(Weights are fractional numbers; the default template sums to `1.0`, and `analyze:report` normalizes scores against the sum of all `enabled: true` weights.)_

### 13. MCP Server (AI Agent Integration)

Bitig includes a built-in **Model Context Protocol (MCP)** server supporting both local `stdio` (default) and remote `Streamable HTTP` transports:

```bash
# Local stdio mode (default — for Antigravity, Claude Desktop, Cursor, etc.)
bitig mcp

# Streamable HTTP mode (for remote/host deployments)
BITIG_MCP_TOKEN=your-secret-token bitig mcp --transport http --host 0.0.0.0 --port 3001 --root /path/to/book
```

- `--transport <stdio|http>`: Transport layer (defaults to `stdio`).
- `-p, --port <number>`: HTTP port when using `--transport http` (defaults to `3001`).
- `--host <address>`: HTTP bind address (defaults to `127.0.0.1`).
- `--root <dir>`: Workspace root directory boundary for path resolution (defaults to current working directory).
- `--token <token>`: Optional Bearer auth token for HTTP mode (can also be set via `BITIG_MCP_TOKEN`).

> **Security Note:** If neither `--token` nor `BITIG_MCP_TOKEN` is provided in HTTP mode, `/mcp` endpoints accept **unauthenticated** requests without warning. Always configure a strong token when binding to `--host 0.0.0.0` or any non-loopback interface.

**Client Configuration Example (`stdio`):**

```json
{
  "mcpServers": {
    "bitig": {
      "command": "npx",
      "args": ["-y", "@erdemayaz/bitig", "mcp"]
    }
  }
}
```

**Exposed Capabilities:**

- **17 `kebab-case` Tools:** `bitig-init`, `bitig-build`, `bitig-capture` (returns base64 PNG images), `bitig-layouts` (lists built-in layout profiles), `bitig-add-section`, `bitig-add-chapter`, `bitig-move-chapter`, `bitig-delete-chapter`, `bitig-update-metadata`, `bitig-stats`, `bitig-check`, `bitig-search`, `bitig-context`, `bitig-learn`, `bitig-analyze-init`, `bitig-analyze-context`, `bitig-analyze-report`.
- **4 Resources:** `bitig://guide`, `bitig://diagnostics-guide`, `bitig://config`, `bitig://memory`.
- **1 Prompt:** `autonomous-chapter-loop`.

---

## AI Agent Workflow Guide

When writing or editing using Bitig, you can leverage the **AI-First Autonomous Loop** to write, verify, and summarize content without human intervention:

### 🤖 The AI-First Autonomous Loop

AI agents can execute a complete autonomous loop to draft, visually inspect, score, and summarize chapters:

1. **`bitig context <coords>`**: Retrieve the complete RAG prompt pack for the chapter you are writing. This feeds you preceding chapter text, outline constraints, injected memory logs, and tone rules so you can match vocabulary and pacing perfectly.
2. **Draft/Edit the content**: Write or update the markdown file under `assets/section-X/X.Y.md`.
3. **`bitig build`** + **`bitig capture --coords <coords>`** (or `bitig capture --epub-chapter <coords>` directly): Generate a visual screenshot of the rendered chapter to verify visual layout, font scaling, or custom CSS rules programmatically.
4. **`bitig analyze:context <coords>`**: Package the chapter manuscript with custom scoring rubrics defined in `quality-guidelines.json` so you can evaluate the quality of the written chapter.
5. **Evaluate & Score**: Perform the quality diagnostic evaluation on the packed context, and output a temporary JSON file (e.g. `temp_diagnostic.json`).
6. **`bitig analyze:report <coords> --file <path>`**: Parse and format the evaluation JSON into an ASCII CLI report table, while saving a permanent log in the `diagnostics/` folder.
7. **`bitig learn <coords> --feedback "feedback"`**: Feed back any stylistic corrections or instructions to ensure subsequent generations adapt.
8. **`bitig update:metadata <coords> --synopsis "..."`**: Programmatically write a concise summary (synopsis) of what you wrote back to `book.json`. This updates the book's index so subsequent AI agents writing later chapters have an accurate summary of your chapter.

---

### General Workflow Loop

1. **Read Outlines**: Run `bitig stats` to check the manuscript layout.
2. **Retrieve Context**: Run `bitig context <coords>` for the chapter you are writing. Use the preceding chapter text to match vocabulary, character details, and pacing.
3. **Drafting / Updating**:
   - Write your markdown chapter inside its designated file under `assets/section-X/X.Y.md`.
   - Or programmatically update titles or summaries using `bitig update:metadata <coords> --title "Title" --synopsis "Synopsis"`.
4. **Keyword Check**: Use `bitig search "<keyword>"` to check consistency of terms across other sections.
5. **Diagnostics & Quality Checks**:
   - Run `bitig check` to verify formatting.
   - Run `bitig analyze:context <coords>` and evaluate, then report with `bitig analyze:report <coords> --file <path>` to verify manuscript quality.
6. **Local Preview**: Run `bitig dev` to start the live preview server, open `http://localhost:3000` in a browser, and watch changes compile and hot-reload in real time.
7. **Visual Verification**: Run `bitig build` and `bitig capture` to generate layout screenshots of specific pages or chapters and verify visual styling programmatically.
8. **Compile for Release**: Run `bitig build` to generate the final distribution files (including PDF and optional EPUB 3 compilation).
9. **Commit & Format**: Run `git commit -m "your message"`. Husky and `lint-staged` will automatically run Prettier to format your modifications before finalizing the commit.

---

## Book Configuration Reference (`book.json`)

`book.json` is the central configuration file of your book project. It governs both structural properties (e.g. metadata, files) and visual styling (e.g. themes, custom CSS, layout parameters).

### 1. Structural & Publishing Configuration Options

- **`title`** (Required - `string`): The primary title of the book. Printed on the cover page, headers, and metadata.
- **`subtitle`** (Optional - `string`): The subtitle of the book. Printed below the title.
- **`author`** (Optional - `string`): The author's name. Printed on the cover page and metadata (defaults to `"Anonymous"`).
- **`description`** (Optional - `string`): A brief summary of the book. Printed on the cover page and used in metadata.
- **`assetsDir`** (Required - `string`): Path to the manuscript directory (default: `"./assets"`). Contains section directories (e.g. `section-1`) and special chapters.
- **`distDir`** (Required - `string`): Path to the output directory (default: `"./dist"`).
- **`outputFilename`** (Required - `string`): Filename of the compiled book (default: `"book.md"`). Basename is used to name HTML (`book.html`), PDF (`book.pdf`), and EPUB (`book.epub`).
- **`epilogueFile`** (Optional - `string`): Name of the epilogue file under `assetsDir` (default: `"epilogue.md"`). Treated as Section 998.
- **`bibliographyFile`** (Optional - `string`): Name of the bibliography file under `assetsDir` (default: `"bibliography.md"`). Treated as Section 999.
- **`pdf`** (Optional - `boolean`): Enables/disables PDF compilation via Puppeteer (default: `true`).
- **`epub`** (Optional - `boolean`): Enables/disables EPUB 3 compilation (default: `false`, opt-in). Set to `true` to generate a `.epub` file alongside the PDF, or use `--epub` from the CLI.
- **`language`** (Optional - `string`): Locale code of the book (supported: `"en"`, `"tr"`, `"de"`, `"es"`, `"fr"`). Determines TOC headings and template localizations. Note: `bitig init` generates `"language": "en"`, while `BookConfig` falls back to `"tr"` if the `language` key is omitted from `book.json`.
- **`sectionTitles`** (Optional - `Record<string, string>`): Map of section folder numbers (e.g. `"1"`) to section header titles.
- **`sectionHeaderStyle`** (Optional - `string`): Controls section heading rendering (`"combined"` | `"split"` | `"title-only"` | `"hidden"`, default: `"combined"`).
- **`citations`** (Optional - `Array<{ term: string, replacement: string }>`): Auto-replacement rules for inserting reference citations (e.g., term matching to HTML footnotes).
- **`synopses`** (Optional - `Record<string, string>`): Coordinate mapping of custom summaries for chapters (e.g. `"1.1": "Chapter 1.1 synopsis"`).
- **`isbn`**, **`publisher`**, **`publishDate`**, **`copyright`** (Optional - `string`): Publishing and legal metadata rendered on the copyright page and embedded into HTML/EPUB metadata.

### 2. Styling, Layout Profiles & Component Composition

#### Layout Profiles (`layout`, `page`, `components`)

- **`layout`** (Optional - `string`): Selects a predefined layout profile (defaults to `"standard-book"`). Built-in profiles:
  - **`standard-book`**: Classic A4 `serif` layout (`cover` → `copyright` → `toc` → `content`).
  - **`novel`**: Compact A5 `serif` layout (`cover` → `copyright` → `dedication` → `toc` → `content` with `title-only` headers → `epilogue`).
  - **`academic-article`**: Two-column A4 `academic` layout (`cover` with `academic-header` → `abstract` → `content` → `bibliography`).
  - **`thesis`**: Formal A4 `academic` layout with `3.5cm` left binding margin (`cover` with `thesis-formal` → `copyright` → `dedication` → `abstract` → `preface` → `toc` → `content` → `appendix` → `bibliography` → `epilogue`).
  - **`minimal`**: Content-only A4 `sans-serif` layout (`content`).
- **`page`** (Optional - `object`): Overrides the profile's page geometry (`size`: `"A4" | "A5" | "Letter"`, `margins`: `{ top, right, bottom, left }`, `columns`: `1 | 2`, `pageNumbering`: `"decimal" | "roman" | "none"`).
- **`components`** (Optional - `Array<{ type, enabled?, options? }>`): Overrides or reorders the component pipeline. Supported types: `cover`, `copyright`, `dedication`, `abstract`, `preface`, `toc`, `content`, `appendix`, `epilogue`, `bibliography`.

#### Theme Configurations

- **`theme`** (Optional - `string`): Set a predefined style theme (default: `"serif"`).
  - **`serif`**: Uses **Merriweather** for body and **Montserrat** for headings. Offers a classic literary look.
  - **`sans-serif`**: Uses **Inter** for body and **Outfit** for headings. Modern, clean look.
  - **`academic`**: Uses **EB Garamond** for body and headings. Clean classical look with 3cm margins and paragraph indentation.
- **`customThemePath`** (Optional - `string`): Path to a custom CSS stylesheet file. If provided, completely overrides the predefined themes.

#### Customizing Layout and Design using CSS (`customThemePath`)

By pointing `customThemePath` to a local CSS file (e.g. `"./custom.css"`), you can customize every detail of the book's look and feel for HTML and PDF outputs:

- **Typography & Fonts**: Import Google Fonts or system fonts, and define font sizes:

  ```css
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=Lora:ital,wght@0,400;0,600;1,400&display=swap');

  body {
    font-family: 'Lora', serif;
    font-size: 11.5pt;
    line-height: 1.7;
    color: #222222;
  }
  h1,
  h2,
  h3 {
    font-family: 'Playfair Display', serif;
    color: #111111;
  }
  ```

- **Page Dimensions & Margins**: Use CSS `@page` selectors to alter page sizes, margins, headers, and footers (which affect PDF printing):

  ```css
  @page {
    size: A4; /* Options: A4, A5, letter, etc. */
    margin: 2.5cm 2.5cm 2.5cm 2.5cm; /* Custom margins */
    @bottom-center {
      content: counter(page); /* Page number alignment */
      font-size: 9pt;
      font-family: sans-serif;
    }
  }
  ```

- **Selective Page Layouts**: Customize cover and TOC pages separately to suppress page numbers:

  ```css
  /* Cover layout */
  @page cover-page-layout {
    margin: 0;
    @bottom-center {
      content: none;
    } /* Hide page numbers on cover */
  }
  .cover-page {
    page: cover-page-layout;
    padding: 3cm;
  }

  /* Table of Contents layout */
  @page toc-page-layout {
    @bottom-center {
      content: none;
    } /* Hide page numbers on TOC */
  }
  .toc-page {
    page: toc-page-layout;
  }
  ```

- **Paragraph Styling**: Define alignment, line spaces, and indentation:

  ```css
  p {
    text-align: justify; /* Justified text for clean margins */
    text-indent: 1cm; /* First line paragraph indent */
    margin-bottom: 1.2em;
    orphans: 3;
    widows: 3;
  }
  p:first-of-type {
    text-indent: 0; /* Remove indent from first paragraph */
  }
  ```

- **Custom Containers**: Style elements like blockquotes, code snippets, lists, and tables:

  ```css
  blockquote {
    font-style: italic;
    background-color: #f9f9f9;
    border-left: 5px solid #d2b48c; /* Custom left border color */
    padding: 10px 20px;
    margin: 1.5em 0;
  }
  ```

---

## Programmatic Usage (TypeScript SDK)

Bitig's core engine is decoupled from both the CLI and the MCP server, allowing you to embed it directly in Node.js / TypeScript applications, desktop studios, or custom agent pipelines.

### 1. Initialize & Compile a Book

```typescript
import { BookConfig, BookCompiler, BookManager, noopLogger } from '@erdemayaz/bitig';

// Initialize a minimal project on disk
BookManager.initProject('./my-book', {
  title: 'My Technical Book',
  author: 'Ada Lovelace',
  language: 'en'
});

// Load configuration (or instantiate `new BookConfig({ ... })` in memory)
const config = BookConfig.loadFromFile('./my-book/book.json');

// Pass `noopLogger` (or a custom `ILogger`) to control or silence console output
const compiler = new BookCompiler(config, noopLogger);
compiler.scanAndLoad();
await compiler.writeOutputs();
```

### 2. Custom `ILogger` Injection

Core classes (`BookCompiler`, `BookManager`, `CaptureManager`, `DiagnosticsManager`, `StyleManager`, `MemoryManager`, `DevServer`) accept an optional `ILogger` (`info`, `warn`, `error`) as their last constructor argument. By default they use `consoleLogger`.

```typescript
import { BookManager, BookConfig, ILogger } from '@erdemayaz/bitig';

const customLogger: ILogger = {
  info: (msg) => myAppLog('info', msg),
  warn: (msg) => myAppLog('warn', msg),
  error: (msg) => myAppLog('error', msg)
};

const config = BookConfig.loadFromFile('./my-book/book.json');
const manager = new BookManager(config, './my-book/book.json', customLogger);
manager.addSection(2, 'Architecture');
```

### 3. Linting, Context Packaging & Structured Diagnostics

```typescript
import {
  BookConfig,
  BookCompiler,
  BookLinter,
  ContextPackager,
  DiagnosticsManager,
  noopLogger
} from '@erdemayaz/bitig';

const config = BookConfig.loadFromFile('./my-book/book.json');
const compiler = new BookCompiler(config, noopLogger);

// Static checks
const issues = new BookLinter(compiler).runAllChecks();

// RAG context pack for chapter 1.1
const contextPack = new ContextPackager(compiler).packageContextFor(1, 1);

// Structured diagnostics without printing ASCII tables to stdout
const diagnostics = new DiagnosticsManager(compiler, noopLogger);
diagnostics.initGuidelines();
const { logPath, report, formattedTable } = diagnostics.reportDiagnosticsData(1, 1, {
  scores: { AccuracyAndVeracity: 95, ReadabilityAndMechanics: 90 },
  feedback: 'Clear and concise.'
});
```

### 4. Extending Layout Profiles & Book Components

```typescript
import {
  BookComponent,
  BookComponentFactory,
  BookCompiler,
  BookConfig,
  LayoutProfileRegistry,
  LayoutResolver,
  type BookComponentType
} from '@erdemayaz/bitig';

class CustomDedication extends BookComponent<{ text?: string }> {
  public readonly type: BookComponentType = 'dedication';
  public renderHTML(): string {
    return `<div class="dedication-page">${this.options.text ?? ''}</div>`;
  }
  public renderMarkdown(): string {
    return this.options.text ?? '';
  }
}

const registry = new LayoutProfileRegistry();
const factory = new BookComponentFactory();
factory.register('dedication', (opts) => new CustomDedication(opts));

const resolver = new LayoutResolver(registry, factory);
const config = new BookConfig({ title: 'My Book', layout: 'novel' });
const compiler = new BookCompiler(config, undefined, resolver);
compiler.scanAndLoad();
const { html } = compiler.compile();
```
