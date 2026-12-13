import * as fs from 'fs';
import * as path from 'path';
import { BookConfig } from '../book-config';
import { CliLocale } from './cli-locale';

/**
 * Resolves the active CLI language from config, defaulting to 'en'.
 */
export function getCliLang(config?: BookConfig): string {
  return config?.language || 'en';
}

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
    console.error(CliLocale.get('cliErrorConfigNotFound', 'en', { path: configPath }));
    console.log(CliLocale.get('cliHintInitProject', 'en'));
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
    console.error(options.errorMessage || CliLocale.get('cliErrorInvalidCoords', 'en'));
    process.exit(1);
  }

  return { sectionNum, chapterNum };
}
