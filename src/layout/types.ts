import type { BookConfig } from '../book-config';
import type { Section } from '../section';

export type PageSize = 'A4' | 'A5' | 'Letter';

export type PageNumberingStyle = 'decimal' | 'roman' | 'none';

export interface PageMargins {
  top: string;
  right: string;
  bottom: string;
  left: string;
}

export interface PageGeometry {
  size: PageSize;
  margins: PageMargins;
  columns?: 1 | 2;
  pageNumbering?: PageNumberingStyle;
}

export interface PageGeometryOverride {
  size?: PageSize;
  margins?: Partial<PageMargins>;
  columns?: 1 | 2;
  pageNumbering?: PageNumberingStyle;
}

export type BookComponentType =
  | 'cover'
  | 'copyright'
  | 'dedication'
  | 'abstract'
  | 'preface'
  | 'toc'
  | 'content'
  | 'appendix'
  | 'epilogue'
  | 'bibliography';

export const BOOK_COMPONENT_TYPES: readonly BookComponentType[] = [
  'cover',
  'copyright',
  'dedication',
  'abstract',
  'preface',
  'toc',
  'content',
  'appendix',
  'epilogue',
  'bibliography'
];

export interface ComponentSlotConfig<
  TOptions extends Record<string, unknown> = Record<string, unknown>
> {
  type: BookComponentType;
  enabled?: boolean;
  options?: TOptions;
}

export interface LayoutProfile {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly defaultTheme: string;
  readonly geometry: PageGeometry;
  readonly components: readonly ComponentSlotConfig[];
}

export interface ComponentRenderContext {
  readonly config: BookConfig;
  readonly sections: readonly Section[];
  readonly specialDocs: ReadonlyMap<string, string>;
  readonly language: string;
  readonly geometry: PageGeometry;
}
