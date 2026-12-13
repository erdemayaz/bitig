import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

describe('Bitig CLI Integration Tests', () => {
  let tempDir: string = '';
  const cliPath = path.resolve(__dirname, '../dist/cli.js');

  beforeEach(() => {
    // Create a clean temporary directory for each test
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bitig-test-'));
  });

  afterEach(() => {
    // Clean up the temp directory after each test
    if (tempDir && fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it('should initialize a template project successfully', () => {
    execSync(`node ${cliPath} init`, { cwd: tempDir });

    expect(fs.existsSync(path.join(tempDir, 'book.json'))).toBe(true);
    expect(fs.existsSync(path.join(tempDir, 'assets/section-1/1.1.md'))).toBe(true);

    const configContent = fs.readFileSync(path.join(tempDir, 'book.json'), 'utf8');
    const config = JSON.parse(configContent);
    expect(config.title).toBe('Untitled Book');
    expect(config.language).toBe('en');
  });

  it('should execute scaffolding and directory management commands', () => {
    // 1. Init
    execSync(`node ${cliPath} init`, { cwd: tempDir });

    // 2. Add Section
    execSync(`node ${cliPath} add:section 2 --title "Middle Part"`, { cwd: tempDir });
    expect(fs.existsSync(path.join(tempDir, 'assets/section-2'))).toBe(true);

    const configContent = fs.readFileSync(path.join(tempDir, 'book.json'), 'utf8');
    const config = JSON.parse(configContent);
    expect(config.sectionTitles['2']).toBe('Middle Part');

    // 3. Add Chapter
    execSync(`node ${cliPath} add:chapter 2.1 --title "Beginning"`, { cwd: tempDir });
    expect(fs.existsSync(path.join(tempDir, 'assets/section-2/2.1.md'))).toBe(true);

    const chapContent = fs.readFileSync(path.join(tempDir, 'assets/section-2/2.1.md'), 'utf8');
    expect(chapContent).toContain('# Beginning');

    // 4. Move Chapter
    execSync(`node ${cliPath} move:chapter 2.1 2.2`, { cwd: tempDir });
    expect(fs.existsSync(path.join(tempDir, 'assets/section-2/2.1.md'))).toBe(false);
    expect(fs.existsSync(path.join(tempDir, 'assets/section-2/2.2.md'))).toBe(true);

    // 5. Delete Chapter
    execSync(`node ${cliPath} delete:chapter 2.2`, { cwd: tempDir });
    expect(fs.existsSync(path.join(tempDir, 'assets/section-2/2.2.md'))).toBe(false);
  });

  it('should run query and diagnostic commands successfully', () => {
    execSync(`node ${cliPath} init`, { cwd: tempDir });

    // Test stats command
    const statsOutput = execSync(`node ${cliPath} stats`, { cwd: tempDir, encoding: 'utf8' });
    expect(statsOutput).toContain('BOOK STATUS REPORT');
    expect(statsOutput).toContain('Total Chapters:     1');

    // Test check/lint command
    const checkOutput = execSync(`node ${cliPath} check`, { cwd: tempDir, encoding: 'utf8' });
    expect(checkOutput).toContain('Running book diagnostics...');
    expect(checkOutput).toContain('Diagnostics finished: 0 errors, 1 warnings found.');

    // Test search command
    const searchOutput = execSync(`node ${cliPath} search "Chapter 1"`, {
      cwd: tempDir,
      encoding: 'utf8'
    });
    expect(searchOutput).toContain('Searching for "Chapter 1"');
    expect(searchOutput).toContain('Found 1 match(es):');

    // Test context command
    const contextOutput = execSync(`node ${cliPath} context 1.1`, {
      cwd: tempDir,
      encoding: 'utf8'
    });
    expect(contextOutput).toContain('BOOK WRITING CONTEXT PACK');
    expect(contextOutput).toContain('Section 1, Chapter 1');
    expect(contextOutput).toContain('Chapter 1');
  });

  it('should compile the book to dist outputs including PDF', () => {
    execSync(`node ${cliPath} init`, { cwd: tempDir });

    // Run build (which defaults to pdf: true)
    execSync(`node ${cliPath} build`, { cwd: tempDir });

    const distPath = path.join(tempDir, 'dist');
    expect(fs.existsSync(path.join(distPath, 'book.md'))).toBe(true);
    expect(fs.existsSync(path.join(distPath, 'book.html'))).toBe(true);
    expect(fs.existsSync(path.join(distPath, 'book-metadata.json'))).toBe(true);
    expect(fs.existsSync(path.join(distPath, 'book.pdf'))).toBe(true);

    // Verify metadata structure
    const metaContent = fs.readFileSync(path.join(distPath, 'book-metadata.json'), 'utf8');
    const metadata = JSON.parse(metaContent);
    expect(metadata.book.title).toBe('Untitled Book');
    expect(metadata.stats.totalChapters).toBe(1);
  });

  it('should support Turkish localization in CLI outputs', () => {
    execSync(`node ${cliPath} init`, { cwd: tempDir });

    // Modify book.json to use Turkish language
    const configPath = path.join(tempDir, 'book.json');
    const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    config.language = 'tr';
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf8');

    // Test stats command in Turkish
    const statsOutput = execSync(`node ${cliPath} stats`, { cwd: tempDir, encoding: 'utf8' });
    expect(statsOutput).toContain('KİTAP DURUM RAPORU');
    expect(statsOutput).toContain('Toplam Bölüm:     1');

    // Test check command in Turkish
    const checkOutput = execSync(`node ${cliPath} check`, { cwd: tempDir, encoding: 'utf8' });
    expect(checkOutput).toContain('Tanılamalar çalıştırılıyor');
    expect(checkOutput).toContain('Tanılama tamamlandı: 0 hata, 1 uyarı bulundu.');
  });

  it('should display the diagnostics guide successfully', () => {
    const output = execSync(`node ${cliPath} diagnostics-guide`, {
      cwd: tempDir,
      encoding: 'utf8'
    });
    expect(output).toContain('SEMANTIC DIAGNOSTICS & QUALITY SCORING GUIDE');
    expect(output).toContain('analyze:init');
  });

  it('should run analyze:init, analyze:context, and analyze:report as CLI subprocesses', () => {
    execSync(`node ${cliPath} init`, { cwd: tempDir });

    execSync(`node ${cliPath} analyze:init`, { cwd: tempDir });
    expect(fs.existsSync(path.join(tempDir, 'quality-guidelines.json'))).toBe(true);

    const ctxOutput = execSync(`node ${cliPath} analyze:context 1.1`, {
      cwd: tempDir,
      encoding: 'utf8'
    });
    expect(ctxOutput).toContain('QUALITY GUIDELINES');
    expect(ctxOutput).toContain('CHAPTER CONTENT (1.1)');

    const evalPath = path.join(tempDir, 'temp-eval.json');
    fs.writeFileSync(
      evalPath,
      JSON.stringify({
        scores: { AccuracyAndVeracity: 92, ReadabilityAndMechanics: 88 },
        feedback: 'Strong chapter structure.'
      }),
      'utf8'
    );

    const reportOutput = execSync(`node ${cliPath} analyze:report 1.1 --file temp-eval.json`, {
      cwd: tempDir,
      encoding: 'utf8'
    });
    expect(reportOutput).toContain('Diagnostic Report for Chapter 1.1');
    expect(reportOutput).toContain('FINAL SCORE');
    expect(reportOutput).toContain('Strong chapter structure.');
    expect(fs.existsSync(path.join(tempDir, 'diagnostics/diagnostic_1.1.json'))).toBe(true);
  });

  it('should execute learn, update:metadata, and build --epub --no-pdf via CLI', () => {
    execSync(`node ${cliPath} init`, { cwd: tempDir });

    execSync(`node ${cliPath} learn global --style "Use active voice"`, { cwd: tempDir });
    expect(fs.existsSync(path.join(tempDir, 'memory.json'))).toBe(true);

    execSync(
      `node ${cliPath} update:metadata 1.1 --title "Updated Chapter" --synopsis "Short summary."`,
      { cwd: tempDir }
    );
    const chapterText = fs.readFileSync(path.join(tempDir, 'assets/section-1/1.1.md'), 'utf8');
    expect(chapterText).toContain('# Updated Chapter');

    const cfg = JSON.parse(fs.readFileSync(path.join(tempDir, 'book.json'), 'utf8'));
    expect(cfg.synopses['1.1']).toBe('Short summary.');

    execSync(`node ${cliPath} build --epub --no-pdf`, { cwd: tempDir });
    expect(fs.existsSync(path.join(tempDir, 'dist/book.epub'))).toBe(true);
    expect(fs.existsSync(path.join(tempDir, 'dist/book.pdf'))).toBe(false);
  });

  it('should support --version, --help, guide, and exit with code 1 when book.json is missing', () => {
    const versionOut = execSync(`node ${cliPath} --version`, { cwd: tempDir, encoding: 'utf8' });
    expect(versionOut).toMatch(/^bitig v\d+\.\d+\.\d+/);

    const helpOut = execSync(`node ${cliPath} --help`, { cwd: tempDir, encoding: 'utf8' });
    expect(helpOut).toContain('Bitig - OOP Book Compiler CLI');
    expect(helpOut).toContain('mcp');

    const guideOut = execSync(`node ${cliPath} guide`, { cwd: tempDir, encoding: 'utf8' });
    expect(guideOut.length).toBeGreaterThan(100);

    let exitCode = 0;
    try {
      execSync(`node ${cliPath} stats`, { cwd: tempDir, stdio: 'pipe' });
    } catch (err: any) {
      exitCode = err.status;
    }
    expect(exitCode).toBe(1);
  });

  it('should start bitig mcp over stdio subprocess and list all 16 tools cleanly', async () => {
    execSync(`node ${cliPath} init`, { cwd: tempDir });

    const transport = new StdioClientTransport({
      command: 'node',
      args: [cliPath, 'mcp', '--root', tempDir],
      cwd: tempDir
    });
    const client = new Client({ name: 'cli-e2e-client', version: '1.0.0' });

    try {
      await client.connect(transport);
      const toolsRes = await client.listTools();
      expect(toolsRes.tools.length).toBe(16);
      expect(toolsRes.tools.map((t) => t.name)).toContain('bitig-build');

      const statsRes = await client.callTool({ name: 'bitig-stats', arguments: {} });
      const statsJson = JSON.parse((statsRes.content as any)[0].text);
      expect(statsJson.book.title).toBe('Untitled Book');
    } finally {
      await client.close();
      await transport.close();
    }
  });
});
