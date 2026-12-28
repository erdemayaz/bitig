import * as fs from 'fs';
import * as path from 'path';
import { BOOK_COMPONENT_TYPES, ComponentSlotConfig, PageGeometryOverride } from './layout/types';
import { BookConfigData, CitationRule, CitationCompiledRule, SectionTitles } from './types';
import { ConfigInvalidError, ConfigNotFoundError } from './errors';

export class BookConfig {
  public title: string;
  public subtitle: string;
  public author: string;
  public description: string;
  public assetsDir: string;
  public distDir: string;
  public outputFilename: string;
  public sectionTitles: SectionTitles;
  public theme: string;
  public customThemePath: string;
  public pdf: boolean;
  public epub: boolean;
  public paged: boolean;
  public pageSize: 'A4' | 'A5';
  public language: string;
  public citations: CitationRule[];
  public isbn: string;
  public publisher: string;
  public publishDate: string;
  public copyright: string;
  public sectionHeaderStyle: 'combined' | 'split' | 'title-only' | 'hidden';
  public layout?: string;
  public page?: PageGeometryOverride;
  public components?: ComponentSlotConfig[];
  public readonly explicitTheme?: string;
  public readonly explicitPageSize?: 'A4' | 'A5';
  public rawConfig: BookConfigData;

  constructor(configData: Partial<BookConfigData> = {}) {
    this.title = configData.title || 'Untitled Book';
    this.subtitle = configData.subtitle || '';
    this.author = configData.author || 'Anonymous';
    this.description = configData.description || '';
    this.assetsDir = configData.assetsDir || './assets';
    this.distDir = configData.distDir || './dist';
    this.outputFilename = configData.outputFilename || 'book.md';
    this.sectionTitles = configData.sectionTitles || {};
    this.theme = configData.theme || 'serif';
    this.customThemePath = configData.customThemePath || '';
    this.pdf = configData.pdf !== false; // defaults to true
    this.epub = configData.epub ?? false; // defaults to false (opt-in)
    this.paged = configData.paged !== false; // defaults to true
    this.pageSize =
      typeof configData.pageSize === 'string' && configData.pageSize.toUpperCase() === 'A5'
        ? 'A5'
        : 'A4';
    this.language = configData.language || 'tr';
    this.citations = configData.citations || [];
    this.isbn = configData.isbn || '';
    this.publisher = configData.publisher || '';
    this.publishDate = configData.publishDate || '';
    this.copyright = configData.copyright || '';
    this.sectionHeaderStyle = configData.sectionHeaderStyle || 'combined';
    this.layout = configData.layout;
    this.page = configData.page;
    this.components = configData.components;
    this.explicitTheme = configData.theme;
    this.explicitPageSize =
      typeof configData.pageSize === 'string' && configData.pageSize.toUpperCase() === 'A5'
        ? 'A5'
        : configData.pageSize !== undefined
          ? 'A4'
          : undefined;

    this.rawConfig = {
      title: this.title,
      subtitle: this.subtitle,
      author: this.author,
      description: this.description,
      assetsDir: this.assetsDir,
      distDir: this.distDir,
      outputFilename: this.outputFilename,
      sectionTitles: this.sectionTitles,
      theme: this.theme,
      customThemePath: this.customThemePath,
      pdf: this.pdf,
      epub: this.epub,
      paged: this.paged,
      pageSize: this.pageSize,
      language: this.language,
      citations: this.citations,
      isbn: this.isbn,
      publisher: this.publisher,
      publishDate: this.publishDate,
      copyright: this.copyright,
      sectionHeaderStyle: this.sectionHeaderStyle,
      ...configData
    };
  }

  /**
   * Loads a configuration from a JSON file.
   * @param configPath
   * @returns BookConfig
   */
  public static loadFromFile(configPath: string): BookConfig {
    if (!fs.existsSync(configPath)) {
      throw new ConfigNotFoundError(configPath);
    }

    try {
      const absolutePath = path.resolve(configPath);
      const fileContent = fs.readFileSync(absolutePath, 'utf8');
      const configData = JSON.parse(fileContent) as BookConfigData;

      const configDir = path.dirname(absolutePath);
      if (configData.assetsDir) {
        configData.assetsDir = path.resolve(configDir, configData.assetsDir);
      }
      if (configData.distDir) {
        configData.distDir = path.resolve(configDir, configData.distDir);
      }
      if (configData.customThemePath) {
        configData.customThemePath = path.resolve(configDir, configData.customThemePath);
      }

      const config = new BookConfig(configData);
      config.validate();
      return config;
    } catch (error) {
      const err = error as Error;
      throw new ConfigInvalidError(`Failed to load config from ${configPath}: ${err.message}`, {
        configPath
      });
    }
  }

  /**
   * Validates the configuration parameters.
   * @returns boolean
   */
  public validate(): boolean {
    if (!this.title || typeof this.title !== 'string') {
      throw new ConfigInvalidError('Config Error: "title" is required and must be a string.');
    }
    if (!this.assetsDir || typeof this.assetsDir !== 'string') {
      throw new ConfigInvalidError('Config Error: "assetsDir" is required.');
    }
    if (!this.distDir || typeof this.distDir !== 'string') {
      throw new ConfigInvalidError('Config Error: "distDir" is required.');
    }
    if (!this.outputFilename || typeof this.outputFilename !== 'string') {
      throw new ConfigInvalidError('Config Error: "outputFilename" must be a valid string.');
    }
    if (this.language && typeof this.language !== 'string') {
      throw new ConfigInvalidError('Config Error: "language" must be a valid string.');
    }
    if (this.isbn && typeof this.isbn !== 'string') {
      throw new ConfigInvalidError('Config Error: "isbn" must be a valid string.');
    }
    if (this.publisher && typeof this.publisher !== 'string') {
      throw new ConfigInvalidError('Config Error: "publisher" must be a valid string.');
    }
    if (this.publishDate && typeof this.publishDate !== 'string') {
      throw new ConfigInvalidError('Config Error: "publishDate" must be a valid string.');
    }
    if (this.copyright && typeof this.copyright !== 'string') {
      throw new ConfigInvalidError('Config Error: "copyright" must be a valid string.');
    }
    if (
      this.sectionHeaderStyle &&
      !['combined', 'split', 'title-only', 'hidden'].includes(this.sectionHeaderStyle)
    ) {
      throw new ConfigInvalidError(
        'Config Error: "sectionHeaderStyle" must be one of: combined, split, title-only, hidden.'
      );
    }
    this.validateLayoutOptions();
    return true;
  }

  private validateLayoutOptions(): void {
    if (this.layout !== undefined && (typeof this.layout !== 'string' || !this.layout.trim())) {
      throw new ConfigInvalidError('Config Error: "layout" must be a non-empty string.');
    }
    if (this.page !== undefined) {
      if (typeof this.page !== 'object' || this.page === null || Array.isArray(this.page)) {
        throw new ConfigInvalidError('Config Error: "page" must be an object.');
      }
      if (this.page.size !== undefined && !['A4', 'A5', 'Letter'].includes(this.page.size)) {
        throw new ConfigInvalidError('Config Error: "page.size" must be one of: A4, A5, Letter.');
      }
      if (this.page.columns !== undefined && this.page.columns !== 1 && this.page.columns !== 2) {
        throw new ConfigInvalidError('Config Error: "page.columns" must be 1 or 2.');
      }
      if (
        this.page.pageNumbering !== undefined &&
        !['decimal', 'roman', 'none'].includes(this.page.pageNumbering)
      ) {
        throw new ConfigInvalidError(
          'Config Error: "page.pageNumbering" must be one of: decimal, roman, none.'
        );
      }
    }
    if (this.components !== undefined) {
      if (!Array.isArray(this.components)) {
        throw new ConfigInvalidError('Config Error: "components" must be an array.');
      }
      for (const slot of this.components) {
        if (!slot || typeof slot !== 'object' || !BOOK_COMPONENT_TYPES.includes(slot.type)) {
          throw new ConfigInvalidError(
            `Config Error: each component slot must have a valid "type" (${BOOK_COMPONENT_TYPES.join(', ')}).`
          );
        }
      }
    }
  }

  /**
   * Converts citation configuration definitions to active RegExp rules.
   * @returns CitationCompiledRule[]
   */
  public getCitationRules(): CitationCompiledRule[] {
    if (!Array.isArray(this.citations)) return [];

    return this.citations
      .map((rule): CitationCompiledRule | null => {
        const termPattern = rule.term;
        if (typeof termPattern === 'string') {
          const escaped = termPattern.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
          return {
            term: new RegExp(escaped, 'g'),
            replacement: rule.replacement
          };
        }
        return null;
      })
      .filter((rule): rule is CitationCompiledRule => rule !== null);
  }
}
