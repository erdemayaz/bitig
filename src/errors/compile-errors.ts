import { BitigError } from './base-error';

/**
 * Thrown when a custom CSS theme file cannot be found.
 */
export class ThemeNotFoundError extends BitigError {
  constructor(cssPath: string, message?: string) {
    super('THEME_NOT_FOUND', message ?? `Custom CSS file not found at: ${cssPath}`, { cssPath });
  }
}

/**
 * Thrown when an operation is invoked before required initialization (e.g. scanAndLoad).
 */
export class NotInitializedError extends BitigError {
  constructor(message: string, details?: Record<string, unknown>) {
    super('NOT_INITIALIZED', message, details);
  }
}

/**
 * Thrown when PDF compilation via Puppeteer fails.
 */
export class PdfCompileFailedError extends BitigError {
  constructor(reason: string, message?: string, details?: Record<string, unknown>) {
    super(
      'PDF_COMPILE_FAILED',
      message ?? `Failed to compile PDF via Puppeteer: ${reason}`,
      details
    );
  }
}
