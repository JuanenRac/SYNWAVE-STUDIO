// SYNWAVE-STUDIO - src/locales/de.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// SYNWAVE - Studio texts, German. GPL-3.0-or-later.
import type { Texts } from "./en";

export const de: Texts = {
  dashboard: "Übersicht", broadcast: "Ausstrahlung", profiles: "Profile", validation: "Prüfung", rf: "HF", analyzer: "Analysator",
  pa: "Endstufe", sync: "Synchronisation", power: "Stromversorgung", network: "Netzwerk", alarms: "Alarme", maintenance: "Wartung",
  security: "Sicherheit", pending: "Noch nicht umgesetzt", language: "Sprache",

  loginTitle: "Anmelden", loginIntro: "Verwenden Sie ein Token aus der Sicherheitsdatei des Servers.",
  serverTooOld: "Dieser Server kann nicht sagen, wem das Token gehört. Aktualisieren Sie SYNWAVE-SERVER.",
  token: "Token", remember: "In diesem Browser merken",
  rememberHint: "Ohne Haken bleibt das Token nur im Speicher und ist beim Schließen der Seite weg.",
  signIn: "Anmelden", signingIn: "Anmeldung läuft…", signOut: "Abmelden",

  connected: "Live", reconnecting: "Live-Kanal geschlossen; Abfrage alle 2 s", offline: "Keine Antwort vom Server",
  simulated: "Simuliertes Teilsystem: nichts hier ist echte Hardware.",
  noTransmit: "Senden gesperrt. Keine Aktion hier startet das Senden.",
  transmitterState: "Sender", rfCondition: "HF-Zustand", user: "Benutzer", roleNote: "Angeboten wird nur, was Ihre Rolle darf; der Server prüft jeden Befehl.",
  criticalAlarms: "Kritische Alarme",
  role_viewer: "Betrachter", role_operator: "Bediener", role_engineer: "Ingenieur", role_service: "Service",
  role_administrator: "Administrator",
  muteRequest: "HF-Stummschaltung anfordern",
  muteConfirm: "Den Server bitten, die HF stummzuschalten? Das schaltet nur stumm und startet nie das Senden.",
  muteSent: "Stummschaltung angefordert. Prüfen Sie den HF-Zustand.", clearFault: "Fehler löschen",
  clearConfirm: "Diesen gespeicherten Fehler löschen? Der Server tut es nur, wenn die Ursache weg ist.",
  noConfigure: "Ihre Rolle darf die Konfiguration nicht ändern.",

  tx_STOPPED: "Gestoppt", tx_VALIDATING: "Wird geprüft", tx_PREPARING: "Wird vorbereitet", tx_READY_MUTED: "Bereit, stumm",
  tx_TX_ACTIVE: "Sendet", tx_STOPPING: "Wird gestoppt", tx_FAULT_MUTED: "Durch Fehler stumm", tx_RECOVERY_REQUIRED: "Wiederherstellung nötig",
  rf_MUTED: "Stumm", rf_ACTIVE: "HF aktiv", "rf_FAULT-MUTED": "Durch Fehler stumm", rf_UNKNOWN: "Unbekannt",

  health: "Zustand des Teilsystems", health_UNKNOWN: "Unbekannt", health_STARTING: "Startet", health_ONLINE: "Online",
  health_DEGRADED: "Eingeschränkt", health_WARNING: "Warnung", health_ERROR: "Fehler", health_CRITICAL: "Kritisch",
  health_MAINTENANCE: "Wartung", health_OFFLINE: "Offline",
  generation: "Konfigurationsgeneration", blockers: "Nicht erfüllte Sendebedingungen", noBlockers: "Keine gemeldet",
  telemetry: "Telemetrie", metric: "Messgröße", value: "Wert", quality: "Qualität", age: "Alter",
  notFresh: "Keine aktuellen Meldungen vom Server: die Anzeige ist alt oder unbekannt.",
  statusPanel: "Senderstatus", moreAlarms: "Weitere aktive Alarme im Bereich Alarme", readingsBad: "Nicht verwendbar", lastTelemetry: "Letzte Telemetrie",
  noTelemetry: "Keine Telemetrie empfangen", telemetryOld: "Die Telemetrie ist alt: diesen Werten nicht vertrauen.",
  q_VALID: "Gültig", q_STALE: "Veraltet", q_INVALID: "Ungültig", q_UNAVAILABLE: "Nicht verfügbar", q_SENSOR_FAULT: "Sensorfehler",
  q_OUT_OF_RANGE: "Außerhalb des Bereichs", q_SATURATED: "Übersteuert",

  activeAlarms: "Aktive Alarme", closedAlarms: "Beendete Alarme", noAlarms: "Keine Alarme", latched: "Gespeichert",
  acknowledge: "Quittieren", acknowledgedBy: "Quittiert von", since: "Seit", sev_INFO: "Hinweis", sev_WARNING: "Warnung",
  sev_ERROR: "Fehler", sev_CRITICAL: "Kritisch",
  events: "Ereignisse", noEvents: "Keine Ereignisse seit Beginn dieser Sitzung",
  eventsGap: "In dieser Liste können Ereignisse fehlen.",
  eventsNeedLive: "Ereignisse kommen über den Live-Kanal, der gerade geschlossen ist.",

  configTitle: "Konfigurationstransaktion",
  configIntro: "Eine abgeschlossene Transaktion ändert nur Parameter. Sie schärft nie und sendet nie.",
  currentSettings: "Gültige Einstellungen", noSettings: "Keine", newTransaction: "Neue Transaktion", settingName: "Name",
  settingType: "Typ", type_number: "Zahl", type_text: "Text", type_boolean: "Wahrheitswert", addRow: "Einstellung hinzufügen",
  removeRow: "Entfernen", create: "Anlegen",
  invalidSettings: "Namen beginnen mit einem Kleinbuchstaben (Buchstaben, Ziffern, _ und .), ohne Wiederholung; jeder Wert muss zum Typ passen.",
  transaction: "Transaktion", state: "Status", baseGeneration: "Ausgangsgeneration", targetGeneration: "Zielgeneration",
  deadline: "Läuft ab", report: "Prüfbericht", blockedBy: "Das Übernehmen wird blockiert durch",
  commitConfirm: "Änderung übernehmen? Sie ändert Parameter und sendet nicht.", confirm: "Bestätigen", cancel: "Abbrechen",

  cfg_CREATED: "Angelegt", cfg_STAGED: "Vorgemerkt", cfg_VALIDATED: "Geprüft", cfg_PREPARED: "Vorbereitet",
  cfg_COMMITTED: "Übernommen", cfg_COMPLETE: "Abgeschlossen", cfg_REJECTED: "Abgelehnt", cfg_ABORTED: "Abgebrochen",
  cfg_EXPIRED: "Abgelaufen", cfg_ROLLBACK_REQUIRED: "Rücknahme nötig",
  step_stage: "Vormerken", step_validate: "Prüfen", step_prepare: "Vorbereiten", step_commit: "Übernehmen", step_abort: "Abbrechen",
  result_PASS: "Bestanden", result_WARNING: "Warnung", result_BLOCK: "Blockiert", result_NOT_APPLICABLE: "Nicht zutreffend",
  result_NOT_EVALUATED: "Nicht ausgewertet",
  guard_VALIDATED_AND_PREPARED: "Geprüft und vorbereitet", guard_NOT_EXPIRED: "Nicht abgelaufen",
  guard_SAME_BOOT: "Gleicher Serverstart", guard_BASE_GENERATION: "Auf der gültigen Konfiguration aufgebaut",
  guard_TARGET_GENERATION: "Nächste Generation", guard_SAME_DIGEST: "Gleicher Inhalt", guard_MUTE_CONFIRMED: "Stummschaltung bestätigt",
  guard_DISARMED: "Entschärft", guard_HARDWARE_COMPATIBLE: "Passende Hardware", guard_NO_LATCHED_FAULT: "Kein gespeicherter Fehler",

  err_INVALID_SCHEMA: "Der Server hat den Inhalt der Anfrage nicht angenommen.", err_PAYLOAD_TOO_LARGE: "Die Anfrage ist zu groß.",
  err_UNAUTHENTICATED: "Das Token wurde nicht angenommen.",
  err_PERMISSION_DENIED: "Abgelehnt: Ihre Rolle darf das nicht.",
  err_NOT_FOUND: "Der Server hat das nicht.", err_STALE_REVISION: "Die Konfiguration hat sich inzwischen geändert. Neu beginnen.",
  err_STALE_COMMAND: "Wegen der Uhrzeit abgelehnt. Prüfen Sie die Uhr dieses Rechners.",
  err_ID_CONFLICT: "Diese Kennung wurde schon verwendet.", err_INVALID_STATE: "Der aktuelle Zustand erlaubt das nicht.",
  err_INCOMPATIBLE_HARDWARE: "Die Prüfung wurde nicht bestanden.", err_INTERLOCK_OPEN: "Eine Sicherheitsbedingung ist nicht erfüllt.",
  err_RESOURCE_EXHAUSTED: "Der Server nimmt derzeit nichts mehr an.", err_RATE_LIMITED: "Zu viele Fehlversuche. Eine Minute warten.",
  err_BUSY: "Das Teilsystem antwortet nicht.", err_INTERNAL_FAULT: "Interner Fehler des Servers.",
  err_NETWORK: "Keine Antwort vom Server. Ob der Befehl ausgeführt wurde, ist unbekannt; Zustand prüfen.",
};
