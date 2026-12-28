import * as fs from 'fs';
import * as path from 'path';
import { CliArgs } from './types';

type StringOptionKey = Exclude<
  keyof CliArgs,
  | 'command'
  | 'help'
  | 'pdf'
  | 'epub'
  | 'clear'
  | 'version'
  | 'stateless'
  | 'positionals'
  | 'port'
  | 'page'
>;

const STRING_OPTIONS: Record<string, { key: StringOptionKey; error?: string }> = {
  '-c': { key: 'config' },
  '--config': { key: 'config' },
  '-t': { key: 'theme' },
  '--theme': { key: 'theme' },
  '-l': { key: 'layout' },
  '--layout': { key: 'layout' },
  '-o': { key: 'output' },
  '--output': { key: 'output' },
  '-d': { key: 'dist' },
  '--dist': { key: 'dist' },
  '--page-size': { key: 'pageSize' },
  '--title': { key: 'title' },
  '--target': { key: 'target' },
  '--synopsis': { key: 'synopsis' },
  '--epub-chapter': {
    key: 'epubChapter',
    error: 'Error: Option --epub-chapter requires a value (e.g. 1.1).'
  },
  '--range': { key: 'range' },
  '--coords': { key: 'coords' },
  '--selector': { key: 'selector' },
  '--output-dir': { key: 'outputDir' },
  '--feedback': { key: 'feedback' },
  '--style': { key: 'style' },
  '--routine': { key: 'routine' },
  '--memory': { key: 'memory' },
  '--file': { key: 'file' },
  '--transport': { key: 'transport' },
  '--host': { key: 'host' },
  '--root': { key: 'root' },
  '--token': { key: 'token' }
};

const INT_OPTIONS: Record<string, { key: 'port' | 'page'; label: string }> = {
  '-p': { key: 'port', label: '--port' },
  '--port': { key: 'port', label: '--port' },
  '--page': { key: 'page', label: '--page' }
};

/**
 * Command-line arguments parser.
 */
export function parseArgs(args: string[]): CliArgs {
  const result: CliArgs = { positionals: [] };
  if (args.length === 0) return result;

  let startIndex = 0;
  if (!args[0].startsWith('-')) {
    result.command = args[0];
    startIndex = 1;
  }

  for (let i = startIndex; i < args.length; i++) {
    const arg = args[i];

    if (arg === '-h' || arg === '--help') {
      result.help = true;
    } else if (arg === '-g' || arg === '--guide') {
      result.command = 'guide';
    } else if (arg === '-dg' || arg === '--diagnostics-guide' || arg === '--agnostics-guide') {
      result.command = 'diagnostics-guide';
    } else if (arg === '-v' || arg === '--version') {
      result.version = true;
    } else if (arg === '--no-pdf') {
      result.pdf = false;
    } else if (arg === '--pdf') {
      result.pdf = true;
    } else if (arg === '--epub') {
      result.epub = true;
    } else if (arg === '--no-epub') {
      result.epub = false;
    } else if (arg === '--clear') {
      result.clear = true;
    } else if (arg === '--stateless') {
      result.stateless = true;
    } else if (STRING_OPTIONS[arg]) {
      const spec = STRING_OPTIONS[arg];
      if (i + 1 >= args.length) {
        console.error(spec.error || `Error: Option ${arg} requires a value.`);
        process.exit(1);
      }
      result[spec.key] = args[++i];
    } else if (INT_OPTIONS[arg]) {
      const spec = INT_OPTIONS[arg];
      if (i + 1 >= args.length) {
        console.error(`Error: Option ${spec.label} requires a value.`);
        process.exit(1);
      }
      const numVal = parseInt(args[++i], 10);
      if (isNaN(numVal)) {
        console.error(`Error: Option ${spec.label} requires a valid number.`);
        process.exit(1);
      }
      result[spec.key] = numVal;
    } else if (!arg.startsWith('-')) {
      result.positionals.push(arg);
    }
  }

  return result;
}

/**
 * Displays the help menu.
 */
export function showHelp(): void {
  console.log(`
Bitig - OOP Book Compiler CLI

Usage:
  bitig <command> [options]

Commands:
  init                           Initializes a template book project in the current directory.
  build                          Compiles the book according to the configuration.
  layouts                        Lists available built-in layout profiles and their components.
  dev / serve                    Starts a local preview server with hot-reloading on port 3000.
  update:metadata <sec>.<chap>   Programmatically updates chapter synopsis and/or H1 title.
  capture / screenshot           Generates PNG screenshots of PDF pages or HTML regions.
  add:section <secNum>           Creates a new section folder and updates book.json.
  add:chapter <secNum>.<chapNum> Creates a template markdown file for the chapter.
  move:chapter <from> <to>       Moves and renames a chapter (e.g., bitig move:chapter 1.1 1.2).
  delete:chapter <sec>.<chap>    Deletes a chapter markdown file.
  stats                          Prints progress analytics, word counts, and structure breakdown.
  check                          Runs static diagnostics for broken links, syntax, and citation usage.
  analyze:init                   Initializes a quality guidelines schema (quality-guidelines.json).
  analyze:context <sec>.<chap>   Generates the diagnostic context block (manuscript + guidelines) for AI.
  analyze:report <sec>.<chap>    Formats and records the AI agent's JSON evaluation as a diagnostic report.
  context <sec>.<chap>           Generates a focused RAG/prompt package containing outlines and synopsis.
  learn <scope> [options]        Updates the persistent AI agent memory and feedback log.
  search <query>                 Searches the entire book for keywords or phrases.
  mcp                            Starts the Bitig MCP server (stdio by default, or Streamable HTTP).
  guide                          Displays the comprehensive English guide on book writing workflow.
  diagnostics-guide              Displays the detailed AI quality scoring workflow guide.
  help                           Displays this help menu.

Global Options:
  -c, --config <path>            Path to the book configuration JSON file (default: ./book.json)
  -g, --guide                    Displays the comprehensive English guide on book writing workflow.
  -dg, --diagnostics-guide       Displays the detailed AI quality scoring workflow guide.
  -v, --version                  Displays the version number.

Build Options:
  -t, --theme <theme>            Override the visual theme (serif, sans-serif, academic).
  -l, --layout <profile>         Set or override the layout profile (standard-book, novel, academic-article, thesis, minimal).
  -o, --output <name>            Override the compiled markdown output filename.
  -d, --dist <dir>               Override the output distribution directory.
  --pdf                          Enable PDF compilation (default).
  --no-pdf                       Disable PDF compilation.
  --epub                         Enable EPUB 3 compilation (opt-in, disabled by default).
  --no-epub                      Disable EPUB compilation (overrides book.json).

Dev Options:
  -p, --port <number>            Port for the local development preview server (default: 3000).

Capture Options:
  --page <number>                Page number of the PDF to capture (default: 1 if no HTML options are set).
  --range <start>-<end>          Range of pages to capture (e.g. 1-3).
  --coords <coords>              Section/Chapter coordinates to capture from HTML (e.g. 1.1).
  --selector <selector>          CSS selector of the element to capture from HTML (e.g. ".cover-page").
  --epub-chapter <coords>        Render and screenshot a specific EPUB chapter (e.g. 1.1).
  --output-dir <dir>             Directory where screenshots will be saved (default: dist/screenshots).

Add Options:
  --title "<title>"              Set a custom title for the section or chapter.

Metadata Options:
  --synopsis "<text>"            Set synopsis/summary text for the chapter.
  --title "<title>"              Set a new H1 title for the chapter.

Context Options:
  --target <sec>.<chap>          Alternative way to specify target chapter for context command.
  --memory <layers>              Comma-separated list of memory layers to include (global,section,chapter or none).

Memory / Learning Options:
  --feedback "<text>"            Add user feedback to specified scope.
  --style "<text>"               Add styling instruction to specified scope.
  --routine "<text>"             Add workflow routine/rule to specified scope.
  --clear                        Clear memory for specified scope.

Diagnostics / Quality Scoring Options:
  --file <path>                  Path to a custom guidelines template (analyze:init) or AI evaluation JSON (analyze:report).

MCP Server Options:
  --transport <stdio|http>       Transport mode (default: stdio).
  -p, --port <number>            HTTP server port when using --transport http (default: 3001).
  --host <address>               HTTP bind address when using --transport http (default: 127.0.0.1).
  --root <dir>                   Allowed workspace root directory (default: current directory).
  --token <token>                Bearer auth token for HTTP mode (or BITIG_MCP_TOKEN env).
  --stateless                    Run HTTP MCP transport in stateless mode (no session state).

Configuration Details:
  For a comprehensive reference on book.json structural and styling parameters (themes, custom fonts, page sizes, margins, colors, etc.), run:
    bitig guide
`);
}

/**
 * Displays the current version number.
 */
export function showVersion(): void {
  try {
    const pkgPath = path.join(__dirname, '..', '..', 'package.json');
    if (fs.existsSync(pkgPath)) {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      console.log(`bitig v${pkg.version}`);
    } else {
      console.log('bitig v2.0.0');
    }
  } catch (_e) {
    console.log('bitig v1.0.3');
  }
}
