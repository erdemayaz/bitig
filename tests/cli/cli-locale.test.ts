import { CliLocale } from '../../src/cli/cli-locale';
import { getCliLang } from '../../src/cli/helpers';
import { BookConfig } from '../../src/book-config';

describe('CliLocale', () => {
  it('should resolve CLI-specific keys across supported languages', () => {
    expect(CliLocale.get('cliErrorCompilationFailed', 'tr')).toBe('Derleme başarısız oldu:');
    expect(CliLocale.get('cliErrorCompilationFailed', 'en')).toBe('Compilation Failed:');
    expect(CliLocale.get('cliErrorCompilationFailed', 'de')).toBe('Kompilierung fehlgeschlagen:');
    expect(CliLocale.get('cliErrorCompilationFailed', 'es')).toBe('Compilación fallida:');
    expect(CliLocale.get('cliErrorCompilationFailed', 'fr')).toBe('Échec de la compilation:');
  });

  it('should fallback to en for unknown language and delegate core keys to Locale', () => {
    expect(CliLocale.get('initSuccessJson', 'xx')).toBe('book.json created.');
    expect(CliLocale.get('initSuccessJson')).toBe('book.json created.');
    expect(CliLocale.get('statsReportTitle', 'en')).toBe('BOOK STATUS REPORT');
    expect(CliLocale.get('buildGeneratingPdf', 'en', { path: 'dist/book.pdf' })).toContain(
      'dist/book.pdf'
    );
  });

  it('should interpolate variables in CLI validation and error keys', () => {
    expect(CliLocale.get('cliErrorConfigNotFound', 'en', { path: '/tmp/book.json' })).toBe(
      'Error: Configuration file not found at: /tmp/book.json'
    );
    expect(CliLocale.get('cliErrorConfigNotFound', 'tr', { path: '/tmp/book.json' })).toBe(
      'Hata: Yapılandırma dosyası bulunamadı: /tmp/book.json'
    );
    expect(CliLocale.get('cliErrorUnsupportedMcpTransport', 'en', { transport: 'ws' })).toBe(
      'Error: Unsupported MCP transport "ws". Use "stdio" or "http".'
    );
  });

  it('should resolve default CLI language via getCliLang', () => {
    expect(getCliLang()).toBe('en');
    expect(getCliLang(new BookConfig({ title: 'Book', language: 'tr' }))).toBe('tr');
  });
});
