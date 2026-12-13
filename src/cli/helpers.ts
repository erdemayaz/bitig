import * as fs from 'fs';
import * as path from 'path';
import { BookConfig } from '../book-config';

/**
 * Resolves the book.json configuration path.
 */
export function getConfigPath(configArg?: string): string {
  const currentDir = process.cwd();
  return configArg ? path.resolve(configArg) : path.join(currentDir, 'book.json');
}

/**
 * Loads book.json safely or exits with an error message.
 */
export function loadConfig(configArg?: string): BookConfig {
  const configPath = getConfigPath(configArg);
  if (!fs.existsSync(configPath)) {
    console.error(`Error: Configuration file not found at: ${configPath}`);
    console.log('Use "bitig init" to initialize a new project.');
    process.exit(1);
  }
  return BookConfig.loadFromFile(configPath);
}

/**
 * Parses "section.chapter" coordinate strings (e.g. "1.2") into numbers.
 */
export function parseCoords(
  raw: string,
  options: { defaultChapter?: number; errorMessage?: string } = {}
): { sectionNum: number; chapterNum: number } {
  const parts = raw.split('.');
  const sectionNum = parseInt(parts[0], 10);
  const chapterNum =
    parts.length > 1
      ? parseInt(parts[1], 10)
      : options.defaultChapter !== undefined
        ? options.defaultChapter
        : NaN;

  if (isNaN(sectionNum) || isNaN(chapterNum)) {
    console.error(options.errorMessage || 'Error: Invalid coordinates format. Use format X.Y');
    process.exit(1);
  }

  return { sectionNum, chapterNum };
}
