import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { BookManager } from '../../book-manager';
import { noopLogger } from '../../types';
import { IMcpModule } from '../interfaces';
import { WorkspaceResolver } from '../workspace-resolver';
import { jsonResult, withToolErrorHandling } from './tool-responses';

/**
 * Registers manuscript structure management MCP tools:
 * bitig-add-section, bitig-add-chapter, bitig-move-chapter, bitig-delete-chapter, bitig-update-metadata.
 */
export class StructureTools implements IMcpModule {
  constructor(private readonly workspace: WorkspaceResolver) {}

  public register(server: McpServer): void {
    this.registerAddSection(server);
    this.registerAddChapter(server);
    this.registerMoveChapter(server);
    this.registerDeleteChapter(server);
    this.registerUpdateMetadata(server);
  }

  private registerAddSection(server: McpServer): void {
    server.tool(
      'bitig-add-section',
      'Creates a new section folder under assetsDir and registers its title in book.json.',
      {
        sectionNum: z.number().int().nonnegative(),
        title: z.string().min(1),
        configPath: z.string().optional()
      },
      ({ sectionNum, title, configPath }) =>
        withToolErrorHandling(() => {
          const { config, resolvedConfigPath } = this.workspace.loadConfig(configPath);
          const manager = new BookManager(config, resolvedConfigPath, noopLogger);
          manager.addSection(sectionNum, title);
          return jsonResult({ success: true, sectionNum, title });
        })
    );
  }

  private registerAddChapter(server: McpServer): void {
    server.tool(
      'bitig-add-chapter',
      'Creates a template markdown chapter file under assets/section-<sectionNum>/<sectionNum>.<chapterNum>.md.',
      {
        sectionNum: z.number().int().nonnegative(),
        chapterNum: z.number().int().positive(),
        title: z.string().min(1),
        configPath: z.string().optional()
      },
      ({ sectionNum, chapterNum, title, configPath }) =>
        withToolErrorHandling(() => {
          const { config, resolvedConfigPath } = this.workspace.loadConfig(configPath);
          const manager = new BookManager(config, resolvedConfigPath, noopLogger);
          manager.addChapter(sectionNum, chapterNum, title);
          return jsonResult({ success: true, sectionNum, chapterNum, title });
        })
    );
  }

  private registerMoveChapter(server: McpServer): void {
    server.tool(
      'bitig-move-chapter',
      'Moves and re-indexes a chapter markdown file and its synopsis metadata.',
      {
        fromSection: z.number().int().nonnegative(),
        fromChapter: z.number().int().positive(),
        toSection: z.number().int().nonnegative(),
        toChapter: z.number().int().positive(),
        configPath: z.string().optional()
      },
      ({ fromSection, fromChapter, toSection, toChapter, configPath }) =>
        withToolErrorHandling(() => {
          const { config, resolvedConfigPath } = this.workspace.loadConfig(configPath);
          const manager = new BookManager(config, resolvedConfigPath, noopLogger);
          manager.moveChapter(fromSection, fromChapter, toSection, toChapter);
          return jsonResult({
            success: true,
            from: `${fromSection}.${fromChapter}`,
            to: `${toSection}.${toChapter}`
          });
        })
    );
  }

  private registerDeleteChapter(server: McpServer): void {
    server.tool(
      'bitig-delete-chapter',
      'Deletes a chapter markdown file and its synopsis entry. Destructive operation.',
      {
        sectionNum: z.number().int().nonnegative(),
        chapterNum: z.number().int().positive(),
        configPath: z.string().optional()
      },
      ({ sectionNum, chapterNum, configPath }) =>
        withToolErrorHandling(() => {
          const { config, resolvedConfigPath } = this.workspace.loadConfig(configPath);
          const manager = new BookManager(config, resolvedConfigPath, noopLogger);
          manager.deleteChapter(sectionNum, chapterNum);
          return jsonResult({
            deleted: true,
            chapter: `${sectionNum}.${chapterNum}`
          });
        })
    );
  }

  private registerUpdateMetadata(server: McpServer): void {
    server.tool(
      'bitig-update-metadata',
      'Programmatically updates a chapter H1 title and/or its synopsis in book.json.',
      {
        sectionNum: z.number().int().nonnegative(),
        chapterNum: z.number().int().positive(),
        title: z.string().optional(),
        synopsis: z.string().optional(),
        configPath: z.string().optional()
      },
      ({ sectionNum, chapterNum, title, synopsis, configPath }) =>
        withToolErrorHandling(() => {
          if (title === undefined && synopsis === undefined) {
            throw new Error('At least one of "title" or "synopsis" must be provided.');
          }

          const { config, resolvedConfigPath } = this.workspace.loadConfig(configPath);
          const manager = new BookManager(config, resolvedConfigPath, noopLogger);
          manager.updateChapterMetadata(sectionNum, chapterNum, { title, synopsis });
          return jsonResult({
            updated: true,
            chapter: `${sectionNum}.${chapterNum}`,
            title,
            synopsis
          });
        })
    );
  }
}
