import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { CaptureManager } from '../../src/capture-manager';
import { BitigMcpServer } from '../../src/mcp/bitig-mcp-server';
import { WorkspaceResolver } from '../../src/mcp/workspace-resolver';
import { ProjectTools } from '../../src/mcp/modules/project-tools';
import { StructureTools } from '../../src/mcp/modules/structure-tools';
import { InspectionTools } from '../../src/mcp/modules/inspection-tools';
import { AiWorkflowTools } from '../../src/mcp/modules/ai-workflow-tools';
import { BitigResources } from '../../src/mcp/modules/bitig-resources';

describe('BitigMcpServer (Modules Integration)', () => {
  let tempRoot: string;
  let client: Client;
  let server: BitigMcpServer;

  beforeEach(async () => {
    tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'bitig-mcp-test-'));
    const workspace = new WorkspaceResolver(tempRoot);

    server = new BitigMcpServer([
      new ProjectTools(workspace),
      new StructureTools(workspace),
      new InspectionTools(workspace),
      new AiWorkflowTools(workspace),
      new BitigResources(workspace)
    ]);

    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    client = new Client({ name: 'test-client', version: '1.0.0' });

    await Promise.all([
      server.getServer().connect(serverTransport),
      client.connect(clientTransport)
    ]);
  });

  afterEach(async () => {
    await client.close();
    await server.getServer().close();
    fs.rmSync(tempRoot, { recursive: true, force: true });
  });

  it('should register all 17 kebab-case tools, 4 resources, and 1 prompt', async () => {
    const toolsRes = await client.listTools();
    const toolNames = toolsRes.tools.map((t) => t.name).sort();

    expect(toolNames).toEqual([
      'bitig-add-chapter',
      'bitig-add-section',
      'bitig-analyze-context',
      'bitig-analyze-init',
      'bitig-analyze-report',
      'bitig-build',
      'bitig-capture',
      'bitig-check',
      'bitig-context',
      'bitig-delete-chapter',
      'bitig-init',
      'bitig-layouts',
      'bitig-learn',
      'bitig-move-chapter',
      'bitig-search',
      'bitig-stats',
      'bitig-update-metadata'
    ]);

    const resourcesRes = await client.listResources();
    const uris = resourcesRes.resources.map((r) => r.uri).sort();
    expect(uris).toEqual([
      'bitig://config',
      'bitig://diagnostics-guide',
      'bitig://guide',
      'bitig://memory'
    ]);

    const promptsRes = await client.listPrompts();
    expect(promptsRes.prompts.map((p) => p.name)).toEqual(['autonomous-chapter-loop']);
  });

  it('should execute full project, structure, inspection, and AI workflow tools', async () => {
    // 1. Initialize project
    const initRes = await client.callTool({
      name: 'bitig-init',
      arguments: { title: 'MCP Test Book', author: 'Test Author', language: 'en' }
    });
    expect(initRes.isError).toBeFalsy();
    expect(fs.existsSync(path.join(tempRoot, 'book.json'))).toBe(true);

    // 2. Add section & chapter, update metadata
    await client.callTool({
      name: 'bitig-add-section',
      arguments: { sectionNum: 2, title: 'Advanced Topics' }
    });
    await client.callTool({
      name: 'bitig-add-chapter',
      arguments: { sectionNum: 2, chapterNum: 1, title: 'MCP Architecture' }
    });
    await client.callTool({
      name: 'bitig-update-metadata',
      arguments: { sectionNum: 2, chapterNum: 1, synopsis: 'Explains MCP.' }
    });

    // 3. Stats, check, search
    const statsRes = await client.callTool({ name: 'bitig-stats', arguments: {} });
    const statsJson = JSON.parse((statsRes.content as any)[0].text);
    expect(statsJson.book.title).toBe('MCP Test Book');
    expect(statsJson.stats.totalChapters).toBeGreaterThanOrEqual(2);

    const checkRes = await client.callTool({ name: 'bitig-check', arguments: {} });
    const checkJson = JSON.parse((checkRes.content as any)[0].text);
    expect(checkJson.errorCount).toBe(0);

    const searchRes = await client.callTool({
      name: 'bitig-search',
      arguments: { query: 'MCP Architecture' }
    });
    const searchJson = JSON.parse((searchRes.content as any)[0].text);
    expect(searchJson.matchCount).toBeGreaterThanOrEqual(1);

    // 4. AI workflow: learn -> context -> analyze-init -> analyze-context -> analyze-report
    await client.callTool({
      name: 'bitig-learn',
      arguments: { scope: 'global', style: 'Keep paragraphs concise' }
    });

    const ctxRes = await client.callTool({
      name: 'bitig-context',
      arguments: { sectionNum: 2, chapterNum: 1 }
    });
    expect((ctxRes.content as any)[0].text).toContain('Keep paragraphs concise');

    await client.callTool({ name: 'bitig-analyze-init', arguments: {} });
    const analyzeCtxRes = await client.callTool({
      name: 'bitig-analyze-context',
      arguments: { sectionNum: 2, chapterNum: 1 }
    });
    expect((analyzeCtxRes.content as any)[0].text).toContain('QUALITY GUIDELINES');

    const reportRes = await client.callTool({
      name: 'bitig-analyze-report',
      arguments: {
        sectionNum: 2,
        chapterNum: 1,
        scores: { readability: 90, completeness: 85 },
        feedback: 'Solid draft.'
      }
    });
    const reportJson = JSON.parse((reportRes.content as any)[0].text);
    expect(reportJson.report.chapter).toBe('2.1');
    expect(fs.existsSync(reportJson.logPath)).toBe(true);

    // 5. Build (no PDF to avoid Chromium in unit tests)
    const buildRes = await client.callTool({
      name: 'bitig-build',
      arguments: { pdf: false, epub: false }
    });
    const buildJson = JSON.parse((buildRes.content as any)[0].text);
    expect(buildJson.success).toBe(true);
    expect(fs.existsSync(path.join(tempRoot, 'dist', 'book.html'))).toBe(true);
  });

  it('should return isError: true for invalid tool operations without crashing', async () => {
    const errRes = await client.callTool({
      name: 'bitig-stats',
      arguments: { configPath: '../outside.json' }
    });
    expect(errRes.isError).toBe(true);
    expect((errRes.content as any)[0].text).toContain('Access denied');
  });

  it('should handle move-chapter, delete-chapter, and validation errors in structure/init/learn tools', async () => {
    await client.callTool({
      name: 'bitig-init',
      arguments: { title: 'Structure Book', language: 'en' }
    });

    // Duplicate init should return isError: true
    const dupInit = await client.callTool({
      name: 'bitig-init',
      arguments: { title: 'Duplicate' }
    });
    expect(dupInit.isError).toBe(true);
    expect((dupInit.content as any)[0].text).toContain('already exists');

    // update-metadata without title or synopsis should return isError: true
    const badMeta = await client.callTool({
      name: 'bitig-update-metadata',
      arguments: { sectionNum: 1, chapterNum: 1 }
    });
    expect(badMeta.isError).toBe(true);

    // Move 1.1 -> 1.2 and verify filesystem
    const moveRes = await client.callTool({
      name: 'bitig-move-chapter',
      arguments: { fromSection: 1, fromChapter: 1, toSection: 1, toChapter: 2 }
    });
    expect(moveRes.isError).toBeFalsy();
    expect(fs.existsSync(path.join(tempRoot, 'assets/section-1/1.2.md'))).toBe(true);
    expect(fs.existsSync(path.join(tempRoot, 'assets/section-1/1.1.md'))).toBe(false);

    // Delete 1.2 and verify filesystem
    const delRes = await client.callTool({
      name: 'bitig-delete-chapter',
      arguments: { sectionNum: 1, chapterNum: 2 }
    });
    expect(delRes.isError).toBeFalsy();
    expect(fs.existsSync(path.join(tempRoot, 'assets/section-1/1.2.md'))).toBe(false);

    // Learn without action should return isError: true
    const badLearn = await client.callTool({
      name: 'bitig-learn',
      arguments: { scope: 'global' }
    });
    expect(badLearn.isError).toBe(true);

    // Learn then clear
    await client.callTool({
      name: 'bitig-learn',
      arguments: { scope: 'global', feedback: 'Temp feedback' }
    });
    const clearLearn = await client.callTool({
      name: 'bitig-learn',
      arguments: { scope: 'global', clear: true }
    });
    expect(clearLearn.isError).toBeFalsy();
    expect(JSON.parse((clearLearn.content as any)[0].text).cleared).toBe(true);
  });

  it('should capture screenshots and return base64 PNG image content', async () => {
    await client.callTool({
      name: 'bitig-init',
      arguments: { title: 'Capture Book' }
    });

    const captureSpy = jest
      .spyOn(CaptureManager.prototype, 'capture')
      .mockImplementation(async (opts) => {
        const dir = opts.outputDir || path.join(tempRoot, 'dist/screenshots');
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, 'page-1.png'), Buffer.from('fake-png-bytes'));
      });

    const epubSpy = jest
      .spyOn(CaptureManager.prototype, 'captureEpubChapter')
      .mockImplementation(async (_coords, outputDir) => {
        fs.mkdirSync(outputDir, { recursive: true });
        fs.writeFileSync(path.join(outputDir, 'epub-1.1.png'), Buffer.from('fake-epub-png'));
      });

    try {
      const capRes = await client.callTool({
        name: 'bitig-capture',
        arguments: { page: 1 }
      });
      expect(capRes.isError).toBeFalsy();
      const contents = capRes.content as any[];
      expect(contents.some((c) => c.type === 'image' && c.mimeType === 'image/png')).toBe(true);

      const epubCapRes = await client.callTool({
        name: 'bitig-capture',
        arguments: { epubChapter: '1.1', outputDir: 'custom-shots' }
      });
      expect(epubCapRes.isError).toBeFalsy();
      const epubContents = epubCapRes.content as any[];
      expect(epubContents.some((c) => c.type === 'image' && c.mimeType === 'image/png')).toBe(true);
    } finally {
      captureSpy.mockRestore();
      epubSpy.mockRestore();
    }
  });

  it('should read all resources and render autonomous-chapter-loop prompt', async () => {
    // Before init: config & memory return fallback JSON
    const missingCfg = await client.readResource({ uri: 'bitig://config' });
    expect((missingCfg.contents[0] as any).text).toContain('not found');

    const defaultMem = await client.readResource({ uri: 'bitig://memory' });
    expect((defaultMem.contents[0] as any).text).toContain('feedback');

    // After init & learn
    await client.callTool({ name: 'bitig-init', arguments: { title: 'Resource Book' } });
    await client.callTool({
      name: 'bitig-learn',
      arguments: { scope: 'global', routine: 'Verify citations' }
    });

    const cfgRes = await client.readResource({ uri: 'bitig://config' });
    expect((cfgRes.contents[0] as any).text).toContain('Resource Book');

    const memRes = await client.readResource({ uri: 'bitig://memory' });
    expect((memRes.contents[0] as any).text).toContain('Verify citations');

    const guideRes = await client.readResource({ uri: 'bitig://guide' });
    expect((guideRes.contents[0] as any).text).toContain('Bitig');

    const diagGuideRes = await client.readResource({ uri: 'bitig://diagnostics-guide' });
    expect((diagGuideRes.contents[0] as any).text.length).toBeGreaterThan(20);

    const promptRes = await client.getPrompt({
      name: 'autonomous-chapter-loop',
      arguments: { sectionNum: '1', chapterNum: '2' }
    });
    expect((promptRes.messages[0].content as any).text).toContain('1.2');
    expect((promptRes.messages[0].content as any).text).toContain('bitig-context');
  });

  it('should read workspace-scoped config and memory resource templates', async () => {
    const templatesRes = await client.listResourceTemplates();
    const templateUris = templatesRes.resourceTemplates.map((t) => t.uriTemplate).sort();
    expect(templateUris).toEqual([
      'bitig://workspaces/{workspace}/config',
      'bitig://workspaces/{workspace}/memory'
    ]);

    await client.callTool({
      name: 'bitig-init',
      arguments: { targetDir: 'ws-alpha', title: 'Alpha Book' }
    });
    await client.callTool({
      name: 'bitig-learn',
      arguments: {
        configPath: 'ws-alpha/book.json',
        scope: 'global',
        style: 'Keep chapters concise'
      }
    });

    const wsConfig = await client.readResource({ uri: 'bitig://workspaces/ws-alpha/config' });
    expect((wsConfig.contents[0] as any).text).toContain('Alpha Book');

    const wsMemory = await client.readResource({ uri: 'bitig://workspaces/ws-alpha/memory' });
    expect((wsMemory.contents[0] as any).text).toContain('Keep chapters concise');

    const missingWsConfig = await client.readResource({
      uri: 'bitig://workspaces/missing-ws/config'
    });
    expect((missingWsConfig.contents[0] as any).text).toContain('book.json not found');
  });

  it('should isolate multiple workspaces via configPath and block resource template traversal', async () => {
    await client.callTool({
      name: 'bitig-init',
      arguments: { targetDir: 'ws-one', title: 'Book One' }
    });
    await client.callTool({
      name: 'bitig-init',
      arguments: { targetDir: 'ws-two', title: 'Book Two' }
    });
    await client.callTool({
      name: 'bitig-add-chapter',
      arguments: {
        configPath: 'ws-two/book.json',
        sectionNum: 1,
        chapterNum: 2,
        title: 'Only In Two'
      }
    });

    const statsOne = await client.callTool({
      name: 'bitig-stats',
      arguments: { configPath: 'ws-one/book.json' }
    });
    const statsTwo = await client.callTool({
      name: 'bitig-stats',
      arguments: { configPath: 'ws-two/book.json' }
    });

    expect(JSON.parse((statsOne.content as any)[0].text).stats.totalChapters).toBe(1);
    expect(JSON.parse((statsTwo.content as any)[0].text).stats.totalChapters).toBe(2);

    await expect(
      client.readResource({ uri: 'bitig://workspaces/..%2F..%2Fetc/config' })
    ).rejects.toThrow();
  });
});
