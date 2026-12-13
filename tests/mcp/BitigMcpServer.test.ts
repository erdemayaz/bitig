import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { BitigMcpServer } from '../../src/mcp/BitigMcpServer';
import { WorkspaceResolver } from '../../src/mcp/WorkspaceResolver';
import { ProjectTools } from '../../src/mcp/modules/ProjectTools';
import { StructureTools } from '../../src/mcp/modules/StructureTools';
import { InspectionTools } from '../../src/mcp/modules/InspectionTools';
import { AiWorkflowTools } from '../../src/mcp/modules/AiWorkflowTools';
import { BitigResources } from '../../src/mcp/modules/BitigResources';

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

  it('should register all 16 kebab-case tools, 4 resources, and 1 prompt', async () => {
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
    expect(statsJson.stats.totalChapters).toBeGreaterThanOrEqual(3);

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
});
