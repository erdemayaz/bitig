import { BitigError } from './base-error';

/**
 * Thrown when a book configuration file cannot be found at the expected path.
 */
export class ConfigNotFoundError extends BitigError {
  constructor(configPath: string, message?: string) {
    super('CONFIG_NOT_FOUND', message ?? `Configuration file not found at: ${configPath}`, {
      configPath
    });
  }
}

/**
 * Thrown when a book configuration fails schema or value validation.
 */
export class ConfigInvalidError extends BitigError {
  constructor(message: string, details?: Record<string, unknown>) {
    super('CONFIG_INVALID', message, details);
  }
}

/**
 * Thrown when initializing a project where book.json already exists.
 */
export class ConfigAlreadyExistsError extends BitigError {
  constructor(configPath: string, message?: string) {
    super('CONFIG_ALREADY_EXISTS', message ?? `A book.json file already exists at: ${configPath}`, {
      configPath
    });
  }
}

/**
 * Thrown when a path resolves outside the allowed workspace root.
 */
export class AccessDeniedError extends BitigError {
  constructor(message: string, details?: Record<string, unknown>) {
    super('ACCESS_DENIED', message, details);
  }
}
