import * as path from 'path';
import { McpTransportFactory } from '../../mcp/mcp-transport-factory';
import { McpTransportMode } from '../../mcp/interfaces';
import { CliArgs } from '../types';
import { CliLocale } from '../cli-locale';

/**
 * Starts the Bitig MCP server in stdio (default) or Streamable HTTP mode.
 */
export async function handleMcp(cliArgs: CliArgs): Promise<void> {
  const transportMode = (cliArgs.transport || 'stdio').toLowerCase();
  if (transportMode !== 'stdio' && transportMode !== 'http') {
    console.error(
      CliLocale.get('cliErrorUnsupportedMcpTransport', 'en', {
        transport: String(cliArgs.transport)
      })
    );
    process.exit(1);
  }

  const rootDir = cliArgs.root ? path.resolve(cliArgs.root) : process.cwd();
  const authToken = cliArgs.token || process.env.BITIG_MCP_TOKEN;

  try {
    const transport = McpTransportFactory.createTransport({
      transport: transportMode as McpTransportMode,
      rootDir,
      port: cliArgs.port,
      host: cliArgs.host,
      authToken,
      stateless: cliArgs.stateless
    });

    const shutdown = async () => {
      await transport.stop();
      process.exit(0);
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);

    await transport.start();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(CliLocale.get('cliErrorFailedStartMcpServer', 'en', { error: message }));
    process.exit(1);
  }
}
