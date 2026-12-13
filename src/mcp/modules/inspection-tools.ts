import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { BookCompiler } from '../../book-compiler';
import { BookLinter } from '../../book-linter';
import { BookSearcher } from '../../book-searcher';
import { noopLogger } from '../../types';
import { IMcpModule } from '../interfaces';
import { WorkspaceResolver } from '../workspace-resolver';
import { jsonResult, withToolErrorHandling } from './tool-responses';

/**
 * Registers manuscript inspection MCP tools:
 * bitig-stats, bitig-check, bitig-search.
 */
export class InspectionTools implements IMcpModule {
  constructor(private readonly workspace: WorkspaceResolver) {}

  public register(server: McpServer): void {
    this.registerStats(server);
    this.registerCheck(server);
    this.registerSearch(server);
  }

  private registerStats(server: McpServer): void {
    server.tool(
      'bitig-stats',
      'Returns book statistics (word counts, reading time, section/chapter structure) as JSON.',
      {
        configPath: z.string().optional()
      },
      ({ configPath }) =>
        withToolErrorHandling(() => {
          const { config } = this.workspace.loadConfig(configPath);
          const compiler = new BookCompiler(config, noopLogger);
          compiler.scanAndLoad();

          if (!compiler.metadataGenerator) {
            throw new Error('Failed to initialize metadata generator.');
          }

          const metadata = JSON.parse(compiler.metadataGenerator.generateJSONMetadata());
          return jsonResult(metadata);
        })
    );
  }

  private registerCheck(server: McpServer): void {
    server.tool(
      'bitig-check',
      'Runs static integrity checks (unclosed code blocks, broken links, unused citations) and returns messages as JSON.',
      {
        configPath: z.string().optional()
      },
      ({ configPath }) =>
        withToolErrorHandling(() => {
          const { config } = this.workspace.loadConfig(configPath);
          const compiler = new BookCompiler(config, noopLogger);
          const linter = new BookLinter(compiler);
          const messages = linter.runAllChecks();

          return jsonResult({
            clean: messages.length === 0,
            errorCount: messages.filter((m) => m.type === 'error').length,
            warningCount: messages.filter((m) => m.type === 'warning').length,
            messages
          });
        })
    );
  }

  private registerSearch(server: McpServer): void {
    server.tool(
      'bitig-search',
      'Searches all chapters for a keyword or phrase and returns matching lines with file and heading context.',
      {
        query: z.string().min(1),
        configPath: z.string().optional()
      },
      ({ query, configPath }) =>
        withToolErrorHandling(() => {
          const { config } = this.workspace.loadConfig(configPath);
          const compiler = new BookCompiler(config, noopLogger);
          const searcher = new BookSearcher(compiler);
          const results = searcher.search(query);

          return jsonResult({
            query,
            matchCount: results.length,
            results
          });
        })
    );
  }
}
