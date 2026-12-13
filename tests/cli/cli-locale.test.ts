import { CliLocale } from '../../src/cli/cli-locale';

describe('CliLocale', () => {
  it('should resolve CLI-specific keys across supported languages', () => {
    expect(CliLocale.get('cliErrorCompilationFailed', 'tr')).toBe('Derleme başarısız oldu:');
    expect(CliLocale.get('cliErrorCompilationFailed', 'en')).toBe('Compilation Failed:');
    expect(CliLocale.get('cliErrorCompilationFailed', 'de')).toBe('Kompilierung fehlgeschlagen:');
    expect(CliLocale.get('cliErrorCompilationFailed', 'es')).toBe('Compilación fallida:');
    expect(CliLocale.get('cliErrorCompilationFailed', 'fr')).toBe('Échec de la compilation:');
  });

  it('should fallback to tr for unknown language and delegate core keys to Locale', () => {
    expect(CliLocale.get('initSuccessJson', 'xx')).toBe('book.json oluşturuldu.');
    expect(CliLocale.get('statsReportTitle', 'en')).toBe('BOOK STATUS REPORT');
    expect(CliLocale.get('buildGeneratingPdf', 'en', { path: 'dist/book.pdf' })).toContain(
      'dist/book.pdf'
    );
  });
});
