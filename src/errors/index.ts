export { BitigError } from './base-error';
export type { BitigErrorCode } from './base-error';

export {
  ConfigNotFoundError,
  ConfigInvalidError,
  ConfigAlreadyExistsError,
  AccessDeniedError
} from './config-errors';

export {
  AssetsNotFoundError,
  SectionNotFoundError,
  ChapterNotFoundError,
  ChapterAlreadyExistsError,
  InvalidCoordinatesError
} from './content-errors';

export { ThemeNotFoundError, NotInitializedError, PdfCompileFailedError } from './compile-errors';

export {
  CaptureFailedError,
  SelectorNotFoundError,
  InvalidDiagnosticsError
} from './capture-errors';

export {
  GuidelinesAlreadyExistError,
  GuidelinesNotFoundError,
  InvalidGuidelinesError,
  InvalidMemoryScopeError,
  InvalidInputError,
  UnsupportedTransportError
} from './project-errors';
