import { BitigError } from './base-error';

/**
 * Thrown when initializing quality guidelines that already exist.
 */
export class GuidelinesAlreadyExistError extends BitigError {
  constructor(guidelinesPath: string, message?: string) {
    super(
      'GUIDELINES_ALREADY_EXIST',
      message ?? `Quality guidelines already exist at ${guidelinesPath}`,
      { guidelinesPath }
    );
  }
}

/**
 * Thrown when quality guidelines have not been initialized yet.
 */
export class GuidelinesNotFoundError extends BitigError {
  constructor(
    message = 'Quality guidelines not found. Initialize quality guidelines first.',
    details?: Record<string, unknown>
  ) {
    super('GUIDELINES_NOT_FOUND', message, details);
  }
}

/**
 * Thrown when a quality guidelines template file is missing, unreadable, or invalid.
 */
export class InvalidGuidelinesError extends BitigError {
  constructor(message: string, details?: Record<string, unknown>) {
    super('INVALID_GUIDELINES', message, details);
  }
}

/**
 * Thrown when an unsupported memory scope string is provided.
 */
export class InvalidMemoryScopeError extends BitigError {
  constructor(scope: string, message?: string) {
    super(
      'INVALID_MEMORY_SCOPE',
      message ??
        `Invalid memory scope: "${scope}". Supported: 'global', 'sectionNum', 'section:sectionNum', 'sectionNum.chapterNum', 'chapter:sectionNum.chapterNum'`,
      { scope }
    );
  }
}

/**
 * Thrown when an SDK method receives invalid input arguments.
 */
export class InvalidInputError extends BitigError {
  constructor(message: string, details?: Record<string, unknown>) {
    super('INVALID_INPUT', message, details);
  }
}

/**
 * Thrown when an unsupported MCP transport type is requested.
 */
export class UnsupportedTransportError extends BitigError {
  constructor(transport: string, message?: string) {
    super(
      'UNSUPPORTED_TRANSPORT',
      message ?? `Unsupported MCP transport "${transport}". Use "stdio" or "http".`,
      { transport }
    );
  }
}
