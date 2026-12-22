// SYNWAVE-STUDIO - src/locales/en.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// SYNWAVE - Studio texts, English (the reference for the keys). GPL-3.0-or-later.
export const en = {
  dashboard: "Dashboard", broadcast: "Broadcast", profiles: "Profiles", validation: "Validation", rf: "RF", analyzer: "Analyzer",
  pa: "Power amplifier", sync: "Synchronisation", power: "Power supply", network: "Network", alarms: "Alarms", maintenance: "Maintenance",
  security: "Security", pending: "Not implemented yet", language: "Language",

  loginTitle: "Sign in", loginIntro: "Use a token from the security file of the server.", token: "Token",
  serverTooOld: "This server cannot say who the token belongs to. Update SYNWAVE-SERVER.",
  remember: "Remember me in this browser", rememberHint: "Unchecked, the token stays in memory only and is gone when the page closes.",
  signIn: "Sign in", signingIn: "Signing in…", signOut: "Sign out",

  connected: "Live", reconnecting: "Live channel closed; asking every 2 s", offline: "No answer from the server",
  simulated: "Simulated subsystem: nothing here is real hardware.", noTransmit: "Transmission inhibited. No action here starts transmission.",
  transmitterState: "Transmitter", rfCondition: "RF condition", user: "User", roleNote: "Only what your role may do is offered; the server checks every order.",
  criticalAlarms: "Critical alarms",
  role_viewer: "Viewer", role_operator: "Operator", role_engineer: "Engineer", role_service: "Service", role_administrator: "Administrator",
  muteState: "Mute request", mute_REQUESTED: "Requested, not confirmed", mute_CONFIRMED: "Confirmed by a reading", mute_UNCONFIRMED: "Not confirmed: RF may not be muted",
  mute_NO_REPORT: "No mute confirmation reported", mute_UNKNOWN: "Unknown",
  muteRequest: "Request RF mute", muteConfirm: "Ask the server to mute RF? This only mutes; it never starts transmission.",
  muteSent: "Mute requested. Check the RF condition.", clearFault: "Clear fault",
  clearConfirm: "Clear this latched fault? The server does it only if the cause is gone.",
  noConfigure: "Your role may not change the configuration.",

  tx_STOPPED: "Stopped", tx_VALIDATING: "Validating", tx_PREPARING: "Preparing", tx_READY_MUTED: "Ready, muted", tx_TX_ACTIVE: "Transmitting",
  tx_STOPPING: "Stopping", tx_FAULT_MUTED: "Muted by a fault", tx_RECOVERY_REQUIRED: "Recovery required",
  rf_MUTED: "Muted", rf_ACTIVE: "RF active", "rf_FAULT-MUTED": "Muted by a fault", rf_UNKNOWN: "Unknown",

  health: "Subsystem health", health_UNKNOWN: "Unknown", health_STARTING: "Starting", health_ONLINE: "Online", health_DEGRADED: "Degraded",
  health_WARNING: "Warning", health_ERROR: "Error", health_CRITICAL: "Critical", health_MAINTENANCE: "Maintenance", health_OFFLINE: "Offline",
  generation: "Configuration generation", blockers: "Transmit conditions not met", noBlockers: "None reported",
  telemetry: "Telemetry", metric: "Metric", value: "Value", quality: "Quality", age: "Age",
  notFresh: "No recent news from the server: what is shown is old or unknown.",
  statusPanel: "Transmitter status", moreAlarms: "More active alarms in the Alarms area", readingsBad: "Not usable", lastTelemetry: "Last telemetry",
  noTelemetry: "No telemetry received", telemetryOld: "Telemetry is old: do not rely on these values.",
  q_VALID: "Valid", q_STALE: "Stale", q_INVALID: "Invalid", q_UNAVAILABLE: "Unavailable", q_SENSOR_FAULT: "Sensor fault",
  q_OUT_OF_RANGE: "Out of range", q_SATURATED: "Saturated",

  activeAlarms: "Active alarms", closedAlarms: "Closed alarms", noAlarms: "No alarms", latched: "Latched", acknowledge: "Acknowledge",
  acknowledgedBy: "Acknowledged by", since: "Since", sev_INFO: "Information", sev_WARNING: "Warning", sev_ERROR: "Error",
  sev_CRITICAL: "Critical",
  events: "Events", noEvents: "No events since this session started", eventsGap: "Some events may be missing from this list.",
  eventsNeedLive: "Events arrive on the live channel, which is closed now.",

  configTitle: "Configuration transaction", configIntro: "A completed transaction changes parameters only. It never arms or transmits.",
  currentSettings: "Settings in force", noSettings: "None", newTransaction: "New transaction", settingName: "Name", settingType: "Type",
  type_number: "Number", type_text: "Text", type_boolean: "Boolean", addRow: "Add setting", removeRow: "Remove", create: "Create",
  invalidSettings: "Names start with a lower-case letter (letters, digits, _ and .), without repeats; every value must match its type.",
  transaction: "Transaction", state: "State", baseGeneration: "Base generation", targetGeneration: "Target generation", deadline: "Expires",
  report: "Validation report", blockedBy: "The commit is blocked by",
  commitConfirm: "Commit this change? It changes parameters and does not transmit.", confirm: "Confirm", cancel: "Cancel",

  cfg_CREATED: "Created", cfg_STAGED: "Staged", cfg_VALIDATED: "Validated", cfg_PREPARED: "Prepared", cfg_COMMITTED: "Committed",
  cfg_COMPLETE: "Complete", cfg_REJECTED: "Rejected", cfg_ABORTED: "Aborted", cfg_EXPIRED: "Expired",
  cfg_ROLLBACK_REQUIRED: "Rollback required",
  step_stage: "Stage", step_validate: "Validate", step_prepare: "Prepare", step_commit: "Commit", step_abort: "Abort",
  result_PASS: "Passed", result_WARNING: "Warning", result_BLOCK: "Blocks", result_NOT_APPLICABLE: "Not applicable",
  result_NOT_EVALUATED: "Not evaluated",
  guard_VALIDATED_AND_PREPARED: "Validated and prepared", guard_NOT_EXPIRED: "Not expired", guard_SAME_BOOT: "Same server start",
  guard_BASE_GENERATION: "Built on the configuration in force", guard_TARGET_GENERATION: "Next generation",
  guard_SAME_DIGEST: "Same content", guard_MUTE_CONFIRMED: "Mute confirmed", guard_DISARMED: "Disarmed",
  guard_HARDWARE_COMPATIBLE: "Compatible hardware", guard_NO_LATCHED_FAULT: "No latched fault",

  err_INVALID_SCHEMA: "The server did not accept the content of the request.", err_PAYLOAD_TOO_LARGE: "The request is too large.",
  err_UNAUTHENTICATED: "The token was not accepted.",
  err_PERMISSION_DENIED: "Refused: your role may not do this.",
  err_NOT_FOUND: "The server does not have it.", err_STALE_REVISION: "The configuration changed meanwhile. Start again.",
  err_STALE_COMMAND: "Refused by its time. Check the clock of this computer.", err_ID_CONFLICT: "That identifier was already used.",
  err_INVALID_STATE: "The current state does not allow it.", err_INCOMPATIBLE_HARDWARE: "The validation did not pass.",
  err_INTERLOCK_OPEN: "A safety condition does not hold.", err_RESOURCE_EXHAUSTED: "The server cannot take more of these now.",
  err_RATE_LIMITED: "Too many failed attempts. Wait a minute.", err_BUSY: "The subsystem is not answering.",
  err_INTERNAL_FAULT: "Internal fault of the server.",
  err_NETWORK: "No answer from the server. It is not known whether the order was applied; check the state.",
};

export type Texts = typeof en;
export type Key = keyof Texts;
