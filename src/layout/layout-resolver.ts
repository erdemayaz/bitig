import type { BookConfig } from '../book-config';
import { ConfigInvalidError } from '../errors';
import type { IBookComponent } from './book-component';
import { BookComponentFactory, type IBookComponentFactory } from './book-component.factory';
import { LayoutProfileRegistry, type ILayoutProfileRegistry } from './layout-profile.registry';
import { DEFAULT_LAYOUT_PROFILE_ID } from './profiles';
import type { LayoutProfile, PageGeometry } from './types';

export interface ResolvedLayout {
  readonly profile: LayoutProfile;
  readonly theme: string;
  readonly geometry: PageGeometry;
  readonly components: readonly IBookComponent[];
}

/**
 * Resolves a BookConfig into a concrete LayoutProfile, merged PageGeometry,
 * theme, and ordered IBookComponent pipeline.
 */
export class LayoutResolver {
  private readonly registry: ILayoutProfileRegistry;
  private readonly factory: IBookComponentFactory;

  constructor(
    registry: ILayoutProfileRegistry = new LayoutProfileRegistry(),
    factory: IBookComponentFactory = new BookComponentFactory()
  ) {
    this.registry = registry;
    this.factory = factory;
  }

  public resolve(config: BookConfig): ResolvedLayout {
    const profileId = config.layout || DEFAULT_LAYOUT_PROFILE_ID;
    const profile = this.registry.get(profileId);
    if (!profile) {
      const available = this.registry
        .list()
        .map((p) => p.id)
        .join(', ');
      throw new ConfigInvalidError(
        `Config Error: Unknown layout profile "${profileId}". Available layouts: ${available}.`
      );
    }

    const geometry = this.mergeGeometry(profile.geometry, config);
    const theme = config.explicitTheme || profile.defaultTheme;
    const slots = config.components ?? profile.components;

    const components = slots
      .map((slot) => this.factory.create(slot))
      .filter((component): component is IBookComponent => component !== null);

    return {
      profile,
      theme,
      geometry,
      components
    };
  }

  private mergeGeometry(base: PageGeometry, config: BookConfig): PageGeometry {
    const legacySize = config.explicitPageSize;
    const pageOverride = config.page;

    return {
      size: pageOverride?.size ?? legacySize ?? base.size,
      margins: {
        top: pageOverride?.margins?.top ?? base.margins.top,
        right: pageOverride?.margins?.right ?? base.margins.right,
        bottom: pageOverride?.margins?.bottom ?? base.margins.bottom,
        left: pageOverride?.margins?.left ?? base.margins.left
      },
      columns: pageOverride?.columns ?? base.columns,
      pageNumbering: pageOverride?.pageNumbering ?? base.pageNumbering
    };
  }
}
