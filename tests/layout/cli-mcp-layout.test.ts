import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { BookManager, ConfigInvalidError, LayoutProfileRegistry } from '../../src';
import { BitigMcpServer } from '../../src/mcp/bitig-mcp-server';
import { parseArgs } from '../../src/cli/args';
import { handleLayouts } from '../../src/cli/commands/project';
import { ProjectTools } from '../../src/mcp/modules/project-tools';
import { WorkspaceResolver } from '../../src/mcp/workspace-resolver';

describe('CLI & MCP Layout Support (Phase 6A)', () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bitig-phase6a-'));
  });

  afterEach(() => {
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test('parseArgs parses --layout and -l flags', () => {
    expect(parseArgs(['init', '--layout', 'novel']).layout).toBe('novel');
    expect(parseArgs(['build', '-l', 'thesis']).layout).toBe('thesis');
  });

  test('BookManager.initProject writes layout and creates abstract.md for academic-article', () => {
    const { configPath, assetsDir } = BookManager.initProject(tempDir, {
      title: 'Paper',
      layout: 'academic-article'
    });

    const saved = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    expect(saved.layout).toBe('academic-article');
    expect(saved.theme).toBeUndefined();
    expect(fs.existsSync(path.join(assetsDir, 'abstract.md'))).toBe(true);
    expect(fs.existsSync(path.join(assetsDir, 'section-1', '1.1.md'))).toBe(true);
  });

  test('BookManager.initProject rejects unknown layout profiles', () => {
    expect(() => BookManager.initProject(tempDir, { layout: 'unknown-layout' })).toThrow(
      ConfigInvalidError
    );
  });

  test('handleLayouts prints built-in layout profile IDs', () => {
    const spy = jest.spyOn(console, 'log').mockImplementation(() => {});
    handleLayouts();
    const output = spy.mock.calls.map((c) => c.join(' ')).join('\n');
    spy.mockRestore();

    for (const profile of new LayoutProfileRegistry().list()) {
      expect(output).toContain(profile.id);
    }
  });

  test('ProjectTools registers bitig-layouts and initializes/builds with layout via MCP', async () => {
    const mcp = new BitigMcpServer([new ProjectTools(new WorkspaceResolver(tempDir))]);
    const server = mcp.getServer() as unknown as {
      _registeredTools: Record<
        string,
        {
          handler: (
            args: Record<string, unknown>
          ) => Promise<{ content: Array<{ text?: string }> }>;
        }
      >;
    };

    expect(server._registeredTools['bitig-layouts']).toBeDefined();

    const layoutsRes = await server._registeredTools['bitig-layouts'].handler({});
    const layoutsJson = JSON.parse(layoutsRes.content[0].text || '{}');
    expect(layoutsJson.profiles.map((p: { id: string }) => p.id)).toContain('academic-article');

    const initRes = await server._registeredTools['bitig-init'].handler({
      title: 'MCP Paper',
      layout: 'academic-article'
    });
    const initJson = JSON.parse(initRes.content[0].text || '{}');
    expect(initJson.initialized).toBe(true);
    expect(initJson.layout).toBe('academic-article');

    const buildRes = await server._registeredTools['bitig-build'].handler({
      layout: 'minimal',
      pdf: false
    });
    const buildJson = JSON.parse(buildRes.content[0].text || '{}');
    expect(buildJson.success).toBe(true);
    expect(fs.existsSync(path.join(tempDir, 'dist', 'book.html'))).toBe(true);
    const html = fs.readFileSync(path.join(tempDir, 'dist', 'book.html'), 'utf8');
    expect(html).not.toContain('class="cover-page"');
    expect(html).toContain('class="book-body"');
  });
});
