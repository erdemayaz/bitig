import * as path from 'path';
import { BookConfig } from '../../book-config';
import { BookCompiler } from '../../book-compiler';
import { BookManager } from '../../book-manager';
import { ConfigAlreadyExistsError } from '../../errors';
import { CliLocale } from '../cli-locale';
import { DevServer } from '../../dev-server';
import { CaptureManager } from '../../capture-manager';
import { CliArgs } from '../types';
import { getCliLang, getConfigPath, loadConfig } from '../helpers';

/**
 * Initializes a template project directory in English by default.
 */
export function handleInit(): void {
  try {
    BookManager.initProject(process.cwd());
    console.log(CliLocale.get('initSuccessJson', 'en'));
    console.log(CliLocale.get('initSuccessChapters', 'en'));
    console.log(CliLocale.get('initSuccessRun', 'en'));
  } catch (error) {
    const err = error as Error;
    if (err instanceof ConfigAlreadyExistsError) {
      console.error(CliLocale.get('cliErrorConfigAlreadyExists', 'en'));
    } else {
      console.error(CliLocale.get('initError', 'en'), err.message);
    }
    process.exit(1);
  }
}

/**
 * Loads configuration, applies CLI overrides, and runs the compiler.
 */
export async function handleBuild(cliArgs: CliArgs): Promise<void> {
  let config: BookConfig | undefined;
  try {
    config = loadConfig(cliArgs.config);

    if (cliArgs.theme) config.theme = cliArgs.theme;
    if (cliArgs.output) config.outputFilename = cliArgs.output;
    if (cliArgs.dist) config.distDir = path.resolve(cliArgs.dist);
    if (cliArgs.pdf !== undefined) config.pdf = cliArgs.pdf;
    if (cliArgs.epub !== undefined) config.epub = cliArgs.epub;
    if (cliArgs.pageSize) {
      config.pageSize = cliArgs.pageSize.toUpperCase() === 'A5' ? 'A5' : 'A4';
    }

    const compiler = new BookCompiler(config);
    const lang = config.language;

    console.log(CliLocale.get('buildLoadingConfig', lang));
    console.log(CliLocale.get('buildScanning', lang));
    compiler.scanAndLoad();

    console.log(CliLocale.get('buildCompiling', lang));
    await compiler.writeOutputs();

    console.log(CliLocale.get('buildSuccess', lang));
  } catch (error) {
    const err = error as Error;
    const lang = getCliLang(config);
    console.error(CliLocale.get('cliErrorCompilationFailed', lang), err.message);
    process.exit(1);
  }
}

/**
 * Starts the local development preview server with hot-reloading.
 */
export async function handleDev(cliArgs: CliArgs): Promise<void> {
  let config: BookConfig | undefined;
  try {
    config = loadConfig(cliArgs.config);
    const configPath = getConfigPath(cliArgs.config);
    const port = cliArgs.port || 3000;

    const devServer = new DevServer(config, configPath, port);

    const shutdown = async () => {
      console.log(CliLocale.get('cliDevServerShutdown', getCliLang(config)));
      await devServer.stop();
      process.exit(0);
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);

    await devServer.start();
  } catch (error) {
    const err = error as Error;
    const lang = getCliLang(config);
    console.error(CliLocale.get('cliErrorFailedStartDevServer', lang), err.message);
    process.exit(1);
  }
}

/**
 * Generates visual screenshots of PDF pages, HTML elements, or EPUB chapters.
 */
export async function handleCapture(cliArgs: CliArgs): Promise<void> {
  let config: BookConfig | undefined;
  try {
    config = loadConfig(cliArgs.config);
    const configPath = getConfigPath(cliArgs.config);
    const captureManager = new CaptureManager(config, configPath);

    if (cliArgs.epubChapter) {
      const outputDir = cliArgs.outputDir || path.join(config.distDir, 'screenshots');
      await captureManager.captureEpubChapter(cliArgs.epubChapter, outputDir);
    } else {
      await captureManager.capture({
        page: cliArgs.page,
        range: cliArgs.range,
        coords: cliArgs.coords,
        selector: cliArgs.selector,
        outputDir: cliArgs.outputDir
      });
    }
  } catch (error) {
    const err = error as Error;
    console.error(
      CliLocale.get('cliErrorCaptureFailed', getCliLang(config), { error: err.message })
    );
    process.exit(1);
  }
}
