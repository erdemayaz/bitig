import { BitigError } from './base-error';

/**
 * Thrown when visual screenshot capture fails.
 */
export class CaptureFailedError extends BitigError {
  constructor(message: string, details?: Record<string, unknown>) {
    super('CAPTURE_FAILED', message, details);
  }
}

/**
 * Thrown when a CSS selector is not found during visual capture.
 */
export class SelectorNotFoundError extends BitigError {
  constructor(selector: string, message?: string) {
    super('SELECTOR_NOT_FOUND', message ?? `Element not found for selector: ${selector}`, {
      selector
    });
  }
}

/**
 * Thrown when diagnostic input files or scores are missing or invalid.
 */
export class InvalidDiagnosticsError extends BitigError {
  constructor(message: string, details?: Record<string, unknown>) {
    super('INVALID_DIAGNOSTICS', message, details);
  }
}
