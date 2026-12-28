export * from './types';
export {
  BitigError,
  ConfigNotFoundError,
  ConfigInvalidError,
  ConfigAlreadyExistsError,
  AccessDeniedError,
  AssetsNotFoundError,
  SectionNotFoundError,
  ChapterNotFoundError,
  ChapterAlreadyExistsError,
  InvalidCoordinatesError,
  ThemeNotFoundError,
  NotInitializedError,
  PdfCompileFailedError,
  CaptureFailedError,
  SelectorNotFoundError,
  InvalidDiagnosticsError,
  GuidelinesAlreadyExistError,
  GuidelinesNotFoundError,
  InvalidGuidelinesError,
  InvalidMemoryScopeError,
  InvalidInputError,
  UnsupportedTransportError
} from './errors';
export type { BitigErrorCode } from './errors';
export { BookConfig } from './book-config';
export { Chapter } from './chapter';
export { Section } from './section';
export { TextProcessor } from './text-processor';
export { TOCGenerator } from './toc-generator';
export { StyleManager } from './style-manager';
export { AgentMetadataGenerator } from './agent-metadata-generator';
export { PdfCompiler } from './pdf-compiler';
export { EpubCompiler } from './epub-compiler';
export { BookCompiler } from './book-compiler';
export { BookManager } from './book-manager';
export type { InitProjectOptions } from './book-manager';
export { BookLinter } from './book-linter';
export type { LintMessage } from './book-linter';
export { ContextPackager } from './context-packager';
export { BookSearcher } from './book-searcher';
export type { SearchResult } from './book-searcher';
export { Locale } from './locale';
export { CaptureManager } from './capture-manager';
export { MemoryManager } from './memory-manager';
export { DiagnosticsManager } from './diagnostics-manager';
export type { DiagnosticResult, QualityGuidelines } from './diagnostics-manager';
export { DevServer } from './dev-server';
export {
  BookComponent,
  BookComponentFactory,
  BUILTIN_LAYOUT_PROFILES,
  BOOK_COMPONENT_TYPES,
  DEFAULT_LAYOUT_PROFILE_ID,
  LayoutProfileRegistry,
  LayoutResolver,
  AbstractComponent,
  AppendixComponent,
  BibliographyComponent,
  ContentComponent,
  CopyrightComponent,
  CoverComponent,
  DedicationComponent,
  EpilogueComponent,
  MarkdownDocComponent,
  PrefaceComponent,
  TocComponent,
  type BookComponentCreator,
  type IBookComponentFactory,
  type ILayoutProfileRegistry,
  type ResolvedLayout,
  type AbstractComponentOptions,
  type AppendixComponentOptions,
  type BibliographyComponentOptions,
  type ContentComponentOptions,
  type CopyrightComponentOptions,
  type CoverComponentOptions,
  type CoverVariant,
  type DedicationComponentOptions,
  type EpilogueComponentOptions,
  type MarkdownDocComponentOptions,
  type PrefaceComponentOptions,
  type TocComponentOptions,
  type IBookComponent,
  type BookComponentType,
  type ComponentRenderContext,
  type ComponentSlotConfig,
  type LayoutProfile,
  type PageGeometry,
  type PageGeometryOverride,
  type PageMargins,
  type PageNumberingStyle,
  type PageSize
} from './layout';
