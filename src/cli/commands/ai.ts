import * as path from 'path';
import { BookConfig } from '../../book-config';
import { BookCompiler } from '../../book-compiler';
import { ContextPackager } from '../../context-packager';
import { MemoryManager } from '../../memory-manager';
import { DiagnosticsManager } from '../../diagnostics-manager';
import { CliLocale } from '../cli-locale';
import { CliArgs } from '../types';
import { getCliLang, loadConfig, parseCoords } from '../helpers';

/**
 * Packages RAG context prompt.
 */
export function handleContext(cliArgs: CliArgs): void {
  const target = cliArgs.positionals[0] || cliArgs.target;
  if (!target) {
    console.error(CliLocale.get('cliErrorMissingContextCoords', 'en'));
    process.exit(1);
  }

  const { sectionNum, chapterNum } = parseCoords(target, {
    errorMessage: CliLocale.get('cliErrorInvalidSectionChapterFormat', 'en')
  });

  let config: BookConfig | undefined;
  try {
    config = loadConfig(cliArgs.config);
    const compiler = new BookCompiler(config);
    const packager = new ContextPackager(compiler);

    console.log(CliLocale.get('buildScanning', config.language));

    let activeMemoryLayers = ['global', 'section', 'chapter'];
    if (cliArgs.memory !== undefined) {
      const memoryArg = cliArgs.memory.trim().toLowerCase();
      if (memoryArg === 'none') {
        activeMemoryLayers = [];
      } else {
        activeMemoryLayers = memoryArg
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      }
    }

    const pack = packager.packageContextFor(sectionNum, chapterNum, activeMemoryLayers);
    console.log('\n' + pack);
  } catch (error) {
    const err = error as Error;
    const lang = getCliLang(config);
    console.error(CliLocale.get('cliErrorFailedPackageContext', lang), err.message);
    process.exit(1);
  }
}

/**
 * Updates the persistent AI agent memory and feedback log.
 */
export function handleLearn(cliArgs: CliArgs): void {
  const scope = cliArgs.positionals[0];
  if (!scope) {
    console.error(CliLocale.get('cliErrorMissingLearnScope', 'en'));
    process.exit(1);
  }

  const { feedback, style, routine, clear } = cliArgs;

  if (!feedback && !style && !routine && !clear) {
    console.error(CliLocale.get('cliErrorMissingLearnAction', 'en'));
    process.exit(1);
  }

  let config: BookConfig | undefined;
  try {
    config = loadConfig(cliArgs.config);
    const projectDir = path.dirname(config.assetsDir);
    const memoryPath = path.join(projectDir, 'memory.json');
    const memoryManager = new MemoryManager(memoryPath);

    if (clear) {
      memoryManager.clear(scope);
      console.log(CliLocale.get('cliMemoryCleared', getCliLang(config), { scope }));
    } else {
      memoryManager.learn(scope, { feedback, style, routine });
      console.log(CliLocale.get('cliMemoryLearned', getCliLang(config), { scope }));
    }
  } catch (error) {
    const err = error as Error;
    console.error(
      CliLocale.get('cliErrorFailedUpdateMemory', getCliLang(config), { error: err.message })
    );
    process.exit(1);
  }
}

/**
 * Initializes quality-guidelines.json schema.
 */
export function handleAnalyzeInit(cliArgs: CliArgs): void {
  let config: BookConfig | undefined;
  try {
    config = loadConfig(cliArgs.config);
    const compiler = new BookCompiler(config);
    const diagnosticsManager = new DiagnosticsManager(compiler);
    diagnosticsManager.initGuidelines(cliArgs.file);
  } catch (error) {
    const err = error as Error;
    console.error(
      CliLocale.get('cliErrorFailedInitGuidelines', getCliLang(config), { error: err.message })
    );
    process.exit(1);
  }
}

/**
 * Packages manuscript + quality guidelines for AI evaluation.
 */
export function handleAnalyzeContext(cliArgs: CliArgs): void {
  const coords = cliArgs.positionals[0];
  if (!coords) {
    console.error(CliLocale.get('cliErrorMissingAnalyzeContextCoords', 'en'));
    process.exit(1);
  }

  const { sectionNum, chapterNum } = parseCoords(coords, {
    errorMessage: CliLocale.get('cliErrorInvalidSectionChapterFormat', 'en')
  });

  let config: BookConfig | undefined;
  try {
    config = loadConfig(cliArgs.config);
    const compiler = new BookCompiler(config);
    const diagnosticsManager = new DiagnosticsManager(compiler);
    const contextStr = diagnosticsManager.packageContext(sectionNum, chapterNum);
    console.log(contextStr);
  } catch (error) {
    const err = error as Error;
    console.error(
      CliLocale.get('cliErrorFailedPackageAnalyzeContext', getCliLang(config), {
        error: err.message
      })
    );
    process.exit(1);
  }
}

/**
 * Formats and records the AI evaluation JSON report.
 */
export function handleAnalyzeReport(cliArgs: CliArgs): void {
  const coords = cliArgs.positionals[0];
  if (!coords) {
    console.error(CliLocale.get('cliErrorMissingAnalyzeReportCoords', 'en'));
    process.exit(1);
  }
  if (!cliArgs.file) {
    console.error(CliLocale.get('cliErrorMissingAnalyzeReportFile', 'en'));
    process.exit(1);
  }

  const { sectionNum, chapterNum } = parseCoords(coords, {
    errorMessage: CliLocale.get('cliErrorInvalidSectionChapterFormat', 'en')
  });

  let config: BookConfig | undefined;
  try {
    config = loadConfig(cliArgs.config);
    const compiler = new BookCompiler(config);
    const diagnosticsManager = new DiagnosticsManager(compiler);
    diagnosticsManager.reportDiagnostics(sectionNum, chapterNum, cliArgs.file);
  } catch (error) {
    const err = error as Error;
    console.error(
      CliLocale.get('cliErrorFailedReportDiagnostics', getCliLang(config), { error: err.message })
    );
    process.exit(1);
  }
}
