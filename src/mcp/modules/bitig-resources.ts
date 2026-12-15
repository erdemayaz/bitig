import * as fs from 'fs';
import * as path from 'path';
import { McpServer, ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { IMcpModule } from '../interfaces';
import { WorkspaceResolver } from '../workspace-resolver';

/**
 * Registers read-only Bitig resources (guides, config, memory) and workflow prompts.
 */
export class BitigResources implements IMcpModule {
  constructor(private readonly workspace: WorkspaceResolver) {}

  public register(server: McpServer): void {
    this.registerGuideResource(server);
    this.registerDiagnosticsGuideResource(server);
    this.registerConfigResource(server);
    this.registerMemoryResource(server);
    this.registerWorkspaceConfigResource(server);
    this.registerWorkspaceMemoryResource(server);
    this.registerAutonomousLoopPrompt(server);
  }

  private registerGuideResource(server: McpServer): void {
    server.resource('bitig-guide', 'bitig://guide', async (uri) => {
      const readmePath = path.join(__dirname, '..', '..', '..', '..', 'README.md');
      const text = fs.existsSync(readmePath)
        ? fs.readFileSync(readmePath, 'utf8')
        : 'Bitig guide not found. Use bitig-context, bitig-build, bitig-capture, and bitig-analyze-* tools.';

      return {
        contents: [{ uri: uri.href, mimeType: 'text/markdown', text }]
      };
    });
  }

  private registerDiagnosticsGuideResource(server: McpServer): void {
    server.resource('bitig-diagnostics-guide', 'bitig://diagnostics-guide', async (uri) => {
      const guidePath = path.join(__dirname, '..', '..', '..', 'resources', 'diagnostics-guide.md');
      const text = fs.existsSync(guidePath)
        ? fs.readFileSync(guidePath, 'utf8')
        : 'Diagnostics guide: 1) bitig-analyze-init 2) bitig-analyze-context 3) bitig-analyze-report.';

      return {
        contents: [{ uri: uri.href, mimeType: 'text/markdown', text }]
      };
    });
  }

  private registerConfigResource(server: McpServer): void {
    server.resource('bitig-config', 'bitig://config', async (uri) => {
      const configPath = this.workspace.resolveConfigPath();
      const text = fs.existsSync(configPath)
        ? fs.readFileSync(configPath, 'utf8')
        : JSON.stringify({ error: `book.json not found at ${configPath}` }, null, 2);

      return {
        contents: [{ uri: uri.href, mimeType: 'application/json', text }]
      };
    });
  }

  private registerWorkspaceConfigResource(server: McpServer): void {
    server.registerResource(
      'bitig-workspace-config',
      new ResourceTemplate('bitig://workspaces/{workspace}/config', { list: undefined }),
      {
        title: 'Workspace Book Config',
        description: 'Reads book.json configuration for a specific workspace.',
        mimeType: 'application/json'
      },
      async (uri, { workspace }) => {
        const wsName = Array.isArray(workspace) ? workspace[0] : workspace;
        const configPath = this.workspace.resolvePath(`${wsName}/book.json`);
        const text = fs.existsSync(configPath)
          ? fs.readFileSync(configPath, 'utf8')
          : JSON.stringify({ error: `book.json not found at ${configPath}` }, null, 2);

        return {
          contents: [{ uri: uri.href, mimeType: 'application/json', text }]
        };
      }
    );
  }

  private registerWorkspaceMemoryResource(server: McpServer): void {
    server.registerResource(
      'bitig-workspace-memory',
      new ResourceTemplate('bitig://workspaces/{workspace}/memory', { list: undefined }),
      {
        title: 'Workspace AI Memory',
        description: 'Reads memory.json for a specific workspace.',
        mimeType: 'application/json'
      },
      async (uri, { workspace }) => {
        const wsName = Array.isArray(workspace) ? workspace[0] : workspace;
        const memoryPath = this.workspace.resolvePath(`${wsName}/memory.json`);
        const text = fs.existsSync(memoryPath)
          ? fs.readFileSync(memoryPath, 'utf8')
          : JSON.stringify({ global: { feedback: [], style: [], routines: [] } }, null, 2);

        return {
          contents: [{ uri: uri.href, mimeType: 'application/json', text }]
        };
      }
    );
  }

  private registerMemoryResource(server: McpServer): void {
    server.resource('bitig-memory', 'bitig://memory', async (uri) => {
      const memoryPath = this.workspace.resolvePath('memory.json');
      const text = fs.existsSync(memoryPath)
        ? fs.readFileSync(memoryPath, 'utf8')
        : JSON.stringify({ global: { feedback: [], style: [], routines: [] } }, null, 2);

      return {
        contents: [{ uri: uri.href, mimeType: 'application/json', text }]
      };
    });
  }

  private registerAutonomousLoopPrompt(server: McpServer): void {
    server.prompt(
      'autonomous-chapter-loop',
      'Autonomous Bitig workflow to draft, verify, score, and record metadata for a chapter.',
      {
        sectionNum: z.string().describe('Target section number (e.g. "1").'),
        chapterNum: z.string().describe('Target chapter number (e.g. "2").')
      },
      ({ sectionNum, chapterNum }) => ({
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text: [
                `Execute the autonomous Bitig writing loop for chapter ${sectionNum}.${chapterNum}:`,
                `1. Call bitig-context (${sectionNum}, ${chapterNum}) to retrieve outline, synopses, preceding chapter, and memory rules.`,
                `2. Draft or update assets/section-${sectionNum}/${sectionNum}.${chapterNum}.md matching the style and constraints.`,
                `3. Call bitig-check to verify markdown links, code blocks, and citations.`,
                `4. Call bitig-build and bitig-capture (coords: "${sectionNum}.${chapterNum}") to inspect the rendered layout.`,
                `5. Call bitig-analyze-context (${sectionNum}, ${chapterNum}), score against quality-guidelines.json, and submit via bitig-analyze-report.`,
                `6. Call bitig-update-metadata to persist a concise synopsis for chapter ${sectionNum}.${chapterNum}.`
              ].join('\n')
            }
          }
        ]
      })
    );
  }
}
