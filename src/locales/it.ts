// SYNWAVE-STUDIO - src/locales/it.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// SYNWAVE - Studio texts, Italian. GPL-3.0-or-later.
import type { Texts } from "./en";

export const it: Texts = {
  dashboard: "Pannello", broadcast: "Trasmissione", profiles: "Profili", validation: "Validazione", rf: "RF", analyzer: "Analizzatore",
  pa: "Amplificatore", sync: "Sincronizzazione", power: "Alimentazione", network: "Rete", alarms: "Allarmi", maintenance: "Manutenzione",
  security: "Sicurezza", pending: "Non ancora implementato", language: "Lingua",

  loginTitle: "Accesso", loginIntro: "Usa un token del file di sicurezza del server.",
  serverTooOld: "Questo server non sa dire di chi è il token. Aggiorna SYNWAVE-SERVER.",
  token: "Token", remember: "Ricordami in questo browser",
  rememberHint: "Senza la spunta il token resta solo in memoria e sparisce alla chiusura della pagina.",
  signIn: "Entra", signingIn: "Accesso in corso…", signOut: "Esci",

  connected: "In diretta", reconnecting: "Canale in diretta chiuso; interrogazione ogni 2 s", offline: "Il server non risponde",
  simulated: "Sottosistema simulato: nulla qui è hardware reale.",
  noTransmit: "Trasmissione inibita. Nessuna azione qui avvia la trasmissione.",
  transmitterState: "Trasmettitore", rfCondition: "Condizione RF", user: "Utente", roleNote: "È offerto solo ciò che il tuo ruolo può fare; il server controlla ogni ordine.",
  criticalAlarms: "Allarmi critici",
  role_viewer: "Osservatore", role_operator: "Operatore", role_engineer: "Ingegnere", role_service: "Assistenza tecnica",
  role_administrator: "Amministratore",
  muteRequest: "Richiedi silenziamento RF",
  muteConfirm: "Chiedere al server di silenziare la RF? Silenzia soltanto; non avvia mai la trasmissione.",
  muteSent: "Silenziamento richiesto. Controlla la condizione RF.", clearFault: "Cancella guasto",
  clearConfirm: "Cancellare questo guasto memorizzato? Il server lo fa solo se la causa è sparita.",
  noConfigure: "Il tuo ruolo non può modificare la configurazione.",

  tx_STOPPED: "Fermo", tx_VALIDATING: "In validazione", tx_PREPARING: "In preparazione", tx_READY_MUTED: "Pronto, muto",
  tx_TX_ACTIVE: "In trasmissione", tx_STOPPING: "In arresto", tx_FAULT_MUTED: "Silenziato da un guasto",
  tx_RECOVERY_REQUIRED: "Richiede ripristino",
  rf_MUTED: "Silenziata", rf_ACTIVE: "RF attiva", "rf_FAULT-MUTED": "Silenziata da un guasto", rf_UNKNOWN: "Sconosciuta",

  health: "Salute del sottosistema", health_UNKNOWN: "Sconosciuta", health_STARTING: "In avvio", health_ONLINE: "In linea",
  health_DEGRADED: "Degradata", health_WARNING: "Avviso", health_ERROR: "Errore", health_CRITICAL: "Critica",
  health_MAINTENANCE: "Manutenzione", health_OFFLINE: "Fuori linea",
  generation: "Generazione della configurazione", blockers: "Condizioni di trasmissione non soddisfatte", noBlockers: "Nessuna segnalata",
  telemetry: "Telemetria", metric: "Misura", value: "Valore", quality: "Qualità", age: "Età",
  notFresh: "Nessuna notizia recente dal server: ciò che si vede è vecchio o sconosciuto.",
  q_VALID: "Valido", q_STALE: "Scaduto", q_INVALID: "Non valido", q_UNAVAILABLE: "Non disponibile", q_SENSOR_FAULT: "Guasto del sensore",
  q_OUT_OF_RANGE: "Fuori intervallo", q_SATURATED: "Saturo",

  activeAlarms: "Allarmi attivi", closedAlarms: "Allarmi chiusi", noAlarms: "Nessun allarme", latched: "Memorizzato",
  acknowledge: "Riconosci", acknowledgedBy: "Riconosciuto da", since: "Dal", sev_INFO: "Informazione", sev_WARNING: "Avviso",
  sev_ERROR: "Errore", sev_CRITICAL: "Critico",
  events: "Eventi", noEvents: "Nessun evento dall'inizio di questa sessione",
  eventsGap: "In questo elenco potrebbero mancare eventi.",
  eventsNeedLive: "Gli eventi arrivano dal canale in diretta, ora chiuso.",

  configTitle: "Transazione di configurazione",
  configIntro: "Una transazione completata cambia solo parametri. Non arma e non trasmette mai.",
  currentSettings: "Impostazioni in vigore", noSettings: "Nessuna", newTransaction: "Nuova transazione", settingName: "Nome",
  settingType: "Tipo", type_number: "Numero", type_text: "Testo", type_boolean: "Booleano", addRow: "Aggiungi impostazione",
  removeRow: "Rimuovi", create: "Crea",
  invalidSettings: "I nomi iniziano con una minuscola (lettere, cifre, _ e .), senza ripetizioni; ogni valore deve rispettare il tipo.",
  transaction: "Transazione", state: "Stato", baseGeneration: "Generazione di partenza", targetGeneration: "Generazione di destinazione",
  deadline: "Scade", report: "Rapporto di validazione", blockedBy: "L'applicazione è bloccata da",
  commitConfirm: "Applicare la modifica? Cambia parametri e non trasmette.", confirm: "Conferma", cancel: "Annulla",

  cfg_CREATED: "Creata", cfg_STAGED: "Caricata", cfg_VALIDATED: "Validata", cfg_PREPARED: "Preparata", cfg_COMMITTED: "Applicata",
  cfg_COMPLETE: "Completata", cfg_REJECTED: "Respinta", cfg_ABORTED: "Interrotta", cfg_EXPIRED: "Scaduta",
  cfg_ROLLBACK_REQUIRED: "Richiede annullamento",
  step_stage: "Carica", step_validate: "Valida", step_prepare: "Prepara", step_commit: "Applica", step_abort: "Interrompi",
  result_PASS: "Superata", result_WARNING: "Avviso", result_BLOCK: "Blocca", result_NOT_APPLICABLE: "Non applicabile",
  result_NOT_EVALUATED: "Non valutata",
  guard_VALIDATED_AND_PREPARED: "Validata e preparata", guard_NOT_EXPIRED: "Non scaduta", guard_SAME_BOOT: "Stesso avvio del server",
  guard_BASE_GENERATION: "Basata sulla configurazione in vigore", guard_TARGET_GENERATION: "Generazione successiva",
  guard_SAME_DIGEST: "Stesso contenuto", guard_MUTE_CONFIRMED: "Silenziamento confermato", guard_DISARMED: "Disarmato",
  guard_HARDWARE_COMPATIBLE: "Hardware compatibile", guard_NO_LATCHED_FAULT: "Nessun guasto memorizzato",

  err_INVALID_SCHEMA: "Il server non ha accettato il contenuto della richiesta.", err_PAYLOAD_TOO_LARGE: "La richiesta è troppo grande.",
  err_UNAUTHENTICATED: "Il token non è stato accettato.",
  err_PERMISSION_DENIED: "Rifiutato: il tuo ruolo non può farlo.",
  err_NOT_FOUND: "Il server non ce l'ha.", err_STALE_REVISION: "La configurazione è cambiata nel frattempo. Ricomincia.",
  err_STALE_COMMAND: "Rifiutato per l'orario. Controlla l'orologio di questo computer.",
  err_ID_CONFLICT: "Quell'identificativo è già stato usato.", err_INVALID_STATE: "Lo stato attuale non lo consente.",
  err_INCOMPATIBLE_HARDWARE: "La validazione non è superata.", err_INTERLOCK_OPEN: "Una condizione di sicurezza non è soddisfatta.",
  err_RESOURCE_EXHAUSTED: "Il server ora non può accettarne altri.", err_RATE_LIMITED: "Troppi tentativi falliti. Attendi un minuto.",
  err_BUSY: "Il sottosistema non risponde.", err_INTERNAL_FAULT: "Guasto interno del server.",
  err_NETWORK: "Il server non risponde. Non si sa se l'ordine è stato applicato; controlla lo stato.",
};
