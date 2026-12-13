import { ChildProcess, spawn } from 'child_process';
import * as fs from 'fs';
import * as net from 'net';
import * as os from 'os';
import * as path from 'path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

function getFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      if (addr && typeof addr === 'object') {
        const port = addr.port;
        srv.close((err) => (err ? reject(err) : resolve(port)));
      } else {
        srv.close(() => reject(new Error('Failed to acquire free port')));
      }
    });
  });
}

async function waitForHealth(healthUrl: string, timeoutMs: number = 5000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(healthUrl);
      if (res.ok) return;
    } catch {
      // Server not ready yet
    }
    await new Promise((r) => setTimeout(r, 50));
  }
  throw new Error(`Timed out waiting for MCP HTTP server at ${healthUrl}`);
}

describe('Bitig MCP End-to-End Integration Tests', () => {
  let tempDir: string;
  const cliPath = path.resolve(__dirname, '../../dist/cli.js');

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bitig-mcp-e2e-'));
  });

  afterEach(() => {
    if (fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it('should execute write/build tools, enforce root boundary, and read resources over stdio subprocess', async () => {
    const transport = new StdioClientTransport({
      command: 'node',
      args: [cliPath, 'mcp', '--root', tempDir],
      cwd: tempDir
    });
    const client = new Client({ name: 'mcp-stdio-e2e', version: '1.0.0' });

    try {
      await client.connect(transport);

      // 1. Initialize, add section & chapter, and build (no PDF)
      const initRes = await client.callTool({
        name: 'bitig-init',
        arguments: { title: 'Stdio E2E Book', language: 'en' }
      });
      expect(initRes.isError).toBeFalsy();

      await client.callTool({
        name: 'bitig-add-section',
        arguments: { sectionNum: 2, title: 'Second Section' }
      });
      await client.callTool({
        name: 'bitig-add-chapter',
        arguments: { sectionNum: 2, chapterNum: 1, title: 'Subprocess Chapter' }
      });

      const buildRes = await client.callTool({
        name: 'bitig-build',
        arguments: { pdf: false, epub: false }
      });
      expect(buildRes.isError).toBeFalsy();
      expect(fs.existsSync(path.join(tempDir, 'dist', 'book.html'))).toBe(true);

      // 2. Enforce --root workspace boundary (path traversal guard)
      const traversalRes = await client.callTool({
        name: 'bitig-stats',
        arguments: { configPath: '../outside.json' }
      });
      expect(traversalRes.isError).toBe(true);
      expect((traversalRes.content as any)[0].text).toContain('Access denied');

      // 3. Read bitig://config resource
      const configResource = await client.readResource({ uri: 'bitig://config' });
      expect((configResource.contents[0] as any).text).toContain('Stdio E2E Book');
    } finally {
      await client.close();
      await transport.close();
    }
  });

  it('should serve Streamable HTTP with Bearer auth, /health, and full MCP lifecycle over subprocess', async () => {
    const port = await getFreePort();
    const token = 'e2e-secret';
    const baseUrl = `http://127.0.0.1:${port}`;

    const child: ChildProcess = spawn(
      'node',
      [
        cliPath,
        'mcp',
        '--transport',
        'http',
        '--host',
        '127.0.0.1',
        '--port',
        String(port),
        '--root',
        tempDir,
        '--token',
        token
      ],
      { cwd: tempDir, stdio: 'pipe' }
    );

    const transport = new StreamableHTTPClientTransport(new URL(`${baseUrl}/mcp`), {
      requestInit: {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    });
    const client = new Client({ name: 'mcp-http-e2e', version: '1.0.0' });

    try {
      await waitForHealth(`${baseUrl}/health`);

      // 1. /health endpoint check
      const healthRes = await fetch(`${baseUrl}/health`);
      expect(healthRes.status).toBe(200);
      expect(await healthRes.json()).toEqual({ status: 'ok', transport: 'http' });

      // 2. Unauthorized POST /mcp without Bearer token -> 401
      const unauthRes = await fetch(`${baseUrl}/mcp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize' })
      });
      expect(unauthRes.status).toBe(401);

      // 3. Authorized Streamable HTTP MCP session
      await client.connect(transport);
      const toolsRes = await client.listTools();
      expect(toolsRes.tools.length).toBe(16);

      const initRes = await client.callTool({
        name: 'bitig-init',
        arguments: { title: 'HTTP E2E Book', language: 'en' }
      });
      expect(initRes.isError).toBeFalsy();

      const statsRes = await client.callTool({ name: 'bitig-stats', arguments: {} });
      const statsJson = JSON.parse((statsRes.content as any)[0].text);
      expect(statsJson.book.title).toBe('HTTP E2E Book');
    } finally {
      await client.close().catch(() => {});
      await transport.close().catch(() => {});
      if (!child.killed) {
        child.kill('SIGTERM');
        await new Promise<void>((resolve) => {
          child.once('exit', () => resolve());
          setTimeout(resolve, 1000);
        });
      }
    }
  });
});
