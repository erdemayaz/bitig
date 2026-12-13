import * as path from 'path';
import { BookConfig } from '../../book-config';
import { BookCompiler } from '../../book-compiler';
import { ContextPackager } from '../../context-packager';
import { MemoryManager } from '../../memory-manager';
import { DiagnosticsManager } from '../../diagnostics-manager';
import { CliLocale } from '../cli-locale';
import { CliArgs } from '../types';
import { loadConfig, parseCoords } from '../helpers';

/**
 * Packages RAG context prompt.
 */
export function handleContext(cliArgs: CliArgs): void {
  const target = cliArgs.positionals[0] || cliArgs.target;
  if (!target) {
    console.error('Error: Please specify target chapter coordinates, e.g.: bitig context 1.2');
    process.exit(1);
  }

  const { sectionNum, chapterNum } = parseCoords(target, {
    errorMessage: 'Error: Invalid section/chapter format. Use e.g. 1.2'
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
    const lang = config ? config.language : 'tr';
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
    console.error(
      'Error: Please specify a memory scope, e.g.: bitig learn global or bitig learn 1.3'
    );
    process.exit(1);
  }

  const { feedback, style, routine, clear } = cliArgs;

  if (!feedback && !style && !routine && !clear) {
    console.error(
      'Error: Please specify at least one action: --feedback, --style, --routine, or --clear.'
    );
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
      console.log(`Memory cleared successfully for scope "${scope}".`);
    } else {
      memoryManager.learn(scope, { feedback, style, routine });
      console.log(`Learned new items successfully for scope "${scope}".`);
    }
  } catch (error) {
    const err = error as Error;
    console.error(`Error: Failed to update memory: ${err.message}`);
    process.exit(1);
  }
}

/**
 * Initializes quality-guidelines.json schema.
 */
export function handleAnalyzeInit(cliArgs: CliArgs): void {
  try {
    const config = loadConfig(cliArgs.config);
    const compiler = new BookCompiler(config);
    const diagnosticsManager = new DiagnosticsManager(compiler);
    diagnosticsManager.initGuidelines(cliArgs.file);
  } catch (error) {
    const err = error as Error;
    console.error(`Error: Failed to init guidelines: ${err.message}`);
    process.exit(1);
  }
}

/**
 * Packages manuscript + quality guidelines for AI evaluation.
 */
export function handleAnalyzeContext(cliArgs: CliArgs): void {
  const coords = cliArgs.positionals[0];
  if (!coords) {
    console.error('Error: Please specify target chapter, e.g. bitig analyze:context 1.1');
    process.exit(1);
  }

  const { sectionNum, chapterNum } = parseCoords(coords, {
    errorMessage: 'Error: Invalid section/chapter format. Use X.Y'
  });

  try {
    const config = loadConfig(cliArgs.config);
    const compiler = new BookCompiler(config);
    const diagnosticsManager = new DiagnosticsManager(compiler);
    const contextStr = diagnosticsManager.packageContext(sectionNum, chapterNum);
    console.log(contextStr);
  } catch (error) {
    const err = error as Error;
    console.error(`Error: Failed to package analyze context: ${err.message}`);
    process.exit(1);
  }
}

/**
 * Formats and records the AI evaluation JSON report.
 */
export function handleAnalyzeReport(cliArgs: CliArgs): void {
  const coords = cliArgs.positionals[0];
  if (!coords) {
    console.error(
      'Error: Please specify target chapter, e.g. bitig analyze:report 1.1 --file temp.json'
    );
    process.exit(1);
  }
  if (!cliArgs.file) {
    console.error('Error: Please provide the analysis JSON file with --file');
    process.exit(1);
  }

  const { sectionNum, chapterNum } = parseCoords(coords, {
    errorMessage: 'Error: Invalid section/chapter format. Use X.Y'
  });

  try {
    const config = loadConfig(cliArgs.config);
    const compiler = new BookCompiler(config);
    const diagnosticsManager = new DiagnosticsManager(compiler);
    diagnosticsManager.reportDiagnostics(sectionNum, chapterNum, cliArgs.file);
  } catch (error) {
    const err = error as Error;
    console.error(`Error: Failed to report diagnostics: ${err.message}`);
    process.exit(1);
  }
}
