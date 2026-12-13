import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import {
  AccessDeniedError,
  AssetsNotFoundError,
  BitigError,
  BookCompiler,
  BookConfig,
  BookManager,
  CaptureFailedError,
  ChapterAlreadyExistsError,
  ChapterNotFoundError,
  ConfigAlreadyExistsError,
  ConfigInvalidError,
  ConfigNotFoundError,
  DiagnosticsManager,
  GuidelinesAlreadyExistError,
  GuidelinesNotFoundError,
  InvalidCoordinatesError,
  InvalidDiagnosticsError,
  InvalidGuidelinesError,
  InvalidInputError,
  InvalidMemoryScopeError,
  MemoryManager,
  NotInitializedError,
  PdfCompileFailedError,
  SectionNotFoundError,
  SelectorNotFoundError,
  StyleManager,
  ThemeNotFoundError,
  UnsupportedTransportError,
  noopLogger
} from '../src';
import { WorkspaceResolver } from '../src/mcp/workspace-resolver';

describe('BitigError & Structured SDK Error Codes', () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bitig-err-test-'));
  });

  afterEach(() => {
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it('should preserve Error prototype, name, code, and details', () => {
    const err = new BitigError('CONFIG_NOT_FOUND', 'Missing config', { path: 'book.json' });
    expect(err).toBeInstanceOf(Error);
    expect(err).toBeInstanceOf(BitigError);
    expect(err.name).toBe('BitigError');
    expect(err.code).toBe('CONFIG_NOT_FOUND');
    expect(err.message).toBe('Missing config');
    expect(err.details).toEqual({ path: 'book.json' });
  });

  it('should throw CONFIG_NOT_FOUND and CONFIG_INVALID from BookConfig', () => {
    expect.assertions(6);
    try {
      BookConfig.loadFromFile(path.join(tempDir, 'missing.json'));
    } catch (err) {
      expect(err).toBeInstanceOf(BitigError);
      expect(err).toBeInstanceOf(ConfigNotFoundError);
      expect((err as BitigError).code).toBe('CONFIG_NOT_FOUND');
    }

    const cfg = new BookConfig({ title: 'Valid' });
    cfg.title = '';
    try {
      cfg.validate();
    } catch (err) {
      expect(err).toBeInstanceOf(BitigError);
      expect(err).toBeInstanceOf(ConfigInvalidError);
      expect((err as BitigError).code).toBe('CONFIG_INVALID');
    }
  });

  it('should throw CONFIG_ALREADY_EXISTS from BookManager.initProject', () => {
    expect.assertions(3);
    BookManager.initProject(tempDir);
    try {
      BookManager.initProject(tempDir);
    } catch (err) {
      expect(err).toBeInstanceOf(BitigError);
      expect(err).toBeInstanceOf(ConfigAlreadyExistsError);
      expect((err as BitigError).code).toBe('CONFIG_ALREADY_EXISTS');
    }
  });

  it('should throw ASSETS_NOT_FOUND, THEME_NOT_FOUND, GUIDELINES_NOT_FOUND, and INVALID_MEMORY_SCOPE', () => {
    expect.assertions(8);
    const config = new BookConfig({
      title: 'Test',
      assetsDir: path.join(tempDir, 'nonexistent-assets'),
      distDir: path.join(tempDir, 'dist')
    });
    const compiler = new BookCompiler(config, noopLogger);

    try {
      compiler.scanAndLoad();
    } catch (err) {
      expect(err).toBeInstanceOf(AssetsNotFoundError);
      expect((err as BitigError).code).toBe('ASSETS_NOT_FOUND');
    }

    try {
      new StyleManager(noopLogger).useCustomTheme(path.join(tempDir, 'missing.css'));
    } catch (err) {
      expect(err).toBeInstanceOf(ThemeNotFoundError);
      expect((err as BitigError).code).toBe('THEME_NOT_FOUND');
    }

    try {
      new DiagnosticsManager(compiler, noopLogger).packageContext(1, 1);
    } catch (err) {
      expect(err).toBeInstanceOf(GuidelinesNotFoundError);
      expect((err as BitigError).code).toBe('GUIDELINES_NOT_FOUND');
    }

    try {
      new MemoryManager(path.join(tempDir, 'memory.json'), noopLogger).learn('bad:scope:extra', {
        feedback: 'x'
      });
    } catch (err) {
      expect(err).toBeInstanceOf(InvalidMemoryScopeError);
      expect((err as BitigError).code).toBe('INVALID_MEMORY_SCOPE');
    }
  });

  it('should throw ACCESS_DENIED from WorkspaceResolver on path traversal', () => {
    expect.assertions(3);
    const resolver = new WorkspaceResolver(tempDir);
    try {
      resolver.resolvePath('../outside.json');
    } catch (err) {
      expect(err).toBeInstanceOf(BitigError);
      expect(err).toBeInstanceOf(AccessDeniedError);
      expect((err as BitigError).code).toBe('ACCESS_DENIED');
    }
  });

  it('should instantiate all BitigError subclasses with proper prototype, name, code, and details', () => {
    const cases: Array<{ err: BitigError; code: string; name: string }> = [
      {
        err: new ConfigNotFoundError('a.json'),
        code: 'CONFIG_NOT_FOUND',
        name: 'ConfigNotFoundError'
      },
      {
        err: new ConfigInvalidError('bad config'),
        code: 'CONFIG_INVALID',
        name: 'ConfigInvalidError'
      },
      {
        err: new ConfigAlreadyExistsError('book.json'),
        code: 'CONFIG_ALREADY_EXISTS',
        name: 'ConfigAlreadyExistsError'
      },
      { err: new AccessDeniedError('denied'), code: 'ACCESS_DENIED', name: 'AccessDeniedError' },
      {
        err: new AssetsNotFoundError('./assets'),
        code: 'ASSETS_NOT_FOUND',
        name: 'AssetsNotFoundError'
      },
      { err: new SectionNotFoundError(2), code: 'SECTION_NOT_FOUND', name: 'SectionNotFoundError' },
      {
        err: new ChapterNotFoundError('1.1.md'),
        code: 'CHAPTER_NOT_FOUND',
        name: 'ChapterNotFoundError'
      },
      {
        err: new ChapterNotFoundError({ sectionNum: 1, chapterNum: 2 }),
        code: 'CHAPTER_NOT_FOUND',
        name: 'ChapterNotFoundError'
      },
      {
        err: new ChapterAlreadyExistsError('1.1.md'),
        code: 'CHAPTER_ALREADY_EXISTS',
        name: 'ChapterAlreadyExistsError'
      },
      {
        err: new InvalidCoordinatesError('abc'),
        code: 'INVALID_COORDINATES',
        name: 'InvalidCoordinatesError'
      },
      {
        err: new ThemeNotFoundError('custom.css'),
        code: 'THEME_NOT_FOUND',
        name: 'ThemeNotFoundError'
      },
      {
        err: new NotInitializedError('not init'),
        code: 'NOT_INITIALIZED',
        name: 'NotInitializedError'
      },
      {
        err: new PdfCompileFailedError('timeout'),
        code: 'PDF_COMPILE_FAILED',
        name: 'PdfCompileFailedError'
      },
      { err: new CaptureFailedError('failed'), code: 'CAPTURE_FAILED', name: 'CaptureFailedError' },
      {
        err: new SelectorNotFoundError('.chapter'),
        code: 'SELECTOR_NOT_FOUND',
        name: 'SelectorNotFoundError'
      },
      {
        err: new InvalidDiagnosticsError('missing scores'),
        code: 'INVALID_DIAGNOSTICS',
        name: 'InvalidDiagnosticsError'
      },
      {
        err: new GuidelinesAlreadyExistError('quality.json'),
        code: 'GUIDELINES_ALREADY_EXIST',
        name: 'GuidelinesAlreadyExistError'
      },
      {
        err: new GuidelinesNotFoundError(),
        code: 'GUIDELINES_NOT_FOUND',
        name: 'GuidelinesNotFoundError'
      },
      {
        err: new InvalidGuidelinesError('invalid'),
        code: 'INVALID_GUIDELINES',
        name: 'InvalidGuidelinesError'
      },
      {
        err: new InvalidMemoryScopeError('bad'),
        code: 'INVALID_MEMORY_SCOPE',
        name: 'InvalidMemoryScopeError'
      },
      { err: new InvalidInputError('bad input'), code: 'INVALID_INPUT', name: 'InvalidInputError' },
      {
        err: new UnsupportedTransportError('ws'),
        code: 'UNSUPPORTED_TRANSPORT',
        name: 'UnsupportedTransportError'
      }
    ];

    for (const { err, code, name } of cases) {
      expect(err).toBeInstanceOf(Error);
      expect(err).toBeInstanceOf(BitigError);
      expect(err.name).toBe(name);
      expect(err.code).toBe(code);
      expect(err.message.length).toBeGreaterThan(0);
    }
  });
});
