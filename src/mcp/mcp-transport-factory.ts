import { BitigMcpServer } from './bitig-mcp-server';
import { BitigError } from '../errors';
import { IMcpTransport, McpServerOptions } from './interfaces';
import { WorkspaceResolver } from './workspace-resolver';
import { AiWorkflowTools } from './modules/ai-workflow-tools';
import { BitigResources } from './modules/bitig-resources';
import { InspectionTools } from './modules/inspection-tools';
import { ProjectTools } from './modules/project-tools';
import { StructureTools } from './modules/structure-tools';
import { HttpMcpTransport } from './transports/http-mcp-transport';
import { StdioMcpTransport } from './transports/stdio-mcp-transport';

/**
 * Factory responsible for assembling BitigMcpServer modules and instantiating
 * the requested IMcpTransport (defaults to local stdio).
 */
export class McpTransportFactory {
  public static createServer(rootDir: string): BitigMcpServer {
    const workspace = new WorkspaceResolver(rootDir);
    return new BitigMcpServer([
      new ProjectTools(workspace),
      new StructureTools(workspace),
      new InspectionTools(workspace),
      new AiWorkflowTools(workspace),
      new BitigResources(workspace)
    ]);
  }

  public static createTransport(options: McpServerOptions): IMcpTransport {
    if (options.transport === 'http') {
      return new HttpMcpTransport(() => McpTransportFactory.createServer(options.rootDir), {
        host: options.host || '127.0.0.1',
        port: options.port ?? 3001,
        authToken: options.authToken
      });
    }

    if (options.transport === 'stdio') {
      return new StdioMcpTransport(McpTransportFactory.createServer(options.rootDir));
    }

    throw new BitigError(
      'UNSUPPORTED_TRANSPORT',
      `Unsupported MCP transport "${options.transport}". Use "stdio" or "http".`,
      { transport: options.transport }
    );
  }
}
