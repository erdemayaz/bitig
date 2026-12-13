import { BitigMcpServer } from './BitigMcpServer';
import { IMcpTransport, McpServerOptions } from './interfaces';
import { WorkspaceResolver } from './WorkspaceResolver';
import { AiWorkflowTools } from './modules/AiWorkflowTools';
import { BitigResources } from './modules/BitigResources';
import { InspectionTools } from './modules/InspectionTools';
import { ProjectTools } from './modules/ProjectTools';
import { StructureTools } from './modules/StructureTools';
import { HttpMcpTransport } from './transports/HttpMcpTransport';
import { StdioMcpTransport } from './transports/StdioMcpTransport';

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

    throw new Error(`Unsupported MCP transport "${options.transport}". Use "stdio" or "http".`);
  }
}
