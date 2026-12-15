import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

export type McpTransportMode = 'stdio' | 'http';

export interface McpServerOptions {
  transport: McpTransportMode;
  rootDir: string;
  port?: number;
  host?: string;
  authToken?: string;
  stateless?: boolean;
}

/**
 * Contract for modular MCP feature groups (tools, resources, prompts).
 * Allows adding new modules without modifying BitigMcpServer (Open/Closed Principle).
 */
export interface IMcpModule {
  register(server: McpServer): void;
}

/**
 * Contract for MCP transport channels (e.g. stdio, Streamable HTTP).
 */
export interface IMcpTransport {
  start(): Promise<void>;
  stop(): Promise<void>;
}
