import { BookConfig } from '../../book-config';
import { BookCompiler } from '../../book-compiler';
import { BookManager } from '../../book-manager';
import { BookLinter } from '../../book-linter';
import { BookSearcher } from '../../book-searcher';
import { CliLocale } from '../cli-locale';
import { CliArgs } from '../types';
import { getConfigPath, loadConfig, parseCoords } from '../helpers';

/**
 * Adds a new section configuration and folder.
 */
export function handleAddSection(cliArgs: CliArgs): void {
  const sectionNum = parseInt(cliArgs.positionals[0], 10);
  if (isNaN(sectionNum)) {
    console.error(
      'Error: Please specify a valid section number, e.g.: bitig add:section 3 --title "My New Section"'
    );
    process.exit(1);
  }
  const title = cliArgs.title || `Section ${sectionNum}`;
  let config: BookConfig | undefined;
  try {
    config = loadConfig(cliArgs.config);
    const manager = new BookManager(config, getConfigPath(cliArgs.config));
    manager.addSection(sectionNum, title);
  } catch (error) {
    const err = error as Error;
    const lang = config ? config.language : 'tr';
    console.error(CliLocale.get('cliErrorFailedAddSection', lang), err.message);
    process.exit(1);
  }
}

/**
 * Adds a new chapter template.
 */
export function handleAddChapter(cliArgs: CliArgs): void {
  const target = cliArgs.positionals[0];
  if (!target) {
    console.error(
      'Error: Please specify target chapter coordinates, e.g.: bitig add:chapter 1.2 --title "My Chapter"'
    );
    process.exit(1);
  }

  const { sectionNum, chapterNum } = parseCoords(target, {
    defaultChapter: 1,
    errorMessage: 'Error: Invalid section/chapter format. Use e.g. 1.2'
  });

  const title = cliArgs.title || `Chapter ${sectionNum}.${chapterNum}`;
  let config: BookConfig | undefined;
  try {
    config = loadConfig(cliArgs.config);
    const manager = new BookManager(config, getConfigPath(cliArgs.config));
    manager.addChapter(sectionNum, chapterNum, title);
  } catch (error) {
    const err = error as Error;
    const lang = config ? config.language : 'tr';
    console.error(CliLocale.get('cliErrorFailedAddChapter', lang), err.message);
    process.exit(1);
  }
}

/**
 * Moves a chapter.
 */
export function handleMoveChapter(cliArgs: CliArgs): void {
  const from = cliArgs.positionals[0];
  const to = cliArgs.positionals[1];

  if (!from || !to) {
    console.error(
      'Error: Please specify source and target chapter coordinates, e.g.: bitig move:chapter 1.1 1.2'
    );
    process.exit(1);
  }

  const { sectionNum: fromSec, chapterNum: fromChap } = parseCoords(from);
  const { sectionNum: toSec, chapterNum: toChap } = parseCoords(to);

  let config: BookConfig | undefined;
  try {
    config = loadConfig(cliArgs.config);
    const manager = new BookManager(config, getConfigPath(cliArgs.config));
    manager.moveChapter(fromSec, fromChap, toSec, toChap);
  } catch (error) {
    const err = error as Error;
    const lang = config ? config.language : 'tr';
    console.error(CliLocale.get('cliErrorFailedMoveChapter', lang), err.message);
    process.exit(1);
  }
}

/**
 * Deletes a chapter.
 */
export function handleDeleteChapter(cliArgs: CliArgs): void {
  const target = cliArgs.positionals[0];
  if (!target) {
    console.error('Error: Please specify target chapter, e.g.: bitig delete:chapter 1.2');
    process.exit(1);
  }

  const { sectionNum, chapterNum } = parseCoords(target);

  let config: BookConfig | undefined;
  try {
    config = loadConfig(cliArgs.config);
    const manager = new BookManager(config, getConfigPath(cliArgs.config));
    manager.deleteChapter(sectionNum, chapterNum);
  } catch (error) {
    const err = error as Error;
    const lang = config ? config.language : 'tr';
    console.error(CliLocale.get('cliErrorFailedDeleteChapter', lang), err.message);
    process.exit(1);
  }
}

/**
 * Displays draft analytics and progress statistics.
 */
export function handleStats(cliArgs: CliArgs): void {
  let config: BookConfig | undefined;
  try {
    config = loadConfig(cliArgs.config);
    const compiler = new BookCompiler(config);
    compiler.scanAndLoad();

    if (!compiler.metadataGenerator) {
      console.error('Error: Failed to initialize metadata generator.');
      process.exit(1);
    }

    const lang = config.language;
    const metadata = JSON.parse(compiler.metadataGenerator.generateJSONMetadata());

    console.log(`
============================================================
${CliLocale.get('statsReportTitle', lang)}: "${metadata.book.title}"
============================================================
${CliLocale.get('statsAuthor', lang)}:             ${metadata.book.author}
${CliLocale.get('statsSubtitle', lang)}:           ${metadata.book.subtitle || 'N/A'}
${CliLocale.get('statsTheme', lang)}:              ${metadata.book.theme}

${CliLocale.get('statsDraftStats', lang)}
${CliLocale.get('statsTotalSections', lang)}:     ${metadata.stats.totalSections}
${CliLocale.get('statsTotalChapters', lang)}:     ${metadata.stats.totalChapters}
${CliLocale.get('statsTotalWords', lang)}:        ${metadata.stats.totalWords}
${CliLocale.get('statsTotalChars', lang)}:   ${metadata.stats.totalCharacters}
${CliLocale.get('statsEstReadingTime', lang, { time: metadata.stats.estimatedReadTimeMinutes })}

${CliLocale.get('statsStructureBreakdown', lang)}`);

    metadata.structure.forEach((sec: any) => {
      console.log(
        CliLocale.get('statsSectionLabel', lang, {
          num: sec.sectionNum,
          title: sec.title,
          count: sec.chaptersCount
        })
      );
      sec.chapters.forEach((chap: any) => {
        console.log(
          CliLocale.get('statsChapterLabel', lang, {
            sec: sec.sectionNum,
            chap: chap.chapterNum,
            title: chap.title,
            words: chap.wordCount
          })
        );
      });
    });
    console.log('\n============================================================');
  } catch (error) {
    const err = error as Error;
    const lang = config ? config.language : 'tr';
    console.error(CliLocale.get('cliErrorFailedLoadStats', lang), err.message);
    process.exit(1);
  }
}

/**
 * Runs diagnostics checks on the book files.
 */
export function handleCheck(cliArgs: CliArgs): void {
  let config: BookConfig | undefined;
  try {
    config = loadConfig(cliArgs.config);
    const compiler = new BookCompiler(config);
    const linter = new BookLinter(compiler);
    const lang = config.language;

    console.log(CliLocale.get('checkRunning', lang));
    const messages = linter.runAllChecks();

    if (messages.length === 0) {
      console.log(CliLocale.get('checkClean', lang));
      return;
    }

    let errors = 0;
    let warnings = 0;

    messages.forEach((msg) => {
      const badge = msg.type === 'error' ? '[ERROR]' : '[WARN]';
      if (msg.type === 'error') errors++;
      else warnings++;

      const lineInfo = msg.line ? `:${msg.line}` : '';
      console.log(`${badge} ${msg.file}${lineInfo} - ${msg.message}`);
    });

    console.log(CliLocale.get('checkFinished', lang, { errors, warnings }));
    if (errors > 0) {
      process.exit(1);
    }
  } catch (error) {
    const err = error as Error;
    const lang = config ? config.language : 'tr';
    console.error(CliLocale.get('cliErrorFailedRunCheck', lang), err.message);
    process.exit(1);
  }
}

/**
 * Keyword search across all book chapters.
 */
export function handleSearch(cliArgs: CliArgs): void {
  const query = cliArgs.positionals.join(' ');
  if (!query) {
    console.error(
      'Error: Please specify a search query, e.g.: bitig search "quantum consciousness"'
    );
    process.exit(1);
  }

  let config: BookConfig | undefined;
  try {
    config = loadConfig(cliArgs.config);
    const compiler = new BookCompiler(config);
    const searcher = new BookSearcher(compiler);
    const lang = config.language;

    console.log(CliLocale.get('searchRunning', lang, { query }));
    const results = searcher.search(query);

    if (results.length === 0) {
      console.log(CliLocale.get('searchNoMatches', lang));
      return;
    }

    console.log(CliLocale.get('searchFoundMatches', lang, { count: results.length }));
    results.forEach((res) => {
      console.log(`\n${res.file}:${res.lineNumber} [${res.chapterTitle}]`);
      console.log(`   > ${res.lineContent}`);
    });
  } catch (error) {
    const err = error as Error;
    const lang = config ? config.language : 'tr';
    console.error(CliLocale.get('cliErrorFailedSearch', lang), err.message);
    process.exit(1);
  }
}

/**
 * Programmatically updates chapter metadata.
 */
export function handleUpdateMetadata(cliArgs: CliArgs): void {
  const coords = cliArgs.positionals[0];
  if (!coords) {
    console.error(
      'Error: Please specify target chapter coordinates, e.g.: bitig update:metadata 1.1 --synopsis "My Synopsis" --title "My Title"'
    );
    process.exit(1);
  }

  const { sectionNum, chapterNum } = parseCoords(coords, {
    defaultChapter: 1,
    errorMessage: 'Error: Invalid section/chapter coordinates format. Use format X.Y'
  });

  if (cliArgs.synopsis === undefined && cliArgs.title === undefined) {
    console.error('Error: Please specify at least one of --title or --synopsis options to update.');
    process.exit(1);
  }

  let config: BookConfig | undefined;
  try {
    config = loadConfig(cliArgs.config);
    const manager = new BookManager(config, getConfigPath(cliArgs.config));
    manager.updateChapterMetadata(sectionNum, chapterNum, {
      title: cliArgs.title,
      synopsis: cliArgs.synopsis
    });
  } catch (error) {
    const err = error as Error;
    console.error(`Error: Failed to update metadata: ${err.message}`);
    process.exit(1);
  }
}
