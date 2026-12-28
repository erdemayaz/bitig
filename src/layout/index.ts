export { BookComponent, type IBookComponent } from './book-component';
export {
  BookComponentFactory,
  type BookComponentCreator,
  type IBookComponentFactory
} from './book-component.factory';
export { LayoutProfileRegistry, type ILayoutProfileRegistry } from './layout-profile.registry';
export { LayoutResolver, type ResolvedLayout } from './layout-resolver';
export { BUILTIN_LAYOUT_PROFILES, DEFAULT_LAYOUT_PROFILE_ID } from './profiles';
export {
  BibliographyComponent,
  ContentComponent,
  CopyrightComponent,
  CoverComponent,
  EpilogueComponent,
  MarkdownDocComponent,
  TocComponent,
  type BibliographyComponentOptions,
  type ContentComponentOptions,
  type CopyrightComponentOptions,
  type CoverComponentOptions,
  type EpilogueComponentOptions,
  type MarkdownDocComponentOptions,
  type TocComponentOptions
} from './components';
export {
  BOOK_COMPONENT_TYPES,
  type BookComponentType,
  type ComponentRenderContext,
  type ComponentSlotConfig,
  type LayoutProfile,
  type PageGeometry,
  type PageGeometryOverride,
  type PageMargins,
  type PageNumberingStyle,
  type PageSize
} from './types';
