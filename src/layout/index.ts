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
