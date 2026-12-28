import * as fs from 'fs';
import * as path from 'path';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import { BookCompiler } from '../../book-compiler';
import { BookManager } from '../../book-manager';
import { CaptureManager } from '../../capture-manager';
import { LayoutProfileRegistry } from '../../layout';
import { noopLogger } from '../../types';
import { IMcpModule } from '../interfaces';
import { WorkspaceResolver } from '../workspace-resolver';
import { jsonResult, withToolErrorHandling } from './tool-responses';

/**
 * Registers project-level MCP tools: bitig-init, bitig-build, bitig-capture, bitig-layouts.
 */
export class ProjectTools implements IMcpModule {
  constructor(private readonly workspace: WorkspaceResolver) {}

  public register(server: McpServer): void {
    this.registerInit(server);
    this.registerBuild(server);
    this.registerCapture(server);
    this.registerLayouts(server);
  }

  private registerInit(server: McpServer): void {
    server.tool(
      'bitig-init',
      'Initializes a template Bitig book project (book.json and sample assets/) in the target directory.',
      {
        targetDir: z
          .string()
          .optional()
          .describe('Target directory relative to workspace root (defaults to workspace root).'),
        title: z.string().optional().default('Untitled Book'),
        subtitle: z.string().optional(),
        author: z.string().optional().default('Author Name'),
        language: z.enum(['tr', 'en', 'de', 'es', 'fr']).optional().default('en'),
        layout: z
          .string()
          .optional()
          .describe(
            'Optional layout profile ID (e.g. standard-book, novel, academic-article, thesis, minimal).'
          )
      },
      ({ targetDir, title, subtitle, author, language, layout }) =>
        withToolErrorHandling(() => {
          const projectDir = targetDir
            ? this.workspace.resolvePath(targetDir)
            : this.workspace.rootDir;

          const { configPath, assetsDir } = BookManager.initProject(projectDir, {
            title,
            subtitle,
            author,
            language,
            layout
          });

          return jsonResult({
            initialized: true,
            configPath,
            assetsDir,
            ...(layout ? { layout } : {})
          });
        })
    );
  }

  private registerBuild(server: McpServer): void {
    server.tool(
      'bitig-build',
      'Compiles the book into Markdown, HTML, AI metadata, and optionally PDF/EPUB.',
      {
        configPath: z.string().optional().describe('Path to book.json (defaults to ./book.json).'),
        theme: z.enum(['serif', 'sans-serif', 'academic']).optional(),
        layout: z.string().optional().describe('Override the layout profile ID for this build.'),
        outputFilename: z.string().optional(),
        distDir: z.string().optional(),
        pdf: z.boolean().optional(),
        epub: z.boolean().optional(),
        paged: z.boolean().optional(),
        pageSize: z.enum(['A4', 'A5']).optional()
      },
      ({ configPath, theme, layout, outputFilename, distDir, pdf, epub, paged, pageSize }) =>
        withToolErrorHandling(async () => {
          const { config } = this.workspace.loadConfig(configPath);

          if (theme) {
            config.theme = theme;
            config.explicitTheme = theme;
          }
          if (layout) {
            config.layout = layout;
            config.validate();
          }
          if (outputFilename) config.outputFilename = outputFilename;
          if (distDir) config.distDir = this.workspace.resolvePath(distDir);
          if (pdf !== undefined) config.pdf = pdf;
          if (epub !== undefined) config.epub = epub;
          if (paged !== undefined) config.paged = paged;
          if (pageSize) {
            config.pageSize = pageSize;
            config.explicitPageSize = pageSize;
          }

          const compiler = new BookCompiler(config, noopLogger);
          compiler.scanAndLoad();
          await compiler.writeOutputs();

          return jsonResult({
            success: true,
            distDir: config.distDir,
            outputFilename: config.outputFilename,
            pdf: config.pdf,
            epub: config.epub
          });
        })
    );
  }

  private registerLayouts(server: McpServer): void {
    server.tool(
      'bitig-layouts',
      'Lists all built-in layout profiles, their page geometry, default theme, and component pipeline.',
      {},
      () =>
        withToolErrorHandling(() => {
          const registry = new LayoutProfileRegistry();
          const profiles = registry.list().map((profile) => ({
            id: profile.id,
            name: profile.name,
            description: profile.description,
            defaultTheme: profile.defaultTheme,
            geometry: profile.geometry,
            components: profile.components.map((slot) => slot.type)
          }));

          return jsonResult({ profiles });
        })
    );
  }

  private registerCapture(server: McpServer): void {
    server.tool(
      'bitig-capture',
      'Captures PNG screenshots of PDF pages, HTML chapters/selectors, or EPUB chapters and returns them as images.',
      {
        configPath: z.string().optional().describe('Path to book.json (defaults to ./book.json).'),
        page: z.number().int().positive().optional(),
        range: z.string().optional().describe('Page range, e.g. "1-3".'),
        coords: z.string().optional().describe('Chapter coordinates for HTML capture, e.g. "1.1".'),
        selector: z.string().optional().describe('CSS selector to capture, e.g. ".cover-page".'),
        epubChapter: z
          .string()
          .optional()
          .describe('Chapter coordinates for EPUB capture, e.g. "1.1".'),
        outputDir: z.string().optional()
      },
      ({ configPath, page, range, coords, selector, epubChapter, outputDir }) =>
        withToolErrorHandling(async () => {
          const { config, resolvedConfigPath } = this.workspace.loadConfig(configPath);
          const resolvedOutputDir = outputDir
            ? this.workspace.resolvePath(outputDir)
            : path.join(config.distDir, 'screenshots');

          const startTime = Date.now() - 5;
          const captureManager = new CaptureManager(config, resolvedConfigPath, noopLogger);

          if (epubChapter) {
            await captureManager.captureEpubChapter(epubChapter, resolvedOutputDir);
          } else {
            await captureManager.capture({
              page,
              range,
              coords,
              selector,
              outputDir: resolvedOutputDir
            });
          }

          const generatedImages = this.collectGeneratedPngs(resolvedOutputDir, startTime);
          const content: CallToolResult['content'] = [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  outputDir: resolvedOutputDir,
                  capturedFiles: generatedImages.map((img) => img.filePath)
                },
                null,
                2
              )
            }
          ];

          for (const img of generatedImages) {
            content.push({
              type: 'image',
              data: img.base64,
              mimeType: 'image/png'
            });
          }

          return { content };
        })
    );
  }

  private collectGeneratedPngs(
    dir: string,
    sinceMs: number
  ): Array<{ filePath: string; base64: string }> {
    if (!fs.existsSync(dir)) return [];

    return fs
      .readdirSync(dir)
      .filter((name) => name.toLowerCase().endsWith('.png'))
      .map((name) => path.join(dir, name))
      .filter((filePath) => fs.statSync(filePath).mtimeMs >= sinceMs)
      .sort()
      .map((filePath) => ({
        filePath,
        base64: fs.readFileSync(filePath).toString('base64')
      }));
  }
}
