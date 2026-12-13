import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { WorkspaceResolver } from '../../src/mcp/workspace-resolver';

describe('WorkspaceResolver', () => {
  let tempRoot: string;
  let resolver: WorkspaceResolver;

  beforeEach(() => {
    tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'bitig-ws-test-'));
    resolver = new WorkspaceResolver(tempRoot);
  });

  afterEach(() => {
    fs.rmSync(tempRoot, { recursive: true, force: true });
  });

  it('should resolve relative and absolute paths inside rootDir', () => {
    const rel = resolver.resolvePath('assets/section-1/1.1.md');
    expect(rel).toBe(path.join(tempRoot, 'assets/section-1/1.1.md'));

    const absTarget = path.join(tempRoot, 'dist/book.pdf');
    expect(resolver.resolvePath(absTarget)).toBe(absTarget);
  });

  it('should reject relative path traversal outside rootDir', () => {
    expect(() => resolver.resolvePath('../outside.json')).toThrow(/Access denied/);
    expect(() => resolver.resolvePath('assets/../../outside.json')).toThrow(/Access denied/);
  });

  it('should reject absolute paths outside rootDir', () => {
    const outsidePath = path.join(os.tmpdir(), 'completely-outside.json');
    expect(() => resolver.resolvePath(outsidePath)).toThrow(/Access denied/);
  });

  it('should default resolveConfigPath to <rootDir>/book.json', () => {
    expect(resolver.resolveConfigPath()).toBe(path.join(tempRoot, 'book.json'));
    expect(resolver.resolveConfigPath('custom/book.json')).toBe(
      path.join(tempRoot, 'custom/book.json')
    );
  });

  it('should throw a clear error when config file is missing', () => {
    expect(() => resolver.loadConfig()).toThrow(/Configuration file not found/);
  });

  it('should load BookConfig and resolve project dir when book.json exists', () => {
    const configPath = path.join(tempRoot, 'book.json');
    fs.writeFileSync(
      configPath,
      JSON.stringify({
        title: 'Test Book',
        assetsDir: './assets',
        distDir: './dist',
        outputFilename: 'book.md'
      }),
      'utf8'
    );

    const { config, resolvedConfigPath } = resolver.loadConfig();
    expect(resolvedConfigPath).toBe(configPath);
    expect(config.title).toBe('Test Book');
    expect(resolver.resolveProjectDir(config)).toBe(tempRoot);
  });
});
