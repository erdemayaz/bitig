import { EventEmitter } from 'events';
import * as fs from 'fs';
import * as http from 'http';
import * as os from 'os';
import * as path from 'path';
import { Readable } from 'stream';
import { McpTransportFactory } from '../../src/mcp/mcp-transport-factory';
import { HttpMcpTransport } from '../../src/mcp/transports/http-mcp-transport';
import { StdioMcpTransport } from '../../src/mcp/transports/stdio-mcp-transport';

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
    setHeader: jest.fn((name: string, value: string | string[]) => {
      headers[name.toLowerCase()] = Array.isArray(value) ? value[0] : value;
      return res;
    }),
    getHeader: jest.fn((name: string) => headers[name.toLowerCase()]),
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
    off: jest.fn().mockReturnThis(),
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
      // Second start() should keep originalConsoleLog intact
      await stdio.start();
      expect(console.log).toBe(console.error);
      await stdio.stop();
      // Second stop() should be a safe no-op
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

    const sessionId = initRes.getHeaders()['mcp-session-id'];
    expect(sessionId).toBeDefined();

    // Reuse existing session with mcp-session-id header
    const listReq = createMockRequest(
      '/mcp',
      'POST',
      {
        host: '127.0.0.1:3001',
        'content-type': 'application/json',
        accept: 'application/json, text/event-stream',
        'mcp-session-id': sessionId
      },
      {
        jsonrpc: '2.0',
        id: 2,
        method: 'tools/list'
      }
    );
    const listRes = createMockResponse();
    await transport.handleHttpRequest(listReq, listRes.res);
    expect(listRes.getStatus()).toBe(200);

    await transport.stop();
    expect(transport.getActiveSessionCount()).toBe(0);
  });

  it('should return 500 when serverFactory or transport throws unexpectedly', async () => {
    const transport = new HttpMcpTransport(
      () => {
        throw new Error('factory failure');
      },
      { host: '127.0.0.1', port: 3001 }
    );

    const req = createMockRequest('/mcp', 'POST', { host: '127.0.0.1:3001' });
    const res = createMockResponse();
    await transport.handleHttpRequest(req, res.res);

    expect(res.getStatus()).toBe(500);
    expect(JSON.parse(res.getBody())).toEqual({ error: 'factory failure' });
  });

  it('should start and stop HTTP server cleanly and handle duplicate start or listen errors', async () => {
    let capturedListener: ((req: http.IncomingMessage, res: http.ServerResponse) => void) | null =
      null;
    const fakeServer = Object.assign(new EventEmitter(), {
      listen: jest.fn((_port: number, _host: string, cb: () => void) => {
        cb();
      }),
      close: jest.fn((cb: (err?: Error) => void) => {
        cb();
      })
    });

    const createServerSpy = jest.spyOn(require('http'), 'createServer').mockImplementation(((
      listener: any
    ) => {
      capturedListener = listener;
      return fakeServer;
    }) as any);
    const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

    try {
      const transport = new HttpMcpTransport(() => McpTransportFactory.createServer(tempRoot), {
        host: '127.0.0.1',
        port: 3001
      });

      await transport.start();
      // Second start() should be a no-op
      await transport.start();
      expect(createServerSpy).toHaveBeenCalledTimes(1);
      expect(fakeServer.listen).toHaveBeenCalledWith(3001, '127.0.0.1', expect.any(Function));

      // Exercise the request listener wired to http.createServer
      const healthRes = createMockResponse();
      capturedListener!(createMockRequest('/health', 'GET'), healthRes.res);
      await new Promise((r) => setTimeout(r, 10));
      expect(healthRes.getStatus()).toBe(200);

      await transport.stop();
      expect(fakeServer.close).toHaveBeenCalledTimes(1);

      // Verify listen error propagation
      fakeServer.listen.mockImplementationOnce((() => {
        process.nextTick(() => fakeServer.emit('error', new Error('EADDRINUSE')));
      }) as any);
      await expect(transport.start()).rejects.toThrow('EADDRINUSE');

      // Verify close error propagation
      fakeServer.close.mockImplementationOnce(((cb: (err?: Error) => void) => {
        cb(new Error('close failure'));
      }) as any);
      await expect(transport.stop()).rejects.toThrow('close failure');
    } finally {
      createServerSpy.mockRestore();
      logSpy.mockRestore();
    }
  });

  it('should cover edge-case branches: missing url, array session header, non-Error throws, and headersSent', async () => {
    const transport = new HttpMcpTransport(
      () => {
        throw 'string-error';
      },
      { host: '127.0.0.1', port: 3001 }
    );

    // Missing req.url defaults to '/' -> 404
    const noUrlRes = createMockResponse();
    await transport.handleHttpRequest(
      { method: 'GET', headers: {} } as http.IncomingMessage,
      noUrlRes.res
    );
    expect(noUrlRes.getStatus()).toBe(404);

    // Array mcp-session-id header -> 404 unknown session
    const arrayHeaderRes = createMockResponse();
    await transport.handleHttpRequest(
      {
        url: '/mcp',
        method: 'POST',
        headers: { 'mcp-session-id': ['missing-arr-id'] }
      } as unknown as http.IncomingMessage,
      arrayHeaderRes.res
    );
    expect(arrayHeaderRes.getStatus()).toBe(404);

    // Non-Error throw -> 500 with String(error)
    const nonErrRes = createMockResponse();
    await transport.handleHttpRequest(
      createMockRequest('/mcp', 'POST', { host: '127.0.0.1:3001' }),
      nonErrRes.res
    );
    expect(nonErrRes.getStatus()).toBe(500);
    expect(JSON.parse(nonErrRes.getBody())).toEqual({ error: 'string-error' });

    // Error when headersSent is already true -> should not call writeHead(500)
    const sentRes = createMockResponse();
    sentRes.res.writeHead(200);
    await transport.handleHttpRequest(
      createMockRequest('/mcp', 'POST', { host: '127.0.0.1:3001' }),
      sentRes.res
    );
    expect(sentRes.getStatus()).toBe(200);
  });

  it('should handle requests without sessions in stateless mode', async () => {
    const transport = McpTransportFactory.createTransport({
      transport: 'http',
      rootDir: tempRoot,
      host: '127.0.0.1',
      port: 3001,
      stateless: true
    }) as HttpMcpTransport;

    // 1. /health reports stateless: true
    const healthRes = createMockResponse();
    await transport.handleHttpRequest(
      { url: '/health', method: 'GET', headers: {} } as http.IncomingMessage,
      healthRes.res
    );
    expect(healthRes.getStatus()).toBe(200);
    expect(JSON.parse(healthRes.getBody())).toEqual({
      status: 'ok',
      transport: 'http',
      stateless: true
    });

    // 2. Non-POST on /mcp returns 405 in stateless mode
    const getMcpRes = createMockResponse();
    await transport.handleHttpRequest(
      { url: '/mcp', method: 'GET', headers: {} } as http.IncomingMessage,
      getMcpRes.res
    );
    expect(getMcpRes.getStatus()).toBe(405);

    // 3. POST /mcp initialize works without creating an in-memory session
    const initRes = createMockResponse();
    await transport.handleHttpRequest(
      createMockRequest(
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
            clientInfo: { name: 'stateless-client', version: '1.0.0' }
          }
        }
      ),
      initRes.res
    );
    expect(initRes.getStatus()).toBe(200);
    const written =
      (initRes.res.write as jest.Mock).mock.calls
        .map((c) => (typeof c[0] === 'string' ? c[0] : Buffer.from(c[0]).toString('utf8')))
        .join('') + initRes.getBody();
    expect(written).toContain('"serverInfo"');
    expect(transport.getActiveSessionCount()).toBe(0);

    // 4. DELETE /mcp also returns 405 in stateless mode
    const delMcpRes = createMockResponse();
    await transport.handleHttpRequest(
      { url: '/mcp', method: 'DELETE', headers: {} } as http.IncomingMessage,
      delMcpRes.res
    );
    expect(delMcpRes.getStatus()).toBe(405);

    // 5. Subsequent tools/call works without mcp-session-id across different workspaces
    const callInitRes = createMockResponse();
    await transport.handleHttpRequest(
      createMockRequest(
        '/mcp',
        'POST',
        {
          host: '127.0.0.1:3001',
          'content-type': 'application/json',
          accept: 'application/json, text/event-stream'
        },
        {
          jsonrpc: '2.0',
          id: 2,
          method: 'tools/call',
          params: {
            name: 'bitig-init',
            arguments: { targetDir: 'stateless-book', title: 'Stateless Book' }
          }
        }
      ),
      callInitRes.res
    );
    expect(callInitRes.getStatus()).toBe(200);
    expect(fs.existsSync(path.join(tempRoot, 'stateless-book', 'book.json'))).toBe(true);
    expect(transport.getActiveSessionCount()).toBe(0);
  });

  it('should enforce Bearer auth in stateless mode when authToken is configured', async () => {
    const transport = McpTransportFactory.createTransport({
      transport: 'http',
      rootDir: tempRoot,
      host: '127.0.0.1',
      port: 3001,
      authToken: 'stateless-secret',
      stateless: true
    }) as HttpMcpTransport;

    const unauthRes = createMockResponse();
    await transport.handleHttpRequest(
      createMockRequest('/mcp', 'POST', { 'content-type': 'application/json' }, { id: 1 }),
      unauthRes.res
    );
    expect(unauthRes.getStatus()).toBe(401);

    const authRes = createMockResponse();
    await transport.handleHttpRequest(
      createMockRequest(
        '/mcp',
        'POST',
        {
          host: '127.0.0.1:3001',
          authorization: 'Bearer stateless-secret',
          'content-type': 'application/json',
          accept: 'application/json, text/event-stream'
        },
        {
          jsonrpc: '2.0',
          id: 1,
          method: 'tools/list'
        }
      ),
      authRes.res
    );
    expect(authRes.getStatus()).toBe(200);
    expect(transport.getActiveSessionCount()).toBe(0);
  });
});
