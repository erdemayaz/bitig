import { ConfigInvalidError } from '../errors';
import type { IBookComponent } from './book-component';
import {
  AbstractComponent,
  AppendixComponent,
  BibliographyComponent,
  ContentComponent,
  CopyrightComponent,
  CoverComponent,
  DedicationComponent,
  EpilogueComponent,
  PrefaceComponent,
  TocComponent
} from './components';
import type { BookComponentType, ComponentSlotConfig } from './types';

export type BookComponentCreator<
  TOptions extends Record<string, unknown> = Record<string, unknown>
> = (options?: TOptions) => IBookComponent;

/**
 * Factory contract for creating BookComponent instances from slot configurations.
 */
export interface IBookComponentFactory {
  register<TOptions extends Record<string, unknown>>(
    type: BookComponentType,
    creator: BookComponentCreator<TOptions>
  ): void;
  has(type: BookComponentType): boolean;
  create(slot: ComponentSlotConfig): IBookComponent | null;
}

/**
 * Open/Closed factory mapping BookComponentType identifiers to component constructors.
 */
export class BookComponentFactory implements IBookComponentFactory {
  private readonly creators = new Map<BookComponentType, BookComponentCreator>();

  constructor(registerBuiltins: boolean = true) {
    if (registerBuiltins) {
      this.register('cover', (opts) => new CoverComponent(opts));
      this.register('copyright', (opts) => new CopyrightComponent(opts));
      this.register('dedication', (opts) => new DedicationComponent(opts));
      this.register('abstract', (opts) => new AbstractComponent(opts));
      this.register('preface', (opts) => new PrefaceComponent(opts));
      this.register('toc', (opts) => new TocComponent(opts));
      this.register('content', (opts) => new ContentComponent(opts));
      this.register('appendix', (opts) => new AppendixComponent(opts));
      this.register('epilogue', (opts) => new EpilogueComponent(opts));
      this.register('bibliography', (opts) => new BibliographyComponent(opts));
    }
  }

  public register<TOptions extends Record<string, unknown>>(
    type: BookComponentType,
    creator: BookComponentCreator<TOptions>
  ): void {
    this.creators.set(type, creator as BookComponentCreator);
  }

  public has(type: BookComponentType): boolean {
    return this.creators.has(type);
  }

  public create(slot: ComponentSlotConfig): IBookComponent | null {
    if (slot.enabled === false) {
      return null;
    }

    const creator = this.creators.get(slot.type);
    if (!creator) {
      throw new ConfigInvalidError(
        `Layout Error: No component registered for type "${slot.type}".`
      );
    }

    return creator(slot.options);
  }
}
