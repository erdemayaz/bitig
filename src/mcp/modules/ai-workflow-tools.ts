import * as path from 'path';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { BookCompiler } from '../../book-compiler';
import { ContextPackager } from '../../context-packager';
import { DiagnosticsManager } from '../../diagnostics-manager';
import { MemoryManager } from '../../memory-manager';
import { noopLogger } from '../../types';
import { IMcpModule } from '../interfaces';
import { WorkspaceResolver } from '../workspace-resolver';
import { jsonResult, textResult, withToolErrorHandling } from './tool-responses';

/**
 * Registers AI agent workflow MCP tools:
 * bitig-context, bitig-learn, bitig-analyze-init, bitig-analyze-context, bitig-analyze-report.
 */
export class AiWorkflowTools implements IMcpModule {
  constructor(private readonly workspace: WorkspaceResolver) {}

  public register(server: McpServer): void {
    this.registerContext(server);
    this.registerLearn(server);
    this.registerAnalyzeInit(server);
    this.registerAnalyzeContext(server);
    this.registerAnalyzeReport(server);
  }

  private registerContext(server: McpServer): void {
    server.tool(
      'bitig-context',
      'Packages focused RAG context (outlines, synopses, preceding chapter, theme rules, memory layers) for writing or editing a chapter.',
      {
        sectionNum: z.number().int().nonnegative(),
        chapterNum: z.number().int().positive(),
        memoryLayers: z
          .array(z.enum(['global', 'section', 'chapter']))
          .optional()
          .describe('Memory layers to inject; pass [] for none. Defaults to all layers.'),
        configPath: z.string().optional()
      },
      ({ sectionNum, chapterNum, memoryLayers, configPath }) =>
        withToolErrorHandling(() => {
          const { config } = this.workspace.loadConfig(configPath);
          const compiler = new BookCompiler(config, noopLogger);
          const packager = new ContextPackager(compiler);
          const layers = memoryLayers ?? ['global', 'section', 'chapter'];
          const pack = packager.packageContextFor(sectionNum, chapterNum, layers);
          return textResult(pack);
        })
    );
  }

  private registerLearn(server: McpServer): void {
    server.tool(
      'bitig-learn',
      'Updates or clears persistent AI agent memory (memory.json) for a scope: "global", section number (e.g. "1"), or chapter coords (e.g. "1.3").',
      {
        scope: z.string().min(1),
        feedback: z.string().optional(),
        style: z.string().optional(),
        routine: z.string().optional(),
        clear: z.boolean().optional().default(false),
        configPath: z.string().optional()
      },
      ({ scope, feedback, style, routine, clear, configPath }) =>
        withToolErrorHandling(() => {
          if (!clear && !feedback && !style && !routine) {
            throw new Error(
              'Specify at least one of "feedback", "style", "routine", or set "clear: true".'
            );
          }

          const { config } = this.workspace.loadConfig(configPath);
          const projectDir = this.workspace.resolveProjectDir(config);
          const memoryPath = path.join(projectDir, 'memory.json');
          const memoryManager = new MemoryManager(memoryPath, noopLogger);

          if (clear) {
            memoryManager.clear(scope);
            return jsonResult({ cleared: true, scope, memoryPath });
          }

          memoryManager.learn(scope, { feedback, style, routine });
          return jsonResult({
            learned: true,
            scope,
            memoryPath,
            added: { feedback, style, routine }
          });
        })
    );
  }

  private registerAnalyzeInit(server: McpServer): void {
    server.tool(
      'bitig-analyze-init',
      'Initializes quality-guidelines.json scoring rubric in the project root.',
      {
        templateFile: z
          .string()
          .optional()
          .describe('Optional path to a custom quality guidelines JSON template.'),
        configPath: z.string().optional()
      },
      ({ templateFile, configPath }) =>
        withToolErrorHandling(() => {
          const { config } = this.workspace.loadConfig(configPath);
          const compiler = new BookCompiler(config, noopLogger);
          const diagnosticsManager = new DiagnosticsManager(compiler, noopLogger);
          const resolvedTemplate = templateFile
            ? this.workspace.resolvePath(templateFile)
            : undefined;
          diagnosticsManager.initGuidelines(resolvedTemplate);

          return jsonResult({
            initialized: true,
            guidelinesPath: diagnosticsManager.getGuidelinesPath()
          });
        })
    );
  }

  private registerAnalyzeContext(server: McpServer): void {
    server.tool(
      'bitig-analyze-context',
      'Packages a chapter manuscript together with quality-guidelines.json for AI evaluation and scoring.',
      {
        sectionNum: z.number().int().nonnegative(),
        chapterNum: z.number().int().positive(),
        configPath: z.string().optional()
      },
      ({ sectionNum, chapterNum, configPath }) =>
        withToolErrorHandling(() => {
          const { config } = this.workspace.loadConfig(configPath);
          const compiler = new BookCompiler(config, noopLogger);
          const diagnosticsManager = new DiagnosticsManager(compiler, noopLogger);
          const payload = diagnosticsManager.packageContext(sectionNum, chapterNum);
          return textResult(payload);
        })
    );
  }

  private registerAnalyzeReport(server: McpServer): void {
    server.tool(
      'bitig-analyze-report',
      'Computes weighted quality scores from an AI evaluation object, saves the diagnostic log under diagnostics/, and returns the structured report.',
      {
        sectionNum: z.number().int().nonnegative(),
        chapterNum: z.number().int().positive(),
        scores: z.record(z.string(), z.number()),
        feedback: z.string(),
        configPath: z.string().optional()
      },
      ({ sectionNum, chapterNum, scores, feedback, configPath }) =>
        withToolErrorHandling(() => {
          const { config } = this.workspace.loadConfig(configPath);
          const compiler = new BookCompiler(config, noopLogger);
          const diagnosticsManager = new DiagnosticsManager(compiler, noopLogger);
          const result = diagnosticsManager.reportDiagnosticsData(sectionNum, chapterNum, {
            scores,
            feedback
          });
          return jsonResult(result);
        })
    );
  }
}
