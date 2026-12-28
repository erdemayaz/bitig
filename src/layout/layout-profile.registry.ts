import { BUILTIN_LAYOUT_PROFILES } from './profiles';
import type { LayoutProfile } from './types';

/**
 * Registry contract for discovering and extending layout profiles.
 */
export interface ILayoutProfileRegistry {
  register(profile: LayoutProfile): void;
  has(id: string): boolean;
  get(id: string): LayoutProfile | undefined;
  list(): readonly LayoutProfile[];
}

/**
 * Stores built-in and custom LayoutProfile definitions.
 */
export class LayoutProfileRegistry implements ILayoutProfileRegistry {
  private readonly profiles = new Map<string, LayoutProfile>();

  constructor(registerBuiltins: boolean = true) {
    if (registerBuiltins) {
      for (const profile of BUILTIN_LAYOUT_PROFILES) {
        this.register(profile);
      }
    }
  }

  public register(profile: LayoutProfile): void {
    this.profiles.set(profile.id, profile);
  }

  public has(id: string): boolean {
    return this.profiles.has(id);
  }

  public get(id: string): LayoutProfile | undefined {
    return this.profiles.get(id);
  }

  public list(): readonly LayoutProfile[] {
    return Array.from(this.profiles.values());
  }
}
