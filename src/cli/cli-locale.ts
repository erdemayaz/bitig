import { Locale } from '../locale';

/**
 * CLI-specific localized messages (errors, validation, init prompts) separated from core SDK Locale.
 * Delegates non-CLI keys to core Locale.get().
 */
export class CliLocale {
  private static readonly messages: Record<string, Record<string, string>> = {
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
      cliErrorFailedSearch: 'Search failed:',
      cliErrorConfigNotFound: 'Error: Configuration file not found at: {path}',
      cliHintInitProject: 'Use "bitig init" to initialize a new project.',
      cliErrorInvalidCoords: 'Error: Invalid coordinates format. Use format X.Y',
      cliErrorConfigAlreadyExists: 'Error: A book.json file already exists in this directory!',
      cliDevServerShutdown: '\nShutting down dev server...',
      cliErrorCaptureFailed: 'Error: Visual capture failed: {error}',
      cliErrorInvalidSectionNum:
        'Error: Please specify a valid section number, e.g.: bitig add:section 3 --title "My New Section"',
      cliErrorMissingChapterCoords:
        'Error: Please specify target chapter coordinates, e.g.: bitig add:chapter 1.2 --title "My Chapter"',
      cliErrorInvalidSectionChapterFormat:
        'Error: Invalid section/chapter format. Use format X.Y (e.g. 1.2)',
      cliErrorMissingMoveCoords:
        'Error: Please specify source and target chapter coordinates, e.g.: bitig move:chapter 1.1 1.2',
      cliErrorMissingDeleteCoords:
        'Error: Please specify target chapter, e.g.: bitig delete:chapter 1.2',
      cliErrorMetadataInitFailed: 'Error: Failed to initialize metadata generator.',
      cliErrorMissingSearchQuery:
        'Error: Please specify a search query, e.g.: bitig search "quantum consciousness"',
      cliErrorMissingMetadataCoords:
        'Error: Please specify target chapter coordinates, e.g.: bitig update:metadata 1.1 --synopsis "My Synopsis" --title "My Title"',
      cliErrorMissingMetadataOptions:
        'Error: Please specify at least one of --title or --synopsis options to update.',
      cliErrorFailedUpdateMetadata: 'Error: Failed to update metadata: {error}',
      cliErrorMissingContextCoords:
        'Error: Please specify target chapter coordinates, e.g.: bitig context 1.2',
      cliErrorMissingLearnScope:
        'Error: Please specify a memory scope, e.g.: bitig learn global or bitig learn 1.3',
      cliErrorMissingLearnAction:
        'Error: Please specify at least one action: --feedback, --style, --routine, or --clear.',
      cliMemoryCleared: 'Memory cleared successfully for scope "{scope}".',
      cliMemoryLearned: 'Learned new items successfully for scope "{scope}".',
      cliErrorFailedUpdateMemory: 'Error: Failed to update memory: {error}',
      cliErrorFailedInitGuidelines: 'Error: Failed to init guidelines: {error}',
      cliErrorMissingAnalyzeContextCoords:
        'Error: Please specify target chapter, e.g. bitig analyze:context 1.1',
      cliErrorMissingAnalyzeReportCoords:
        'Error: Please specify target chapter, e.g. bitig analyze:report 1.1 --file temp.json',
      cliErrorMissingAnalyzeReportFile: 'Error: Please provide the analysis JSON file with --file',
      cliErrorFailedPackageAnalyzeContext: 'Error: Failed to package analyze context: {error}',
      cliErrorFailedReportDiagnostics: 'Error: Failed to report diagnostics: {error}',
      cliErrorUnsupportedMcpTransport:
        'Error: Unsupported MCP transport "{transport}". Use "stdio" or "http".',
      cliErrorFailedStartMcpServer: 'Error: Failed to start MCP server: {error}'
    },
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
      cliErrorFailedSearch: 'Arama başarısız oldu:',
      cliErrorConfigNotFound: 'Hata: Yapılandırma dosyası bulunamadı: {path}',
      cliHintInitProject: 'Yeni bir proje başlatmak için "bitig init" komutunu kullanın.',
      cliErrorInvalidCoords: 'Hata: Geçersiz koordinat formatı. X.Y formatını kullanın',
      cliErrorConfigAlreadyExists: 'Hata: Bu dizinde zaten bir book.json dosyası bulunuyor!',
      cliDevServerShutdown: '\nGeliştirme sunucusu kapatılıyor...',
      cliErrorCaptureFailed: 'Hata: Görsel yakalama başarısız oldu: {error}',
      cliErrorInvalidSectionNum:
        'Hata: Lütfen geçerli bir kısım numarası belirtin, ör.: bitig add:section 3 --title "Yeni Kısım"',
      cliErrorMissingChapterCoords:
        'Hata: Lütfen hedef bölüm koordinatlarını belirtin, ör.: bitig add:chapter 1.2 --title "Yeni Bölüm"',
      cliErrorInvalidSectionChapterFormat:
        'Hata: Geçersiz kısım/bölüm formatı. X.Y formatını kullanın (ör. 1.2)',
      cliErrorMissingMoveCoords:
        'Hata: Lütfen kaynak ve hedef bölüm koordinatlarını belirtin, ör.: bitig move:chapter 1.1 1.2',
      cliErrorMissingDeleteCoords:
        'Hata: Lütfen hedef bölümü belirtin, ör.: bitig delete:chapter 1.2',
      cliErrorMetadataInitFailed: 'Hata: Üstveri (metadata) oluşturucu başlatılamadı.',
      cliErrorMissingSearchQuery:
        'Hata: Lütfen bir arama sorgusu belirtin, ör.: bitig search "kuantum bilinci"',
      cliErrorMissingMetadataCoords:
        'Hata: Lütfen hedef bölüm koordinatlarını belirtin, ör.: bitig update:metadata 1.1 --synopsis "Özetim" --title "Başlığım"',
      cliErrorMissingMetadataOptions:
        'Hata: Güncellemek için --title veya --synopsis seçeneklerinden en az birini belirtin.',
      cliErrorFailedUpdateMetadata: 'Hata: Üstveri güncellenemedi: {error}',
      cliErrorMissingContextCoords:
        'Hata: Lütfen hedef bölüm koordinatlarını belirtin, ör.: bitig context 1.2',
      cliErrorMissingLearnScope:
        'Hata: Lütfen bir bellek kapsamı belirtin, ör.: bitig learn global veya bitig learn 1.3',
      cliErrorMissingLearnAction:
        'Hata: Lütfen en az bir işlem belirtin: --feedback, --style, --routine veya --clear.',
      cliMemoryCleared: '"{scope}" kapsamı için bellek başarıyla temizlendi.',
      cliMemoryLearned: '"{scope}" kapsamı için yeni öğeler başarıyla kaydedildi.',
      cliErrorFailedUpdateMemory: 'Hata: Bellek güncellenemedi: {error}',
      cliErrorFailedInitGuidelines: 'Hata: Kalite yönergeleri başlatılamadı: {error}',
      cliErrorMissingAnalyzeContextCoords:
        'Hata: Lütfen hedef bölümü belirtin, ör. bitig analyze:context 1.1',
      cliErrorMissingAnalyzeReportCoords:
        'Hata: Lütfen hedef bölümü belirtin, ör. bitig analyze:report 1.1 --file temp.json',
      cliErrorMissingAnalyzeReportFile: 'Hata: Lütfen --file ile analiz JSON dosyasını belirtin',
      cliErrorFailedPackageAnalyzeContext: 'Hata: Analiz bağlamı paketlenemedi: {error}',
      cliErrorFailedReportDiagnostics: 'Hata: Tanılamalar raporlanamadı: {error}',
      cliErrorUnsupportedMcpTransport:
        'Hata: Desteklenmeyen MCP taşıma modu "{transport}". "stdio" veya "http" kullanın.',
      cliErrorFailedStartMcpServer: 'Hata: MCP sunucusu başlatılamadı: {error}'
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
      cliErrorFailedSearch: 'Suche fehlgeschlagen:',
      cliErrorConfigNotFound: 'Fehler: Konfigurationsdatei nicht gefunden unter: {path}',
      cliHintInitProject: 'Verwenden Sie "bitig init", um ein neues Projekt zu initialisieren.',
      cliErrorInvalidCoords: 'Fehler: Ungültiges Koordinatenformat. Verwenden Sie das Format X.Y',
      cliErrorConfigAlreadyExists:
        'Fehler: In diesem Verzeichnis existiert bereits eine book.json-Datei!',
      cliDevServerShutdown: '\nEntwicklungsserver wird heruntergefahren...',
      cliErrorCaptureFailed: 'Fehler: Visuelle Erfassung fehlgeschlagen: {error}',
      cliErrorInvalidSectionNum:
        'Fehler: Bitte geben Sie eine gültige Abschnittsnummer an, z. B.: bitig add:section 3 --title "Neuer Abschnitt"',
      cliErrorMissingChapterCoords:
        'Fehler: Bitte geben Sie die Zielkapitelkoordinaten an, z. B.: bitig add:chapter 1.2 --title "Mein Kapitel"',
      cliErrorInvalidSectionChapterFormat:
        'Fehler: Ungültiges Abschnitts-/Kapitelformat. Verwenden Sie X.Y (z. B. 1.2)',
      cliErrorMissingMoveCoords:
        'Fehler: Bitte geben Sie Quell- und Zielkapitelkoordinaten an, z. B.: bitig move:chapter 1.1 1.2',
      cliErrorMissingDeleteCoords:
        'Fehler: Bitte geben Sie das Zielkapitel an, z. B.: bitig delete:chapter 1.2',
      cliErrorMetadataInitFailed: 'Fehler: Metadatengenerator konnte nicht initialisiert werden.',
      cliErrorMissingSearchQuery:
        'Fehler: Bitte geben Sie eine Suchanfrage an, z. B.: bitig search "Quantenbewusstsein"',
      cliErrorMissingMetadataCoords:
        'Fehler: Bitte geben Sie die Zielkapitelkoordinaten an, z. B.: bitig update:metadata 1.1 --synopsis "Meine Zusammenfassung" --title "Mein Titel"',
      cliErrorMissingMetadataOptions:
        'Fehler: Bitte geben Sie mindestens --title oder --synopsis zum Aktualisieren an.',
      cliErrorFailedUpdateMetadata: 'Fehler: Metadaten konnten nicht aktualisiert werden: {error}',
      cliErrorMissingContextCoords:
        'Fehler: Bitte geben Sie die Zielkapitelkoordinaten an, z. B.: bitig context 1.2',
      cliErrorMissingLearnScope:
        'Fehler: Bitte geben Sie einen Speicherbereich an, z. B.: bitig learn global oder bitig learn 1.3',
      cliErrorMissingLearnAction:
        'Fehler: Bitte geben Sie mindestens eine Aktion an: --feedback, --style, --routine oder --clear.',
      cliMemoryCleared: 'Speicher für Bereich "{scope}" erfolgreich geleert.',
      cliMemoryLearned: 'Neue Elemente für Bereich "{scope}" erfolgreich gespeichert.',
      cliErrorFailedUpdateMemory: 'Fehler: Speicher konnte nicht aktualisiert werden: {error}',
      cliErrorFailedInitGuidelines:
        'Fehler: Qualitätsrichtlinien konnten nicht initialisiert werden: {error}',
      cliErrorMissingAnalyzeContextCoords:
        'Fehler: Bitte geben Sie das Zielkapitel an, z. B. bitig analyze:context 1.1',
      cliErrorMissingAnalyzeReportCoords:
        'Fehler: Bitte geben Sie das Zielkapitel an, z. B. bitig analyze:report 1.1 --file temp.json',
      cliErrorMissingAnalyzeReportFile:
        'Fehler: Bitte geben Sie die Analyse-JSON-Datei mit --file an',
      cliErrorFailedPackageAnalyzeContext:
        'Fehler: Analysekontext konnte nicht paketiert werden: {error}',
      cliErrorFailedReportDiagnostics: 'Fehler: Diagnosebericht fehlgeschlagen: {error}',
      cliErrorUnsupportedMcpTransport:
        'Fehler: Nicht unterstützter MCP-Transport "{transport}". Verwenden Sie "stdio" oder "http".',
      cliErrorFailedStartMcpServer: 'Fehler: MCP-Server konnte nicht gestartet werden: {error}'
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
      cliErrorFailedSearch: 'Búsqueda fallida:',
      cliErrorConfigNotFound: 'Error: Archivo de configuración no encontrado en: {path}',
      cliHintInitProject: 'Use "bitig init" para inicializar un nuevo proyecto.',
      cliErrorInvalidCoords: 'Error: Formato de coordenadas inválido. Use el formato X.Y',
      cliErrorConfigAlreadyExists: 'Error: ¡Ya existe un archivo book.json en este directorio!',
      cliDevServerShutdown: '\nDeteniendo servidor de desarrollo...',
      cliErrorCaptureFailed: 'Error: Falló la captura visual: {error}',
      cliErrorInvalidSectionNum:
        'Error: Especifique un número de sección válido, p. ej.: bitig add:section 3 --title "Nueva Sección"',
      cliErrorMissingChapterCoords:
        'Error: Especifique las coordenadas del capítulo, p. ej.: bitig add:chapter 1.2 --title "Mi Capítulo"',
      cliErrorInvalidSectionChapterFormat:
        'Error: Formato de sección/capítulo inválido. Use X.Y (p. ej. 1.2)',
      cliErrorMissingMoveCoords:
        'Error: Especifique las coordenadas de origen y destino, p. ej.: bitig move:chapter 1.1 1.2',
      cliErrorMissingDeleteCoords:
        'Error: Especifique el capítulo objetivo, p. ej.: bitig delete:chapter 1.2',
      cliErrorMetadataInitFailed: 'Error: No se pudo inicializar el generador de metadatos.',
      cliErrorMissingSearchQuery:
        'Error: Especifique una consulta de búsqueda, p. ej.: bitig search "conciencia cuántica"',
      cliErrorMissingMetadataCoords:
        'Error: Especifique las coordenadas del capítulo, p. ej.: bitig update:metadata 1.1 --synopsis "Mi Sinopsis" --title "Mi Título"',
      cliErrorMissingMetadataOptions:
        'Error: Especifique al menos una opción (--title o --synopsis) para actualizar.',
      cliErrorFailedUpdateMetadata: 'Error: No se pudieron actualizar los metadatos: {error}',
      cliErrorMissingContextCoords:
        'Error: Especifique las coordenadas del capítulo, p. ej.: bitig context 1.2',
      cliErrorMissingLearnScope:
        'Error: Especifique un ámbito de memoria, p. ej.: bitig learn global o bitig learn 1.3',
      cliErrorMissingLearnAction:
        'Error: Especifique al menos una acción: --feedback, --style, --routine o --clear.',
      cliMemoryCleared: 'Memoria limpiada correctamente para el ámbito "{scope}".',
      cliMemoryLearned: 'Nuevos elementos guardados correctamente para el ámbito "{scope}".',
      cliErrorFailedUpdateMemory: 'Error: No se pudo actualizar la memoria: {error}',
      cliErrorFailedInitGuidelines: 'Error: No se pudieron inicializar las directrices: {error}',
      cliErrorMissingAnalyzeContextCoords:
        'Error: Especifique el capítulo objetivo, p. ej. bitig analyze:context 1.1',
      cliErrorMissingAnalyzeReportCoords:
        'Error: Especifique el capítulo objetivo, p. ej. bitig analyze:report 1.1 --file temp.json',
      cliErrorMissingAnalyzeReportFile: 'Error: Proporcione el archivo JSON de análisis con --file',
      cliErrorFailedPackageAnalyzeContext: 'Error: No se pudo empaquetar el contexto: {error}',
      cliErrorFailedReportDiagnostics: 'Error: No se pudieron reportar los diagnósticos: {error}',
      cliErrorUnsupportedMcpTransport:
        'Error: Transporte MCP no soportado "{transport}". Use "stdio" o "http".',
      cliErrorFailedStartMcpServer: 'Error: No se pudo iniciar el servidor MCP: {error}'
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
      cliErrorFailedSearch: 'Échec de la recherche:',
      cliErrorConfigNotFound: 'Erreur: Fichier de configuration introuvable à: {path}',
      cliHintInitProject: 'Utilisez "bitig init" pour initialiser un nouveau projet.',
      cliErrorInvalidCoords: 'Erreur: Format de coordonnées invalide. Utilisez le format X.Y',
      cliErrorConfigAlreadyExists: 'Erreur: Un fichier book.json existe déjà dans ce répertoire!',
      cliDevServerShutdown: '\nArrêt du serveur de développement...',
      cliErrorCaptureFailed: 'Erreur: Échec de la capture visuelle: {error}',
      cliErrorInvalidSectionNum:
        'Erreur: Veuillez spécifier un numéro de section valide, ex.: bitig add:section 3 --title "Nouvelle Section"',
      cliErrorMissingChapterCoords:
        'Erreur: Veuillez spécifier les coordonnées du chapitre, ex.: bitig add:chapter 1.2 --title "Mon Chapitre"',
      cliErrorInvalidSectionChapterFormat:
        'Erreur: Format section/chapitre invalide. Utilisez X.Y (ex. 1.2)',
      cliErrorMissingMoveCoords:
        'Erreur: Veuillez spécifier les coordonnées source et cible, ex.: bitig move:chapter 1.1 1.2',
      cliErrorMissingDeleteCoords:
        'Erreur: Veuillez spécifier le chapitre cible, ex.: bitig delete:chapter 1.2',
      cliErrorMetadataInitFailed: "Erreur: Échec de l'initialisation du générateur de métadonnées.",
      cliErrorMissingSearchQuery:
        'Erreur: Veuillez spécifier une requête de recherche, ex.: bitig search "conscience quantique"',
      cliErrorMissingMetadataCoords:
        'Erreur: Veuillez spécifier les coordonnées du chapitre, ex.: bitig update:metadata 1.1 --synopsis "Mon Résumé" --title "Mon Titre"',
      cliErrorMissingMetadataOptions:
        'Erreur: Veuillez spécifier au moins --title ou --synopsis pour mettre à jour.',
      cliErrorFailedUpdateMetadata: 'Erreur: Échec de la mise à jour des métadonnées: {error}',
      cliErrorMissingContextCoords:
        'Erreur: Veuillez spécifier les coordonnées du chapitre, ex.: bitig context 1.2',
      cliErrorMissingLearnScope:
        'Erreur: Veuillez spécifier une portée mémoire, ex.: bitig learn global ou bitig learn 1.3',
      cliErrorMissingLearnAction:
        'Erreur: Veuillez spécifier au moins une action: --feedback, --style, --routine ou --clear.',
      cliMemoryCleared: 'Mémoire effacée avec succès pour la portée "{scope}".',
      cliMemoryLearned: 'Nouveaux éléments enregistrés avec succès pour la portée "{scope}".',
      cliErrorFailedUpdateMemory: 'Erreur: Échec de la mise à jour de la mémoire: {error}',
      cliErrorFailedInitGuidelines: "Erreur: Échec de l'initialisation des directives: {error}",
      cliErrorMissingAnalyzeContextCoords:
        'Erreur: Veuillez spécifier le chapitre cible, ex. bitig analyze:context 1.1',
      cliErrorMissingAnalyzeReportCoords:
        'Erreur: Veuillez spécifier le chapitre cible, ex. bitig analyze:report 1.1 --file temp.json',
      cliErrorMissingAnalyzeReportFile:
        "Erreur: Veuillez fournir le fichier JSON d'analyse avec --file",
      cliErrorFailedPackageAnalyzeContext: "Erreur: Échec de l'empaquetage du contexte: {error}",
      cliErrorFailedReportDiagnostics: 'Erreur: Échec du rapport de diagnostics: {error}',
      cliErrorUnsupportedMcpTransport:
        'Erreur: Transport MCP non pris en charge "{transport}". Utilisez "stdio" ou "http".',
      cliErrorFailedStartMcpServer: 'Erreur: Échec du démarrage du serveur MCP: {error}'
    }
  };

  public static get(
    key: string,
    lang: string = 'en',
    vars?: Record<string, string | number>
  ): string {
    const normalizedLang = this.messages[lang] ? lang : 'en';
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
