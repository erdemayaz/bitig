import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { BitigMcpServer } from '../bitig-mcp-server';
import { IMcpTransport } from '../interfaces';

/**
 * Local stdio transport for Bitig MCP server.
 * Redirects console.log to console.error so stdout remains strictly reserved for JSON-RPC frames.
 */
export class StdioMcpTransport implements IMcpTransport {
  private transport: StdioServerTransport | null = null;
  private originalConsoleLog: typeof console.log | null = null;

  constructor(private readonly mcpServer: BitigMcpServer) {}

  public async start(): Promise<void> {
    if (!this.originalConsoleLog) {
      this.originalConsoleLog = console.log;
      console.log = console.error;
    }

    this.transport = new StdioServerTransport();
    await this.mcpServer.getServer().connect(this.transport);
    console.error('Bitig MCP server running on stdio.');
  }

  public async stop(): Promise<void> {
    if (this.transport) {
      await this.transport.close();
      this.transport = null;
    }

    if (this.originalConsoleLog) {
      console.log = this.originalConsoleLog;
      this.originalConsoleLog = null;
    }
  }
}
