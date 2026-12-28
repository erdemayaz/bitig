import type { ComponentSlotConfig, PageGeometryOverride } from './layout/types';

export interface CitationRule {
  term: string;
  replacement: string;
}

export interface CitationCompiledRule {
  term: RegExp;
  replacement: string;
}

export interface SectionTitles {
  [sectionNum: string]: string;
}

export interface BookConfigData {
  title: string;
  subtitle?: string;
  author?: string;
  description?: string;
  assetsDir: string;
  distDir: string;
  outputFilename: string;
  sectionTitles?: SectionTitles;
  theme?: string;
  customThemePath?: string;
  epilogueFile?: string;
  bibliographyFile?: string;
  pdf?: boolean;
  epub?: boolean;
  paged?: boolean;
  pageSize?: 'A4' | 'A5';
  language?: string;
  citations?: CitationRule[];
  synopses?: Record<string, string>;
  isbn?: string;
  publisher?: string;
  publishDate?: string;
  copyright?: string;
  sectionHeaderStyle?: 'combined' | 'split' | 'title-only' | 'hidden';
  layout?: string;
  page?: PageGeometryOverride;
  components?: ComponentSlotConfig[];
}

export interface SpecialFiles {
  epilogue?: string;
  bibliography?: string;
}

export interface CaptureOptions {
  page?: number;
  range?: string;
  coords?: string;
  selector?: string;
  outputDir?: string;
  epubChapter?: string; // EPUB chapter capture: "sectionNum.chapterNum" format (e.g. "1.1")
}

export interface MemoryContent {
  feedback: string[];
  style: string[];
  routines: string[];
}

export interface BookMemoryData {
  global: MemoryContent;
  sections: Record<string, MemoryContent>;
  chapters: Record<string, MemoryContent>;
}

export interface ILogger {
  info(message: string): void;
  warn(message: string): void;
  error(message: string): void;
}

export const consoleLogger: ILogger = {
  info: (message: string) => console.log(message),
  warn: (message: string) => console.warn(message),
  error: (message: string) => console.error(message)
};

export const noopLogger: ILogger = {
  info: () => {},
  warn: () => {},
  error: () => {}
};
