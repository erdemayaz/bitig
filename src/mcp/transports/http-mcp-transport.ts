import { randomUUID } from 'crypto';
import * as http from 'http';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { BitigMcpServer } from '../bitig-mcp-server';
import { IMcpTransport } from '../interfaces';

export interface HttpMcpTransportConfig {
  host: string;
  port: number;
  authToken?: string;
  stateless?: boolean;
}

interface SessionEntry {
  server: BitigMcpServer;
  transport: StreamableHTTPServerTransport;
}

/**
 * Streamable HTTP transport for remote/host Bitig MCP server deployments.
 * Supports /health checks, optional Bearer token authentication, and multi-session MCP over /mcp.
 */
export class HttpMcpTransport implements IMcpTransport {
  private httpServer: http.Server | null = null;
  private readonly sessions = new Map<string, SessionEntry>();

  constructor(
    private readonly serverFactory: () => BitigMcpServer,
    private readonly config: HttpMcpTransportConfig
  ) {}

  public async start(): Promise<void> {
    if (this.httpServer) return;

    this.httpServer = http.createServer((req, res) => {
      void this.handleHttpRequest(req, res);
    });

    await new Promise<void>((resolve, reject) => {
      const srv = this.httpServer!;
      srv.once('error', reject);
      srv.listen(this.config.port, this.config.host, () => {
        srv.removeListener('error', reject);
        console.log(
          `Bitig MCP HTTP server listening on http://${this.config.host}:${this.config.port}/mcp`
        );
        resolve();
      });
    });
  }

  public async stop(): Promise<void> {
    for (const [sessionId, entry] of this.sessions.entries()) {
      await entry.transport.close();
      await entry.server.getServer().close();
      this.sessions.delete(sessionId);
    }

    if (this.httpServer) {
      const srv = this.httpServer;
      this.httpServer = null;
      await new Promise<void>((resolve, reject) => {
        srv.close((err) => (err ? reject(err) : resolve()));
      });
    }
  }

  /**
   * Handles incoming HTTP requests for /health and /mcp.
   * Exposed publicly for unit testing without binding a TCP socket.
   */
  public async handleHttpRequest(
    req: http.IncomingMessage,
    res: http.ServerResponse
  ): Promise<void> {
    const pathname = (req.url || '/').split('?')[0];

    if (pathname === '/health' && req.method === 'GET') {
      const payload = this.config.stateless
        ? { status: 'ok', transport: 'http', stateless: true }
        : { status: 'ok', transport: 'http' };
      this.sendJson(res, 200, payload);
      return;
    }

    if (pathname !== '/mcp') {
      this.sendJson(res, 404, { error: 'Not Found' });
      return;
    }

    if (!this.isAuthorized(req)) {
      this.sendJson(res, 401, { error: 'Unauthorized' });
      return;
    }

    const sessionIdHeader = req.headers['mcp-session-id'];
    const sessionId = Array.isArray(sessionIdHeader) ? sessionIdHeader[0] : sessionIdHeader;

    try {
      if (this.config.stateless) {
        await this.handleStatelessRequest(req, res);
        return;
      }

      if (sessionId) {
        const existing = this.sessions.get(sessionId);
        if (!existing) {
          this.sendJson(res, 404, { error: `Unknown MCP session: ${sessionId}` });
          return;
        }
        await existing.transport.handleRequest(req, res);
        return;
      }

      if (req.method !== 'POST') {
        this.sendJson(res, 400, { error: 'Missing mcp-session-id header' });
        return;
      }

      const mcpServer = this.serverFactory();
      const transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: () => randomUUID(),
        onsessioninitialized: (newSessionId: string) => {
          this.sessions.set(newSessionId, { server: mcpServer, transport });
        }
      });

      transport.onclose = () => {
        if (transport.sessionId) {
          this.sessions.delete(transport.sessionId);
        }
      };

      await mcpServer.getServer().connect(transport);
      await transport.handleRequest(req, res);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (!res.headersSent) {
        this.sendJson(res, 500, { error: message });
      }
    }
  }

  private async handleStatelessRequest(
    req: http.IncomingMessage,
    res: http.ServerResponse
  ): Promise<void> {
    if (req.method !== 'POST') {
      this.sendJson(res, 405, { error: 'Method Not Allowed in stateless mode' });
      return;
    }

    const mcpServer = this.serverFactory();
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined
    });

    res.on('close', () => {
      void transport.close();
      void mcpServer.getServer().close();
    });

    await mcpServer.getServer().connect(transport);
    await transport.handleRequest(req, res);
  }

  public getActiveSessionCount(): number {
    return this.sessions.size;
  }

  private isAuthorized(req: http.IncomingMessage): boolean {
    if (!this.config.authToken) return true;

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return false;
    }

    const token = authHeader.slice('Bearer '.length).trim();
    return token === this.config.authToken;
  }

  private sendJson(res: http.ServerResponse, statusCode: number, body: unknown): void {
    res.writeHead(statusCode, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(body));
  }
}
