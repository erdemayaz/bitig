import { Locale } from '../Locale';

/**
 * CLI-specific localized messages (errors, init prompts) separated from core SDK Locale.
 * Delegates non-CLI keys to core Locale.get().
 */
export class CliLocale {
  private static readonly messages: Record<string, Record<string, string>> = {
    tr: {
      cliErrorFailedStartDevServer: 'Geliştirme sunucusu başlatılamadı:',
      initSuccessJson: 'book.json oluşturuldu.',
      initSuccessChapters: 'Örnek bölüm dizinleri ve markdown dosyaları (assets/) oluşturuldu.',
      initSuccessRun: '\nBaşarılı! Kitabı derlemek için şu komutu çalıştırın:\n  bitig build',
      initError: 'Hata: Şablon oluşturulurken bir hata oluştu:',
      cliErrorCompilationFailed: 'Derleme başarısız oldu:',
      cliErrorFailedAddSection: 'Kısım eklenemedi:',
      cliErrorFailedAddChapter: 'Bölüm eklenemedi:',
      cliErrorFailedMoveChapter: 'Bölüm taşınamadı:',
      cliErrorFailedDeleteChapter: 'Bölüm silinemedi:',
      cliErrorFailedLoadStats: 'İstatistikler yüklenemedi:',
      cliErrorFailedRunCheck: 'Tanılamalar çalıştırılamadı:',
      cliErrorFailedPackageContext: 'Bağlam paketi oluşturulamadı:',
      cliErrorFailedSearch: 'Arama başarısız oldu:'
    },
    en: {
      cliErrorFailedStartDevServer: 'Failed to start development server:',
      initSuccessJson: 'book.json created.',
      initSuccessChapters: 'Sample chapter directories and markdown files (assets/) created.',
      initSuccessRun: '\nSuccess! To compile the book, run:\n  bitig build',
      initError: 'Error: An error occurred while creating the template:',
      cliErrorCompilationFailed: 'Compilation Failed:',
      cliErrorFailedAddSection: 'Failed to add section:',
      cliErrorFailedAddChapter: 'Failed to add chapter:',
      cliErrorFailedMoveChapter: 'Failed to move chapter:',
      cliErrorFailedDeleteChapter: 'Failed to delete chapter:',
      cliErrorFailedLoadStats: 'Failed to load statistics:',
      cliErrorFailedRunCheck: 'Diagnostics failed to run:',
      cliErrorFailedPackageContext: 'Failed to package context:',
      cliErrorFailedSearch: 'Search failed:'
    },
    de: {
      cliErrorFailedStartDevServer: 'Fehler beim Starten des Entwicklungsservers:',
      initSuccessJson: 'book.json erstellt.',
      initSuccessChapters: 'Beispiel-Kapitelverzeichnisse und Markdown-Dateien (assets/) erstellt.',
      initSuccessRun:
        '\nErfolgreich! Führen Sie Folgendes aus, um das Buch zu kompilieren:\n  bitig build',
      initError: 'Fehler: Bei der Erstellung der Vorlage ist ein Fehler aufgetreten:',
      cliErrorCompilationFailed: 'Kompilierung fehlgeschlagen:',
      cliErrorFailedAddSection: 'Abschnitt konnte nicht hinzugefügt werden:',
      cliErrorFailedAddChapter: 'Kapitel konnte nicht hinzugefügt werden:',
      cliErrorFailedMoveChapter: 'Kapitel konnte nicht verschoben werden:',
      cliErrorFailedDeleteChapter: 'Kapitel konnte nicht gelöscht werden:',
      cliErrorFailedLoadStats: 'Statistiken konnten nicht geladen werden:',
      cliErrorFailedRunCheck: 'Diagnose konnte nicht ausgeführt werden:',
      cliErrorFailedPackageContext: 'Kontext konnte nicht paketiert werden:',
      cliErrorFailedSearch: 'Suche fehlgeschlagen:'
    },
    es: {
      cliErrorFailedStartDevServer: 'Error al iniciar el servidor de desarrollo:',
      initSuccessJson: 'book.json creado.',
      initSuccessChapters:
        'Directorios de capítulos de muestra y archivos markdown (assets/) creados.',
      initSuccessRun: '\n¡Éxito! Para compilar el libro, ejecute:\n  bitig build',
      initError: 'Error: Ocurrió un error al crear la plantilla:',
      cliErrorCompilationFailed: 'Compilación fallida:',
      cliErrorFailedAddSection: 'Error al agregar sección:',
      cliErrorFailedAddChapter: 'Error al agregar capítulo:',
      cliErrorFailedMoveChapter: 'Error al mover capítulo:',
      cliErrorFailedDeleteChapter: 'Error al eliminar capítulo:',
      cliErrorFailedLoadStats: 'Error al cargar estadísticas:',
      cliErrorFailedRunCheck: 'Error al ejecutar diagnósticos:',
      cliErrorFailedPackageContext: 'Error al empaquetar contexto:',
      cliErrorFailedSearch: 'Búsqueda fallida:'
    },
    fr: {
      cliErrorFailedStartDevServer: 'Échec du démarrage du serveur de développement:',
      initSuccessJson: 'book.json créé.',
      initSuccessChapters:
        "Répertoires de chapitres d'exemple et fichiers markdown (assets/) créés.",
      initSuccessRun: '\nSuccès! Pour compiler le livre, lancez:\n  bitig build',
      initError: 'Erreur: Une erreur est survenue lors de la création du modèle:',
      cliErrorCompilationFailed: 'Échec de la compilation:',
      cliErrorFailedAddSection: "Échec de l'ajout de la section:",
      cliErrorFailedAddChapter: "Échec de l'ajout du chapitre:",
      cliErrorFailedMoveChapter: 'Échec du déplacement du chapitre:',
      cliErrorFailedDeleteChapter: 'Échec de la suppression du chapitre:',
      cliErrorFailedLoadStats: 'Échec du chargement des statistiques:',
      cliErrorFailedRunCheck: "Échec de l'exécution des diagnostics:",
      cliErrorFailedPackageContext: "Échec de l'empaquetage du contexte:",
      cliErrorFailedSearch: 'Échec de la recherche:'
    }
  };

  public static get(
    key: string,
    lang: string = 'tr',
    vars?: Record<string, string | number>
  ): string {
    const normalizedLang = this.messages[lang] ? lang : 'tr';
    const cliDict = this.messages[normalizedLang];

    if (cliDict[key] !== undefined) {
      let text = cliDict[key];
      if (vars) {
        for (const [k, v] of Object.entries(vars)) {
          text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
        }
      }
      return text;
    }

    return Locale.get(key, lang, vars);
  }
}
