import * as fs from 'fs';
import * as path from 'path';
import { BookConfig } from '../book-config';
import { BitigError } from '../errors';

/**
 * Resolves and validates file paths and BookConfig instances within a confined root directory.
 * Prevents path traversal outside the allowed workspace root (essential in HTTP host mode).
 */
export class WorkspaceResolver {
  public readonly rootDir: string;

  constructor(rootDir: string = process.cwd()) {
    this.rootDir = path.resolve(rootDir);
  }

  /**
   * Resolves a target path relative to rootDir and ensures it does not escape rootDir.
   * Throws an error if the resolved path attempts directory traversal outside rootDir.
   */
  public resolvePath(targetPath: string): string {
    const resolved = path.isAbsolute(targetPath)
      ? path.resolve(targetPath)
      : path.resolve(this.rootDir, targetPath);

    const relative = path.relative(this.rootDir, resolved);
    if (relative.startsWith('..') || path.isAbsolute(relative)) {
      throw new BitigError(
        'ACCESS_DENIED',
        `Access denied: Path "${targetPath}" resolves outside workspace root "${this.rootDir}".`,
        { targetPath, rootDir: this.rootDir }
      );
    }

    return resolved;
  }

  /**
   * Resolves the book configuration path (defaults to <rootDir>/book.json).
   */
  public resolveConfigPath(configPath?: string): string {
    return this.resolvePath(configPath || 'book.json');
  }

  /**
   * Loads BookConfig safely from the resolved configuration path.
   */
  public loadConfig(configPath?: string): { config: BookConfig; resolvedConfigPath: string } {
    const resolvedConfigPath = this.resolveConfigPath(configPath);
    if (!fs.existsSync(resolvedConfigPath)) {
      throw new BitigError(
        'CONFIG_NOT_FOUND',
        `Configuration file not found at: ${resolvedConfigPath}. Run bitig_init first.`,
        { configPath: resolvedConfigPath }
      );
    }

    const config = BookConfig.loadFromFile(resolvedConfigPath);
    return { config, resolvedConfigPath };
  }

  /**
   * Resolves the project root directory associated with a loaded BookConfig.
   */
  public resolveProjectDir(config: BookConfig): string {
    return path.dirname(config.assetsDir);
  }
}
