export type BitigErrorCode =
  | 'CONFIG_NOT_FOUND'
  | 'CONFIG_INVALID'
  | 'CONFIG_ALREADY_EXISTS'
  | 'ACCESS_DENIED'
  | 'ASSETS_NOT_FOUND'
  | 'SECTION_NOT_FOUND'
  | 'CHAPTER_NOT_FOUND'
  | 'CHAPTER_ALREADY_EXISTS'
  | 'INVALID_COORDINATES'
  | 'THEME_NOT_FOUND'
  | 'NOT_INITIALIZED'
  | 'PDF_COMPILE_FAILED'
  | 'CAPTURE_FAILED'
  | 'SELECTOR_NOT_FOUND'
  | 'GUIDELINES_ALREADY_EXIST'
  | 'GUIDELINES_NOT_FOUND'
  | 'INVALID_GUIDELINES'
  | 'INVALID_DIAGNOSTICS'
  | 'INVALID_MEMORY_SCOPE'
  | 'INVALID_INPUT'
  | 'UNSUPPORTED_TRANSPORT';

/**
 * Structured SDK error with a machine-readable error code and optional details.
 */
export class BitigError extends Error {
  public readonly code: BitigErrorCode;
  public readonly details?: Record<string, unknown>;

  constructor(code: BitigErrorCode, message: string, details?: Record<string, unknown>) {
    super(message);
    this.name = new.target.name;
    this.code = code;
    this.details = details;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
