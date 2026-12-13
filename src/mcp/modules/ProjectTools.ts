import * as fs from 'fs';
import * as path from 'path';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import { BookCompiler } from '../../BookCompiler';
import { CaptureManager } from '../../CaptureManager';
import { BookConfigData } from '../../types';
import { IMcpModule } from '../interfaces';
import { WorkspaceResolver } from '../WorkspaceResolver';
import { jsonResult, withToolErrorHandling } from './tool-responses';

/**
 * Registers project-level MCP tools: bitig-init, bitig-build, bitig-capture.
 */
export class ProjectTools implements IMcpModule {
  constructor(private readonly workspace: WorkspaceResolver) {}

  public register(server: McpServer): void {
    this.registerInit(server);
    this.registerBuild(server);
    this.registerCapture(server);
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
        title: z.string().optional().default('Yeni Kitap Başlığı'),
        subtitle: z.string().optional().default('Kitap Alt Başlığı'),
        author: z.string().optional().default('Yazar Adı'),
        language: z.enum(['tr', 'en', 'de', 'es', 'fr']).optional().default('tr')
      },
      ({ targetDir, title, subtitle, author, language }) =>
        withToolErrorHandling(() => {
          const projectDir = targetDir
            ? this.workspace.resolvePath(targetDir)
            : this.workspace.rootDir;
          const configPath = path.join(projectDir, 'book.json');

          if (fs.existsSync(configPath)) {
            throw new Error(`A book.json file already exists at: ${configPath}`);
          }

          fs.mkdirSync(projectDir, { recursive: true });

          const templateConfig: BookConfigData = {
            title,
            subtitle,
            author,
            description: 'Kitap açıklaması veya özeti buraya yazılır.',
            theme: 'serif',
            assetsDir: './assets',
            distDir: './dist',
            outputFilename: 'book.md',
            epilogueFile: 'epilogue.md',
            bibliographyFile: 'bibliography.md',
            pdf: true,
            language,
            sectionTitles: {
              '0': 'Giriş ve Önsöz',
              '1': '1. Bölüm: Temeller',
              '2': '2. Bölüm: Derin Dalış',
              '998': 'Son Söz',
              '999': 'Kaynakça'
            },
            citations: [
              {
                term: 'kuantum dolanıklığı',
                replacement: 'kuantum dolanıklığı<sup>[1]</sup>'
              }
            ]
          };

          fs.writeFileSync(configPath, JSON.stringify(templateConfig, null, 2), 'utf8');

          const assetsDir = path.join(projectDir, 'assets');
          const section0Dir = path.join(assetsDir, 'section-0');
          const section1Dir = path.join(assetsDir, 'section-1');
          fs.mkdirSync(section0Dir, { recursive: true });
          fs.mkdirSync(section1Dir, { recursive: true });

          fs.writeFileSync(
            path.join(section0Dir, '0.1.md'),
            `# Giriş ve Önsöz\n\nBu kitap Bitig kullanılarak oluşturulmuştur.`,
            'utf8'
          );
          fs.writeFileSync(
            path.join(section1Dir, '1.1.md'),
            `# Temeller ve Dünya\n\nKuantum dolanıklığı evrenin en derin sırlarından biridir.`,
            'utf8'
          );
          fs.writeFileSync(
            path.join(assetsDir, 'epilogue.md'),
            `# Son Söz\n\nBu kitap son söz ile bitmektedir.`,
            'utf8'
          );
          fs.writeFileSync(
            path.join(assetsDir, 'bibliography.md'),
            `# Kaynakça\n\n[1] Penrose, R. (1989). The Emperor's New Mind.`,
            'utf8'
          );

          return jsonResult({
            initialized: true,
            configPath,
            assetsDir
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
        outputFilename: z.string().optional(),
        distDir: z.string().optional(),
        pdf: z.boolean().optional(),
        epub: z.boolean().optional()
      },
      ({ configPath, theme, outputFilename, distDir, pdf, epub }) =>
        withToolErrorHandling(async () => {
          const { config } = this.workspace.loadConfig(configPath);

          if (theme) config.theme = theme;
          if (outputFilename) config.outputFilename = outputFilename;
          if (distDir) config.distDir = this.workspace.resolvePath(distDir);
          if (pdf !== undefined) config.pdf = pdf;
          if (epub !== undefined) config.epub = epub;

          const compiler = new BookCompiler(config);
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
          const captureManager = new CaptureManager(config, resolvedConfigPath);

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
