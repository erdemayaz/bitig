import * as fs from 'fs';
import * as path from 'path';
import { BookConfig } from '../../BookConfig';
import { BookCompiler } from '../../BookCompiler';
import { BookConfigData } from '../../types';
import { Locale } from '../../Locale';
import { DevServer } from '../../DevServer';
import { CaptureManager } from '../../CaptureManager';
import { CliArgs } from '../types';
import { getConfigPath, loadConfig } from '../helpers';

/**
 * Initializes a template project directory in Turkish by default.
 */
export function handleInit(): void {
  const currentDir = process.cwd();
  const configPath = path.join(currentDir, 'book.json');

  if (fs.existsSync(configPath)) {
    console.error('Error: A book.json file already exists in this directory!');
    process.exit(1);
  }

  const templateConfig: BookConfigData = {
    title: 'Yeni Kitap Başlığı',
    subtitle: 'Kitap Alt Başlığı',
    author: 'Yazar Adı',
    description: 'Kitap açıklaması veya özeti buraya yazılır.',
    theme: 'serif',
    assetsDir: './assets',
    distDir: './dist',
    outputFilename: 'book.md',
    epilogueFile: 'epilogue.md',
    bibliographyFile: 'bibliography.md',
    pdf: true,
    language: 'tr',
    sectionTitles: {
      '0': 'Giriş ve Önsöz',
      '1': '1. Bölüm: Temeller',
      '2': '2. Bölüm: Derin Dalış',
      '998': 'Son Söz',
      '999': 'Kaynakça'
    },
    citations: [
      {
        term: 'kuantum dolanıklığı',
        replacement: 'kuantum dolanıklığı<sup>[1]</sup>'
      }
    ]
  };

  try {
    fs.writeFileSync(configPath, JSON.stringify(templateConfig, null, 2), 'utf8');
    console.log(Locale.get('initSuccessJson', 'tr'));

    const assetsDir = path.join(currentDir, 'assets');
    const section0Dir = path.join(assetsDir, 'section-0');
    const section1Dir = path.join(assetsDir, 'section-1');

    fs.mkdirSync(section0Dir, { recursive: true });
    fs.mkdirSync(section1Dir, { recursive: true });

    fs.writeFileSync(
      path.join(section0Dir, '0.1.md'),
      `# Giriş ve Önsöz\n\nBu kitap Bitig kullanılarak oluşturulmuştur. Bu giriş veya önsöz bölümüdür.`,
      'utf8'
    );
    fs.writeFileSync(
      path.join(section1Dir, '1.1.md'),
      `# Temeller ve Dünya\n\nKuantum dolanıklığı evrenin en derin sırlarından biridir. Bu ilk bölümdür.`,
      'utf8'
    );
    fs.writeFileSync(
      path.join(assetsDir, 'epilogue.md'),
      `# Son Söz\n\nBu kitap son söz ile bitmektedir.`,
      'utf8'
    );
    fs.writeFileSync(
      path.join(assetsDir, 'bibliography.md'),
      `# Kaynakça\n\n[1] Penrose, R. (1989). The Emperor's New Mind.`,
      'utf8'
    );

    console.log(Locale.get('initSuccessChapters', 'tr'));
    console.log(Locale.get('initSuccessRun', 'tr'));
  } catch (error) {
    const err = error as Error;
    console.error(Locale.get('initError', 'tr'), err.message);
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

    const compiler = new BookCompiler(config);
    const lang = config.language;

    console.log(Locale.get('buildLoadingConfig', lang));
    console.log(Locale.get('buildScanning', lang));
    compiler.scanAndLoad();

    console.log(Locale.get('buildCompiling', lang));
    await compiler.writeOutputs();

    console.log(Locale.get('buildSuccess', lang));
  } catch (error) {
    const err = error as Error;
    const lang = config ? config.language : 'tr';
    console.error(Locale.get('cliErrorCompilationFailed', lang), err.message);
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
      console.log('\nShutting down dev server...');
      await devServer.stop();
      process.exit(0);
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);

    await devServer.start();
  } catch (error) {
    const err = error as Error;
    const lang = config ? config.language : 'tr';
    console.error(Locale.get('cliErrorFailedStartDevServer', lang), err.message);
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
    console.error(`Error: Visual capture failed: ${err.message}`);
    process.exit(1);
  }
}
