import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import {
  BitigError,
  BookCompiler,
  BookConfig,
  BookManager,
  DiagnosticsManager,
  MemoryManager,
  StyleManager,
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
    expect.assertions(4);
    try {
      BookConfig.loadFromFile(path.join(tempDir, 'missing.json'));
    } catch (err) {
      expect(err).toBeInstanceOf(BitigError);
      expect((err as BitigError).code).toBe('CONFIG_NOT_FOUND');
    }

    const cfg = new BookConfig({ title: 'Valid' });
    cfg.title = '';
    try {
      cfg.validate();
    } catch (err) {
      expect(err).toBeInstanceOf(BitigError);
      expect((err as BitigError).code).toBe('CONFIG_INVALID');
    }
  });

  it('should throw CONFIG_ALREADY_EXISTS from BookManager.initProject', () => {
    expect.assertions(2);
    BookManager.initProject(tempDir);
    try {
      BookManager.initProject(tempDir);
    } catch (err) {
      expect(err).toBeInstanceOf(BitigError);
      expect((err as BitigError).code).toBe('CONFIG_ALREADY_EXISTS');
    }
  });

  it('should throw ASSETS_NOT_FOUND, THEME_NOT_FOUND, GUIDELINES_NOT_FOUND, and INVALID_MEMORY_SCOPE', () => {
    expect.assertions(4);
    const config = new BookConfig({
      title: 'Test',
      assetsDir: path.join(tempDir, 'nonexistent-assets'),
      distDir: path.join(tempDir, 'dist')
    });
    const compiler = new BookCompiler(config, noopLogger);

    try {
      compiler.scanAndLoad();
    } catch (err) {
      expect((err as BitigError).code).toBe('ASSETS_NOT_FOUND');
    }

    try {
      new StyleManager(noopLogger).useCustomTheme(path.join(tempDir, 'missing.css'));
    } catch (err) {
      expect((err as BitigError).code).toBe('THEME_NOT_FOUND');
    }

    try {
      new DiagnosticsManager(compiler, noopLogger).packageContext(1, 1);
    } catch (err) {
      expect((err as BitigError).code).toBe('GUIDELINES_NOT_FOUND');
    }

    try {
      new MemoryManager(path.join(tempDir, 'memory.json'), noopLogger).learn('bad:scope:extra', {
        feedback: 'x'
      });
    } catch (err) {
      expect((err as BitigError).code).toBe('INVALID_MEMORY_SCOPE');
    }
  });

  it('should throw ACCESS_DENIED from WorkspaceResolver on path traversal', () => {
    expect.assertions(2);
    const resolver = new WorkspaceResolver(tempDir);
    try {
      resolver.resolvePath('../outside.json');
    } catch (err) {
      expect(err).toBeInstanceOf(BitigError);
      expect((err as BitigError).code).toBe('ACCESS_DENIED');
    }
  });
});
