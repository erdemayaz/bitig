import { BitigError } from './base-error';

/**
 * Thrown when the configured assets directory does not exist.
 */
export class AssetsNotFoundError extends BitigError {
  constructor(assetsDir: string, message?: string) {
    super('ASSETS_NOT_FOUND', message ?? `Assets directory not found: ${assetsDir}`, {
      assetsDir
    });
  }
}

/**
 * Thrown when a requested book section cannot be found.
 */
export class SectionNotFoundError extends BitigError {
  constructor(sectionNum: number, message?: string, details?: Record<string, unknown>) {
    super('SECTION_NOT_FOUND', message ?? `Section ${sectionNum} not found.`, {
      sectionNum,
      ...details
    });
  }
}

/**
 * Thrown when a requested chapter file or coordinates cannot be found.
 */
export class ChapterNotFoundError extends BitigError {
  constructor(
    target: string | { sectionNum: number; chapterNum: number },
    message?: string,
    details?: Record<string, unknown>
  ) {
    if (typeof target === 'string') {
      super('CHAPTER_NOT_FOUND', message ?? `Chapter file not found: ${target}`, {
        filePath: target,
        ...details
      });
    } else {
      super(
        'CHAPTER_NOT_FOUND',
        message ?? `Target chapter ${target.sectionNum}.${target.chapterNum} not found.`,
        {
          sectionNum: target.sectionNum,
          chapterNum: target.chapterNum,
          ...details
        }
      );
    }
  }
}

/**
 * Thrown when creating or moving a chapter to a path that already exists.
 */
export class ChapterAlreadyExistsError extends BitigError {
  constructor(filePath: string, message?: string) {
    super('CHAPTER_ALREADY_EXISTS', message ?? `Chapter file already exists at: ${filePath}`, {
      filePath
    });
  }
}

/**
 * Thrown when chapter or section coordinates are malformed.
 */
export class InvalidCoordinatesError extends BitigError {
  constructor(coords: string, message?: string) {
    super('INVALID_COORDINATES', message ?? `Invalid coordinates: "${coords}".`, { coords });
  }
}
