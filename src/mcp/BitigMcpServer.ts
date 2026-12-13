import * as fs from 'fs';
import * as path from 'path';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { IMcpModule } from './interfaces';

/**
 * Core Bitig MCP server wrapper.
 * Registers modular IMcpModule instances onto the underlying McpServer.
 */
export class BitigMcpServer {
  private readonly server: McpServer;

  constructor(modules: IMcpModule[] = []) {
    this.server = new McpServer({
      name: 'bitig',
      version: BitigMcpServer.readPackageVersion()
    });

    for (const mod of modules) {
      mod.register(this.server);
    }
  }

  /**
   * Returns the underlying SDK McpServer instance for transport binding.
   */
  public getServer(): McpServer {
    return this.server;
  }

  private static readPackageVersion(): string {
    try {
      const pkgPath = path.join(__dirname, '..', '..', 'package.json');
      if (fs.existsSync(pkgPath)) {
        const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
        if (typeof pkg.version === 'string' && pkg.version) {
          return pkg.version;
        }
      }
    } catch {
      // Fallback to default version
    }
    return '1.0.5';
  }
}
