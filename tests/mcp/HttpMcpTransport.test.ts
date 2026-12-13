import * as fs from 'fs';
import * as http from 'http';
import * as os from 'os';
import * as path from 'path';
import { Readable } from 'stream';
import { McpTransportFactory } from '../../src/mcp/McpTransportFactory';
import { HttpMcpTransport } from '../../src/mcp/transports/HttpMcpTransport';
import { StdioMcpTransport } from '../../src/mcp/transports/StdioMcpTransport';

function createMockRequest(
  url: string,
  method: string,
  headers: Record<string, string> = {},
  body?: unknown
): http.IncomingMessage {
  const payload = body !== undefined ? JSON.stringify(body) : '';
  const stream = Readable.from(payload ? [Buffer.from(payload, 'utf8')] : []);
  const rawHeaders = Object.entries(headers).flat();
  return Object.assign(stream, {
    url,
    method,
    headers,
    rawHeaders
  }) as unknown as http.IncomingMessage;
}

function createMockResponse() {
  let statusCode = 200;
  let headers: Record<string, string> = {};
  let body = '';
  let headersSent = false;

  const res = {
    get headersSent() {
      return headersSent;
    },
    setHeader: jest.fn().mockReturnThis(),
    getHeader: jest.fn(),
    writeHead: jest.fn((code: number, hdrs?: Record<string, string>) => {
      statusCode = code;
      if (hdrs) headers = hdrs;
      headersSent = true;
      return res;
    }),
    write: jest.fn().mockReturnValue(true),
    end: jest.fn((chunk?: string | Buffer) => {
      if (chunk) body += chunk.toString();
    }),
    on: jest.fn().mockReturnThis(),
    once: jest.fn().mockReturnThis(),
    emit: jest.fn()
  } as unknown as http.ServerResponse;

  return {
    res,
    getStatus: () => statusCode,
    getHeaders: () => headers,
    getBody: () => body
  };
}

describe('McpTransportFactory & Transports', () => {
  let tempRoot: string;

  beforeEach(() => {
    tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'bitig-transport-test-'));
  });

  afterEach(() => {
    fs.rmSync(tempRoot, { recursive: true, force: true });
  });

  it('should instantiate StdioMcpTransport by default and HttpMcpTransport for http', () => {
    const stdio = McpTransportFactory.createTransport({ transport: 'stdio', rootDir: tempRoot });
    expect(stdio).toBeInstanceOf(StdioMcpTransport);

    const httpTr = McpTransportFactory.createTransport({
      transport: 'http',
      rootDir: tempRoot,
      port: 3005,
      host: '127.0.0.1'
    });
    expect(httpTr).toBeInstanceOf(HttpMcpTransport);

    expect(() =>
      McpTransportFactory.createTransport({ transport: 'ws' as any, rootDir: tempRoot })
    ).toThrow(/Unsupported MCP transport/);
  });

  it('should respond 200 on GET /health and 404 on unknown routes', async () => {
    const transport = new HttpMcpTransport(() => McpTransportFactory.createServer(tempRoot), {
      host: '127.0.0.1',
      port: 3001
    });

    const healthRes = createMockResponse();
    await transport.handleHttpRequest(
      { url: '/health', method: 'GET', headers: {} } as http.IncomingMessage,
      healthRes.res
    );
    expect(healthRes.getStatus()).toBe(200);
    expect(JSON.parse(healthRes.getBody())).toEqual({ status: 'ok', transport: 'http' });

    const notFoundRes = createMockResponse();
    await transport.handleHttpRequest(
      { url: '/other', method: 'GET', headers: {} } as http.IncomingMessage,
      notFoundRes.res
    );
    expect(notFoundRes.getStatus()).toBe(404);
  });

  it('should enforce Bearer token auth when authToken is configured', async () => {
    const transport = new HttpMcpTransport(() => McpTransportFactory.createServer(tempRoot), {
      host: '127.0.0.1',
      port: 3001,
      authToken: 'secret-token'
    });

    const unauthRes = createMockResponse();
    await transport.handleHttpRequest(
      { url: '/mcp', method: 'POST', headers: {} } as http.IncomingMessage,
      unauthRes.res
    );
    expect(unauthRes.getStatus()).toBe(401);

    const wrongTokenRes = createMockResponse();
    await transport.handleHttpRequest(
      {
        url: '/mcp',
        method: 'POST',
        headers: { authorization: 'Bearer wrong' }
      } as http.IncomingMessage,
      wrongTokenRes.res
    );
    expect(wrongTokenRes.getStatus()).toBe(401);

    // Valid token but GET without session ID -> 400
    const missingSessionRes = createMockResponse();
    await transport.handleHttpRequest(
      {
        url: '/mcp',
        method: 'GET',
        headers: { authorization: 'Bearer secret-token' }
      } as http.IncomingMessage,
      missingSessionRes.res
    );
    expect(missingSessionRes.getStatus()).toBe(400);

    // Valid token with unknown session ID -> 404
    const unknownSessionRes = createMockResponse();
    await transport.handleHttpRequest(
      createMockRequest('/mcp', 'POST', {
        authorization: 'Bearer secret-token',
        'mcp-session-id': 'nonexistent-id'
      }),
      unknownSessionRes.res
    );
    expect(unknownSessionRes.getStatus()).toBe(404);
    expect(transport.getActiveSessionCount()).toBe(0);
  });

  it('should redirect console.log to console.error on StdioMcpTransport start and restore on stop', async () => {
    const originalLog = console.log;
    const mcpServer = McpTransportFactory.createServer(tempRoot);
    const stdio = new StdioMcpTransport(mcpServer);

    const connectSpy = jest.spyOn(mcpServer.getServer(), 'connect').mockResolvedValue(undefined);
    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    try {
      await stdio.start();
      expect(console.log).toBe(console.error);
      await stdio.stop();
      expect(console.log).toBe(originalLog);
    } finally {
      connectSpy.mockRestore();
      errSpy.mockRestore();
    }
  });

  it('should initialize an MCP session on POST /mcp and clean it up on stop()', async () => {
    const transport = new HttpMcpTransport(() => McpTransportFactory.createServer(tempRoot), {
      host: '127.0.0.1',
      port: 3001
    });

    const initReq = createMockRequest(
      '/mcp',
      'POST',
      {
        host: '127.0.0.1:3001',
        'content-type': 'application/json',
        accept: 'application/json, text/event-stream'
      },
      {
        jsonrpc: '2.0',
        id: 1,
        method: 'initialize',
        params: {
          protocolVersion: '2025-03-26',
          capabilities: {},
          clientInfo: { name: 'jest-client', version: '1.0.0' }
        }
      }
    );

    const initRes = createMockResponse();
    await transport.handleHttpRequest(initReq, initRes.res);

    expect(initRes.getStatus()).toBe(200);
    expect(transport.getActiveSessionCount()).toBe(1);

    await transport.stop();
    expect(transport.getActiveSessionCount()).toBe(0);
  });
});
