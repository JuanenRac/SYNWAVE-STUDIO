// =============================================================================
// SYNWAVE - src/api/types.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The shapes of the SYNWAVE-SERVER API (draft, docs/API.md of the server).

import type { ChainNetwork } from "../chainNetwork";

export const QUALITIES = ["VALID", "STALE", "INVALID", "UNAVAILABLE", "SENSOR_FAULT", "OUT_OF_RANGE", "SATURATED"] as const;
export type Quality = (typeof QUALITIES)[number];

export const HEALTHS = ["UNKNOWN", "STARTING", "ONLINE", "DEGRADED", "WARNING", "ERROR", "CRITICAL", "MAINTENANCE", "OFFLINE"] as const;
export type Health = (typeof HEALTHS)[number];

export const SEVERITIES = ["INFO", "WARNING", "ERROR", "CRITICAL"] as const;
export type Severity = (typeof SEVERITIES)[number];

export const TRANSMITTER_STATES = [
  "STOPPED", "VALIDATING", "PREPARING", "READY_MUTED", "TX_ACTIVE", "STOPPING", "FAULT_MUTED", "RECOVERY_REQUIRED",
] as const;
export type TransmitterState = (typeof TRANSMITTER_STATES)[number];

export const RF_CONDITIONS = ["MUTED", "ACTIVE", "FAULT-MUTED", "UNKNOWN"] as const;
export type RfCondition = (typeof RF_CONDITIONS)[number];

export const MUTE_STATUSES = ["REQUESTED", "CONFIRMED", "UNCONFIRMED"] as const;
export type MuteStatus = (typeof MUTE_STATUSES)[number];

/** The last request to mute and what was read since. A server that does not track it never sends it. */
export interface MuteRequest {
  status: MuteStatus;
  requested_at: string;
  deadline: string;
}

export const REFERENCE_SOURCES = ["GNSS", "EXTERNAL_10MHZ", "EXTERNAL_1PPS", "NONE"] as const;
export type ReferenceSource = (typeof REFERENCE_SOURCES)[number];

/** The time reference; `lost_at` and the seconds left are null while there is one. */
export interface ReferenceView {
  source: ReferenceSource | null;
  lost_at: string | null;
  remaining_s: { fm: number | null; dab: number | null };
}

export const CONFIG_STATES = [
  "CREATED", "STAGED", "VALIDATED", "PREPARED", "COMMITTED", "COMPLETE", "REJECTED", "ABORTED", "EXPIRED", "ROLLBACK_REQUIRED",
] as const;
export type ConfigState = (typeof CONFIG_STATES)[number];

export const RULE_RESULTS = ["PASS", "WARNING", "BLOCK", "NOT_APPLICABLE", "NOT_EVALUATED"] as const;
export type RuleResult = (typeof RULE_RESULTS)[number];

export const COMMIT_GUARDS = [
  "VALIDATED_AND_PREPARED", "NOT_EXPIRED", "SAME_BOOT", "BASE_GENERATION", "TARGET_GENERATION", "SAME_DIGEST", "MUTE_CONFIRMED", "DISARMED",
  "HARDWARE_COMPATIBLE", "NO_LATCHED_FAULT",
] as const;
export type CommitGuard = (typeof COMMIT_GUARDS)[number];

export const API_CODES = [
  "INVALID_SCHEMA", "PAYLOAD_TOO_LARGE", "UNAUTHENTICATED", "PERMISSION_DENIED", "NOT_FOUND", "STALE_REVISION", "STALE_COMMAND", "ID_CONFLICT",
  "INVALID_STATE", "INCOMPATIBLE_HARDWARE", "INTERLOCK_OPEN", "RESOURCE_EXHAUSTED", "RATE_LIMITED", "BUSY", "INTERNAL_FAULT",
  "LOCAL_ONLY", "FAULT_LATCHED", "EXPIRED", "UNSUPPORTED_CAPABILITY", "MODE_NOT_SUPPORTED",
] as const;
export type ApiCode = (typeof API_CODES)[number];

export const ACTIONS = ["read", "acknowledge", "configure", "inhibit", "clear_fault", "audit", "simulate", "programme", "administer", "arm", "transmit", "level_ceiling", "factory"] as const;
export type Action = (typeof ACTIONS)[number];

export const ANNOUNCEMENTS = [
  "road_traffic", "transport", "warning", "news", "weather", "event", "special_event", "programme_information", "sport", "financial",
] as const;
export const PROGRAMME_FIELDS = ["service_label", "short_label", "radiotext", "dls", "audio_source", "announcements"] as const;
export type ProgrammeField = (typeof PROGRAMME_FIELDS)[number];

export interface ProgrammeFields {
  service_label?: string;
  short_label?: string;
  radiotext?: string;
  dls?: string;
  audio_source?: string;
  announcements?: string[];
}

export interface Timetable {
  time_zone: string;
  defaults: ProgrammeFields;
  weekly: { id: string; name: string; days: number[]; start: string; end: string; changes: ProgrammeFields }[];
  events: { id: string; name: string; start: string; end: string; changes: ProgrammeFields }[];
}

export interface StoredTimetable {
  revision: number;
  timetable: Timetable;
}

export interface ProgrammeChange {
  at_utc: string;
  local: string;
  programme: ProgrammeFields;
  sources: Partial<Record<ProgrammeField, string>>;
}

export interface ProgrammeView {
  time_zone: string;
  revision: number;
  now_utc: string;
  now_local: string;
  programme: ProgrammeFields;
  sources: Partial<Record<ProgrammeField, string>>;
  entries: { id: string; name: string }[];
  override: { changes: ProgrammeFields; actor: string; since: string; until: string | null } | null;
  next: ProgrammeChange | null;
}

export interface ProgrammePreview {
  time_zone: string;
  from_utc: string;
  days: number;
  changes: ProgrammeChange[];
  skipped: { entry: string; name: string; at_utc: string; reason: string }[];
  truncated: boolean;
}

export interface ProgrammeProblem {
  entry?: string;
  other?: string;
  field: string;
  fields?: string[];
  problem: string;
}

export interface RdsFrame { enabled?: boolean; text: string; seconds: number; repeats: number }
export interface RdsMessage {
  text: string; also: string[]; by: "time" | "count"; seconds: number; count: number; every: number; enabled: boolean; from: string; until: string;
}
export interface RdsTimed { enabled?: boolean; target: "ps" | "radiotext"; text: string; days: number[]; from: string; to: string; priority: number }
export interface RdsSlot { enabled?: boolean; preset: string; from: string; to: string; priority: number }
export interface RdsTimetable {
  week: (RdsSlot & { days: number[] })[];
  dates: (RdsSlot & { date: string })[];
  default_preset: string;
  override_preset: string;
  override_until: string;
  change_pi: boolean;
}
export type RdsSwitches = Record<"af" | "other_stations" | "ps_modes" | "rt_messages" | "placeholders" | "sequence" | "schedule" | "timetable" | "sources", boolean>;

/** What a server from 0.0.8 adds to the RDS settings; an older one answers without them. */
export interface RdsExtra {
  ps_mode: "static" | "frames" | "scroll" | "words" | "blocks";
  ps_align: "left" | "center" | "right";
  ps_text: string;
  ps_step: number;
  ps_seconds: number;
  ps_frames: RdsFrame[];
  station_name: string;
  station_language: string;
  unknown_text: string;
  frequency_mhz: number;
  source_ids: string[];
  switches: RdsSwitches;
  timetable: RdsTimetable;
  rt_messages: RdsMessage[];
  rt_clear: boolean;
  schedule: RdsTimed[];
  sequence: string[];
  rds_level: number;
  presets: { name: string; settings: RdsPresetSettings }[];
}

/** The plan of the additional carriers of RDS2; simulation only. */
export interface Rds2Plan { on: boolean; levels_khz: number[] }
export interface Rds2View {
  simulated: boolean; applied: boolean; capability: string; total_khz: number; order: string;
  carriers: { number: number; khz: number; level_khz: number }[];
}
export interface RdsSettings extends Partial<RdsExtra> {
  /** Absent with a server without the plan of RDS2. */
  rds2?: Rds2Plan;
  enabled: boolean;
  pi: string;
  ps: string;
  radiotext: string;
  pty: number;
  tp: boolean;
  music: boolean;
  clock_time: boolean;
  af: number[];
  follow_programme: boolean;
  other_stations: { pi: string; ps: string; pty: number; tp: boolean; af: number[] }[];
}
export type RdsPresetSettings = Omit<RdsSettings, "enabled" | "presets" | "timetable" | "switches" | "rds2">;

export interface RdsView {
  revision: number;
  settings: RdsSettings;
  effective: {
    ps: string; radiotext: string; ta: boolean; ta_source: "manual" | "programme" | "none"; altered: string[];
    scheduled?: ("ps" | "radiotext")[]; sourced?: ("ps" | "radiotext")[];
  };
  announcements: { station: string | null; actor: string; until: string }[];
  encoder_settings: string;
  encoder_connected: boolean;
  unsupported?: string[];
  clock?: { now: string; time_zone: string; synchronised: boolean };
  frequency_mhz?: number | null;
  rds2?: Rds2View;
  active?: { preset: string; reason: "override" | "date" | "week" | "default" };
}

export interface RdsSource {
  id: string; name: string; type: "mqtt" | "http" | "stream" | "tcp" | "file"; enabled: boolean; url: string; topic: string; path: string; file: string;
  username: string; password: string; insecure: boolean; ps_template: string; rt_template: string; priority: number; refresh_s: number;
  max_age_s: number; fallback_ps: string; fallback_rt: string; blocked_words: string[]; replacements: { from: string; to: string }[]; title_case: boolean;
  /** Absent with a server without these filters. */
  strip_brackets?: boolean; min_chars?: number; hide_words?: string[];
}
export interface RdsShown { raw: string; ps: string; radiotext: string }
export interface RdsSourcesView {
  revision: number;
  types: string[];
  sources: (Omit<RdsSource, "password"> & { has_password: boolean; status: "off" | "fresh" | "stale" | "waiting"; error: string | null; age_s: number | null; shown: RdsShown | null })[];
}
export interface RdsSourceTest { ok: boolean; error: string | null; shown: RdsShown | null }

/** Who the token belongs to and what that role may do (GET /api/v1/me). */
export interface Identity {
  actor: string;
  role: string;
  permissions: Action[];
}

export interface Reading {
  metric_id: string;
  source_id: string;
  /** Where the number comes from; a reading that does not say HARDWARE is not a real one. */
  origin?: "HARDWARE" | "SIMULATED";
  /** Which one of several: module, supply, fan, rail or channel. */
  instance?: string;
  value: number | string | boolean | null;
  unit: string;
  quality: Quality;
  sample_period_ms?: number;
  age_ms?: number;
  timestamp?: string;
  sequence?: number;
}

export const DESTINATIONS = ["LOAD", "ANTENNA"] as const;
export type Destination = (typeof DESTINATIONS)[number];

export const TX_STATUSES = ["REQUESTED", "CONFIRMED", "UNCONFIRMED", "REFUSED"] as const;
export type TxStatus = (typeof TX_STATUSES)[number];

/** The last order to arm or to activate and what became of it. */
export interface TxRequest {
  kind: "arm" | "activate";
  status: TxStatus;
  requested_at: string;
  deadline: string;
  /** Why the supervisor refused it. */
  detail?: string;
}

/** An arming in force: what has to be read before activating, and its digest to confirm with. */
export interface ArmView {
  arm_id: string;
  expires_at: string;
  summary_digest: string;
  summary: { mode: string; destination: Destination; config_generation: number; boot_id: string; warnings: string[]; simulated: boolean };
}

/** GET /api/v1/capabilities, the part that the emission screen needs. */
export interface Capabilities {
  simulated: boolean;
  arm?: boolean;
  /** The services the server declares. */
  services?: string[];
  analyzer?: boolean;
  pa?: boolean;
}

/** GET /api/v1/transmitter/level-ceiling; `level_dbm` is null when none is set or it cannot be read. */
export interface LevelCeiling {
  level_dbm: number | null;
  set_by: string | null;
  set_at: string | null;
  simulated: boolean;
}

export interface Transmitter {
  state: TransmitterState;
  rf_condition: RfCondition;
  transmit: string;
  blockers: string[];
  mute_request?: MuteRequest;
  /** A server that does not keep them sends neither. */
  reference?: ReferenceView;
  local_only?: { locked: boolean; readable: boolean };
  /** Where the unit is, as the supervisor or the server knows it. */
  canonical_state?: string;
  tx_request?: TxRequest;
  arm?: ArmView;
}

export interface SystemView {
  health: Health;
  transmitter: Transmitter;
  config_generation: number;
  simulated: boolean;
}

export interface Alarm {
  alarm_id: string;
  code: string;
  severity: Severity;
  source: string;
  started_at: string;
  updated_at: string;
  active: boolean;
  latched: boolean;
  acknowledged_by?: string;
}

export interface ServerEvent {
  event_id: string;
  event_type: string;
  severity: Severity;
  source: string;
  timestamp_utc: string;
  boot_id: string;
  config_generation: number;
  sequence: number;
  payload?: Record<string, unknown>;
}

export type SettingValue = number | string | boolean;
export type Settings = Record<string, SettingValue>;

export interface Transaction {
  txn_id: string;
  boot_id: string;
  base_generation: number;
  target_generation: number;
  payload_digest: string;
  state: ConfigState;
  deadline?: string;
  error_code?: string | null;
  report: { rule: string; result: RuleResult }[];
}

export interface Snapshot {
  boot_id: string;
  config_generation: number;
  health: Health;
  transmitter: Transmitter;
  alarms: Alarm[];
  telemetry: Reading[];
}

/** Why the server or its update agent refused an update (docs/API.md of the server). */
export const UPDATE_REASONS = [
  "disabled", "unavailable", "no_key", "busy", "bad_name", "bad_signature", "bad_hash", "bad_archive", "unsafe_path", "wrong_content",
  "too_large", "no_release", "incomplete_release", "github_unreachable", "plan_changed", "already_installed", "downgrade_unconfirmed",
  "nothing_to_restore", "confirmation_missing", "bad_request", "agent_disabled", "no_package", "downgrade_refused", "install_failed",
  "not_healthy", "interrupted", "not_installed", "new_distribution", "lists_failed", "apt_failed", "confirmation_expired", "not_quiet", "scheduled", "nothing_scheduled",
] as const;

export type UpdateComponent = "server" | "studio" | "analyzer" | "mux" | "encoder" | "tools" | "os" | "agent";

/** GET /api/admin/update/system, for an administrator. */
export interface SystemPackagesView {
  enabled: boolean;
  available: boolean;
  pending: boolean;
  quiet?: boolean;
  confirmation?: { id: string; expires_at: string };
  report: {
    state: "running" | "done" | "failed"; action: "list" | "upgrade"; finished_at: string;
    packages: { name: string; from: string | null; to: string }[];
    digest: string; reboot_required: boolean; blocked: string | null; error: string | null; log: string[];
  } | null;
}

/** GET /api/admin/update, for the roles service and administrator. */
export interface UpdateView {
  upload: boolean;
  github: boolean;
  simulated: boolean;
  key_configured: boolean;
  max_bytes: number;
  busy: boolean;
  /** Missing on an older server. False while the transmitter is not known to be muted and disarmed. */
  quiet?: boolean;
  scheduled?: { component: UpdateComponent; version: string; at: string; by: string } | null;
  /** Answered to the first step of an order: the second step sends its identifier back. */
  confirmation?: { id: string; expires_at: string };
  components: { id: UpdateComponent; installed: string | null; can_restore: boolean }[];
  plan: {
    plan_id: string;
    component: UpdateComponent;
    version: string;
    installed: string | null;
    change: "install" | "upgrade" | "downgrade" | "same";
    sha256: string;
    source: "upload" | "github";
  } | null;
  report: { state: "done" | "failed" | "rolled_back"; component: UpdateComponent | null; version: string | null; error?: string } | null;
}

export const ROLES = ["viewer", "operator", "engineer", "service", "administrator", "auditor"] as const;

/** The conditions to transmit, in the order of the contract of SYNWAVE-CORE; the server sends those not met. */
export const TX_CONDITIONS = [
  "TX_REQUEST", "SYSTEM_READY", "CONFIG_VALID", "SIGNAL_READY", "FPGA_READY", "DAC_READY", "CLOCKS_VALID", "REFERENCE_OK", "PA_READY", "COOLING_OK",
  "RF_PATH_VALID", "WATCHDOG_OK", "INTERLOCK_OK", "NO_LATCHED_FAULT",
] as const;

/** Why signing in, a user or a backup was refused (docs/API.md of the server). */
export const ACCOUNT_REASONS = [
  "bad_credentials", "code_required", "bad_code", "too_many_attempts", "busy", "weak_password", "wrong_password", "bad_role", "bad_name",
  "name_taken", "too_many_users", "own_account", "no_such_user", "no_data_folder", "not_a_user", "two_factor_on", "two_factor_off", "not_started",
  "bad_request", "confirmation_missing", "weak_passphrase", "bad_backup", "wrong_passphrase",
] as const;

export interface Account {
  actor: string;
  role: string;
  /** "token": a token of the security file, which has no password here. */
  kind: "user" | "token";
  two_factor: boolean;
  /** Missing from a server that has no recovery codes. */
  recovery_codes_left?: number;
}

export interface UserList {
  /** false: the server has no data folder, so it keeps no users. */
  available: boolean;
  users: { name: string; role: string; disabled: boolean; two_factor: boolean }[];
}

export interface AuditEntry {
  timestamp_utc: string;
  actor: string;
  role: string;
  action: string;
  target: string;
  outcome: string;
  reason?: string;
  /** The hash chain; absent in an entry written before it existed and from an older server. */
  prev_hash?: string;
  hash?: string;
}

/** GET /api/v1/audit/verify: where the hash chain of the audit breaks. */
export interface AuditCheck {
  intact: boolean;
  entries: number;
  unsealed: number;
  /** Position in the list, from 0, of the first entry that does not fit. */
  broken_at: number | null;
  head: string | null;
}

/** An encrypted backup; the Studio only stores it and sends it back. */
export interface BackupDocument {
  format: string;
  version: number;
  salt: string;
  iv: string;
  tag: string;
  data: string;
}

/** What every answer of /api/v1 carries around its data. */
export interface Answer<T> {
  data: T;
  boot_id: string;
  config_generation: number;
  /** Time of the server when it answered. */
  at?: string;
}

/** GET /api/info */
export interface ServerInfo {
  ecosystem: string;
  name: string;
  version: string;
}

export type ServerSettingValue = string | number | boolean | null;

export interface ServerSetting {
  key: string;
  type: "integer" | "boolean" | "text" | "choice";
  value: ServerSettingValue;
  default: ServerSettingValue;
  min?: number;
  max?: number;
  choices?: (string | number)[];
  unit?: string;
  editable: boolean;
  applies: "now" | "restart";
  source: "default" | "environment" | "saved";
  /** An address: more is saved than is shown, since the rest may hold a secret. */
  redacted?: boolean;
}

/** GET and PUT /api/admin/settings */
export interface ServerSettingsView {
  groups: { id: string; items: ServerSetting[] }[];
  restart_pending: boolean;
}

/** GET /api/v1/preflight */
export interface Preflight {
  checks: { id: string; group: "transmitter" | "server"; result: RuleResult }[];
  ready: boolean;
  can_arm: boolean;
  simulated: boolean;
}

/** GET and POST /api/pairing/settings */
export interface PairingView {
  pairing: boolean;
  discovery: boolean;
  kept: boolean;
  cert_fingerprint: string | null;
  discovery_port: number;
  public_port: number;
}

export interface PairingCode {
  code: string;
  expires_at: string;
  origin: string;
  cert_fingerprint: string;
}

/** What GET /api/mux-status tells about the links of the computer. */
export interface MuxLinks {
  stations: { link: string; total: number; with_sound: number };
  chains: { channel: number; edi_destinations: { id: string | number; kind: string; packets: number | null }[] }[];
  outputs: { name: string; bytes: number | null; bytes_per_s: number | null }[];
  host: { cpus: number; load_1m: number; memory_free_bytes: number; memory_total_bytes: number };
}

/** GET /api/reception */
export interface ReceptionView {
  link: string;
  reading: {
    control: boolean;
    ensemble: { label: string | null };
    switches: { multicast: boolean; announce: boolean; read_labels: boolean };
    services: unknown[];
  } | null;
}

/** GET /api/admin/system */
export interface SystemInfo {
  version: string;
  health: string;
  active_alarms: number;
  critical_alarms: number;
  node: string;
  platform: string;
  arch: string;
  uptime_s: number;
  host_uptime_s: number;
  memory: { process_bytes: number; free_bytes: number; total_bytes: number };
  load: number[];
  data: { persisted: boolean; save_failed: boolean; disk: { free_bytes: number; total_bytes: number } | null };
  mqtt: { configured: boolean; connected: boolean };
  restart_available: boolean;
  /** Absent on a server that cannot say. */
  analyzer_service?: AnalyzerService;
}

/** The RF analyzer program of the computer of the server, switched by the installation on request. */
export interface AnalyzerService {
  /** false: this installation offers no switch. */
  available: boolean;
  installed?: boolean;
  on?: boolean;
  /** A request is waiting to be done. */
  pending?: boolean;
  last?: { on: boolean; ok: boolean; finished_at: string } | null;
}

/** POST /api/admin/backup/verify */
export interface BackupCheck {
  users: number;
  audit_entries: number;
  server_settings?: number;
}

/** POST /api/admin/backup/restore */
export interface BackupRestored {
  config_generation: number;
  restart_pending?: boolean;
  settings_left_out?: string[];
}

export interface LogLine {
  timestamp_utc: string;
  level: "info" | "warning" | "error";
  message: string;
}

export type NodeStatus = "discovered" | "online" | "silent" | "fault" | "replaced" | "conflict";

export interface NodeView {
  node_id: string;
  kind: string;
  fingerprint: string;
  status: NodeStatus;
  enrolled: boolean;
  firmware: string | null;
  last_seen_age_ms: number | null;
  /** The fingerprints answering now, when they are not just the enrolled one. */
  answering?: string[];
}

export type InputModuleStatus = "authorized" | "new" | "missing";

export interface InputModuleView {
  id: string;
  type: string;
  serial: string;
  fingerprint: string;
  status: InputModuleStatus;
}

/** GET /api/v1/input-modules. */
export interface InputModuleList {
  modules: InputModuleView[];
}

/** GET /api/nodes. */
export interface NodeList {
  simulated: boolean;
  nodes: NodeView[];
}

/** GET /api/v1/telemetry/fm: one snapshot for each channel. A figure that is not known is null, never zero. */
export interface FmSnapshot {
  origin?: "HARDWARE" | "SIMULATED";
  quality: Quality;
  channel: number;
  timestamp: string;
  frequency_hz: number | null;
  on_air: boolean | null;
  input: {
    source: string | null;
    level_left_dbfs: number | null; level_right_dbfs: number | null;
    peak_left_dbfs: number | null; peak_right_dbfs: number | null;
    silence: boolean | null;
  };
  processing: { preemphasis_us: number | null; stereo: boolean | null; limiter: boolean | null };
  mpx: {
    deviation_peak_hz: number | null; power_dbr: number | null; pilot_deviation_hz: number | null;
    pilot_frequency_hz: number | null; rds_deviation_hz: number | null;
    spectrum: { start_hz: number; step_hz: number; level_db: number[] } | null;
  };
  rds: {
    enabled: boolean | null; pi: string | null; ps: string | null; rt: string | null; pty: number | null;
    tp: boolean | null; ta: boolean | null; ms: boolean | null; ct: string | null; af_hz: number[];
    groups_per_second: number | null; block_error_rate: number | null;
  };
}

type Count = number | null;

/** The DAB chain service of the server computer, beside the channels of GET /api/v1/telemetry/dab when the server reads it. */
/** Applying a multiplex to the DAB chain service of the server computer, as the server says it. */
export interface DabMultiplexView {
  /** The multiplex this is about; absent with a server of one multiplex. */
  channel?: number;
  enabled: boolean;
  origin: "SIMULATED";
  link: DabChain["link"] | null;
  state: "idle" | "pending" | "applying" | "applied" | "rejected" | "rolled_back" | "no_answer" | null;
  action: "apply" | "revert" | null;
  request_id: string | null;
  detail: string | null;
  revision: string | null;
  can_apply: boolean;
  can_revert: boolean;
  /** The chain service takes network settings with an apply; absent from an older server. */
  takes_network?: boolean;
  /** The same for audio sources, and the switch of the server that allows choosing them. */
  takes_sources?: boolean;
  /** Optional fields of a source the chain service takes; absent: none. */
  source_fields?: string[];
  sources_on?: boolean;
}

/** The channel modes each codec of the chain takes. */
export const CHAIN_CODEC_MODES = {
  aac: ["auto", "mono", "stereo", "joint_stereo", "parametric_stereo"],
  mp2: ["auto", "mono", "stereo", "joint_stereo", "dual_mono"],
} as const;
export type ChainCodec = keyof typeof CHAIN_CODEC_MODES;
export type ChainChannelMode = (typeof CHAIN_CODEC_MODES)[ChainCodec][number];
/** Audio, coded by the chain, or packet data, which only names where its data groups come from. */
export type SourceCodec = ChainCodec | "packets";
export interface PacketAddress {
  address: number;
  /** dir:FOLDER or udp:ADDRESS:PORT; null for who may only read. */
  input: string | null;
}

/** A source of the chain as it is chosen here (the parameters of multiplex.apply). */
export interface ChosenSource {
  subchannel: number;
  codec: SourceCodec;
  /** Left out for packet data. */
  input?: string;
  channel_mode?: ChainChannelMode;
  sbr?: boolean;
  silence_after_s?: number;
  tls_verify?: boolean;
  /** Sent only with a chain service that lists them in `source_fields`. */
  psy_model?: PsyModel;
  resample?: boolean;
  input_rate?: number;
  input_backup?: string;
  backup_after_s?: number;
  backup_return_s?: number;
  /** 0 or left out: off. */
  stereo_alarm_after_s?: number;
  packets?: PacketAddress[];
}

/** A source as the chain service has it; `input` is null for who may only read. */
export interface ChainAudioSetting {
  subchannel: number;
  codec: SourceCodec;
  input: string | null;
  channel_mode: ChainChannelMode | null;
  sbr: boolean;
  silence_after_s: number | null;
  tls_verify: boolean;
  psy_model?: PsyModel;
  resample?: boolean;
  input_rate?: number;
  input_backup?: string | null;
  backup_after_s?: number;
  backup_return_s?: number;
  stereo_alarm_after_s?: number;
  packets?: PacketAddress[];
  chosen: boolean;
}

/** One FM or DAB output of GET /api/v1/outputs; null is unknown (also while the output is off). */
export interface FmOutput {
  channel: number;
  enabled: boolean;
  frequency_hz: number;
  on_air: boolean | null;
  quality: Quality | null;
  name: string | null;
  deviation_peak_hz: number | null;
}

export interface DabOutput {
  channel: number;
  enabled: boolean;
  block: string;
  frequency_hz: number | null;
  on_air: boolean | null;
  quality: Quality | null;
  label: string | null;
  services: number | null;
  used_cu: number | null;
  chain: { link: DabChain["link"]; state: DabChain["state"] } | null;
}

export interface Outputs {
  origin: "SIMULATED";
  fm: FmOutput[];
  dab: DabOutput[];
}

export interface DabChain {
  link: "ok" | "stale" | "unreadable" | "invalid";
  origin: "SIMULATED";
  age_ms: number | null;
  timestamp_utc: string | null;
  state: "starting" | "running" | "degraded" | "stopped" | null;
  uptime_s: number | null;
  ensemble: { eid: string | null; label: string | null; short_label: string | null } | null;
  frames: number | null;
  alarms: number | null;
  restarts: number | null;
  stalls: number | null;
  processes: { name: string; state: "running" | "waiting"; restarts: number; stalls: number; last_exit: number | null; uptime_s: number | null }[];
  subchannels: {
    id: number; source: "silence" | "external" | "file" | "none" | null; bitrate_kbps: number | null;
    input_state: "ok" | "silence" | "stale" | "buffering" | "silent" | "disabled" | null; underruns: number | null; encoder_frames: number | null;
    /** Highest sample of each channel, 0 to 32767, as a ZeroMQ encoder reports it. */
    level_left?: number | null; level_right?: number | null;
    /** Only for audio that the chain service codes itself. */
    codec?: ChainCodec; input_kind?: "file" | "sdp" | "http" | "https" | "alsa" | "rtp" | "test"; channel_mode?: ChainChannelMode | null;
    audio?: {
      state: "waiting" | "starting" | "ok" | "silent" | "no_audio"; restarts: number | null; starved_frames: number | null;
      level: {
        peak_dbfs: number[]; rms_dbfs: number[]; hold_dbfs: number[]; clip: boolean[]; silent: boolean; silent_s: number;
        /** Only while the stereo alarm of the source is set. */
        stereo_fault?: "left_silent" | "right_silent" | "out_of_phase" | null;
      } | null;
      backup?: { active: boolean; switches: number | null };
    };
  }[];
  audio_settings?: ChainAudioSetting[];
  multiplex_updates?: number | null;
  multiplex_refused?: string | null;
  /** The network settings in use; null or absent from a service that does not write them. */
  network?: ChainNetwork | null;
  destinations?: {
    id: number; kind: "udp" | "tcp"; enabled: boolean; packets: number | null; errors: number | null;
    connected: boolean | null; connections: number | null; discarded: number | null;
  }[];
}

/** GET /api/v1/telemetry/dab. */
export interface DabSnapshot {
  origin?: "HARDWARE" | "SIMULATED";
  quality: Quality;
  channel: number;
  timestamp: string;
  block: string | null;
  frequency_hz: number | null;
  on_air: boolean | null;
  ensemble: { eid: string; ecc: string | null; label: string; short_label: string | null; mode: number };
  capacity: { total_cu: number; used_cu: number };
  subchannels: { id: number; start_cu: number; size_cu: number; bitrate_kbps: number; protection: { profile: string; level: number } }[];
  services: {
    sid: string; label: string; short_label: string | null; kind: "AUDIO" | "DATA"; codec: "DAB_PLUS" | "DAB_MP2" | null;
    subchannel_ids: number[]; programme_type: number | null; language: number | null;
    audio: { level_left_dbfs: number | null; level_right_dbfs: number | null; silence: boolean | null } | null;
    dls: string | null; slideshow: boolean | null;
  }[];
  fic: { fibs: Count; crc_errors: Count };
  msc: { frames: Count; rs_corrected: Count; rs_uncorrected: Count; au_crc_errors: Count };
  eti: { active: boolean | null; frames: Count; frame_bytes: Count; fct: Count; fp: Count; crc_errors: Count; lost_frames: Count };
  edi: {
    active: boolean | null; transport: "UDP" | "TCP" | null; destination: string | null; pft: boolean | null; fec: Count;
    packets: Count; lost_packets: Count; bits_per_second: Count;
  };
  tist: { present: boolean | null; ticks: Count; offset_ms: number | null };
  errors: { input_underruns: Count; input_losses: Count; late_frames: Count };
}

export type ApplyMode = "live" | "live_gap" | "rf_off";

/** One setting of GET /api/v1/settings/catalog; an id with `{channel}` has one key for each channel. */
export interface SettingSpec {
  id: string;
  group: string;
  names: Record<string, string>;
  type: "boolean" | "string" | "enum" | "number" | "integer";
  unit: string | null;
  min: number | null;
  max: number | null;
  step: number | null;
  values: (string | number)[] | null;
  max_length: number | null;
  default: SettingValue;
  permission: Action;
  apply: ApplyMode;
  instance: { dimension: string; max: number } | null;
}

export interface SettingsCatalog {
  settings_version: string;
  groups: Record<string, Record<string, string>>;
  alarm_limits: { pattern: string; fields: string[]; permission: Action; apply: ApplyMode };
  settings: SettingSpec[];
}

/** GET /api/v1/settings. `rf_off` null: not known, which blocks what needs RF off. */
export interface SettingsView {
  settings_version: string;
  generation: number;
  rf_off: boolean | null;
  can_rollback: boolean;
  values: Settings;
  /** How much history the disk has room for; absent with an older server, null when it is not known. */
  history_space?: { bytes_per_day: number; used_bytes: number; days_max: number } | null;
}

export interface SettingError {
  setting: string;
  code: string;
  reason: string;
}

/** GET /api/v1/telemetry/catalog: the quantities of the equipment, as SYNWAVE-CORE describes them. */
export interface QuantitySpec {
  id: string;
  group: string;
  names: Record<string, string>;
  unit: string;
  type: "number" | "flag" | "enum";
  decimals?: number;
  values?: Record<string, string> | null;
  instance: { dimension: string } | null;
  limits: Record<"low_alarm" | "low_warning" | "high_warning" | "high_alarm", number | null>;
}

/** What GET /api/v1/telemetry says of the supervisor besides the readings; null is unknown. */
export interface SupervisorService {
  origin: "SIMULATED" | null;
  service_usb: boolean | null;
  front_leds: boolean | null;
  fan_test: string | null;
  fans_saved: boolean | null;
  alarms: string[] | null;
}

/** GET /api/v1/history: what the server kept of one reading; a point without a good figure is null. */
export interface HistorySeries {
  metric_id: string;
  instance?: string;
  unit: string;
  origin?: "HARDWARE" | "SIMULATED" | null;
  from: string;
  to: string;
  thinned: boolean;
  points: { t: string; value: number | null; min: number | null; max: number | null }[];
}

export interface HistoryExport {
  filename: string;
  rows: number;
  truncated: boolean;
  csv: string;
}

export interface QuantityCatalog {
  catalog_version: string;
  groups: Record<string, Record<string, string>>;
  quantities: QuantitySpec[];
}

/** One limit of the measurements of the analyzer, as the server keeps and judges it. */
export interface AnalyzerCheck {
  id: string;
  code: string;
  unit: string | null;
  settings: Record<string, boolean | number | string | string[]>;
  state: "off" | "unknown" | "ok" | "exceeded";
  value: number | string | string[] | null;
  simulated: boolean | null;
  measured_at: string | null;
}

/** The link of the server with the RF analyzer. */
export type AnalyzerLink = "off" | "waiting" | "ok" | "unreachable" | "refused" | "invalid";

/** A document of the analyzer as the server passes it on: only its shape as an object is taken for granted. */
export type AnalyzerDocument = Record<string, unknown>;

export interface AnalyzerAnswer {
  enabled: boolean;
  link: AnalyzerLink;
  link_age_ms: number | null;
  /** null unless the link is ok. */
  reading: AnalyzerDocument | null;
}

export interface AnalyzerMask {
  limits: "critical_area" | "other_cases";
  /** null: no measurement has decided it. */
  exceeded: boolean | null;
  worst_margin_db: number | null;
  worst_offset_hz: number | null;
  simulated: boolean | null;
  measured_at: string | null;
}

export interface AnalyzerSummary extends AnalyzerAnswer {
  mask: AnalyzerMask;
}

export type NoticeChannelId = "webhook" | "syslog" | "email" | "telegram";

export interface NoticeChannel {
  id: NoticeChannelId;
  enabled: boolean;
  waiting: number;
  sent: number;
  dropped: number;
  failing: boolean;
  last_sent_at: string | null;
  last_error: string | null;
}

export interface NotificationsView {
  min_severity: Severity;
  escalate_minutes: number;
  channels: NoticeChannel[];
}

export type ChannelMode = "stereo" | "mono" | "joint_stereo" | "dual_mono" | "parametric_stereo";

/** The functions of the live multiplex editor that can be switched off. */
export const STATION_SWITCHES = ["edit", "ensemble", "order", "setups", "output", "preview", "listen", "monitor", "levels", "network", "sources"] as const;
export type StationSwitch = (typeof STATION_SWITCHES)[number];
export type StationSwitches = Record<StationSwitch, boolean>;

/** Where a station service writes ETI and EDI; empty when an output is not set. */
export interface StationOutputs {
  eti_file?: string;
  edi_file?: string;
  eti_tcp_listen?: string;
  edi_tcp_listen?: string;
  edi_udp?: string;
}

/** What the certificate check of a station covers: "address_only" is HLS, where only the written address is checked. */
export type CertificateCheck = "none" | "verified" | "address_only" | "off";

/** The encoders a station can ask for. */
export type StationEncoder = "synwave" | "odr";

export type PsyModel = "improved" | "classic" | "tuned";

/** What an encoder of the station service says it can do. */
export interface EncoderCapability {
  id: string;
  name: string;
  installed: boolean;
  default?: boolean;
  codecs: Partial<Record<"dab" | "dab+", {
    sample_rates_hz?: number[];
    /** The bit rates each channel mode takes. */
    channel_modes: Partial<Record<ChannelMode, number[]>>;
    sbr?: { selectable: boolean; always_up_to_kbps?: number; automatic_up_to_kbps?: number };
  }>>;
  options?: { field: string; values: string[]; default: string; codecs: ("dab" | "dab+")[] }[];
}

/** What a person writes about a streaming station. */
export interface StationFields {
  /** "" is the general leveller; only with a service that has the choice. */
  leveller?: Leveller | "";
  /** "" is the default of the encoder; only with a service whose encoders list the option. */
  psy_model?: PsyModel | "";
  /** "" (the general one), "synwave" or "odr"; only with a station service that publishes its encoders. */
  encoder?: StationEncoder | "";
  /** The certificate of https addresses has to be good; only with a station service that takes the switch. */
  tls_verify?: boolean;
  /** "" (off) or "zmq|tcp|udp:ADDRESS:PORT", where the multiplexer listens for an encoder of the user; only with a service that takes it. */
  external_encoder?: string;
  /** Only with a station service that says which channel modes it takes. */
  channel_mode?: ChannelMode;
  name: string;
  label: string;
  short_label: string;
  url: string;
  backup_url: string;
  fallback_file: string;
  text: string;
  genre: number;
  language: number;
  sid: string;
  bitrate_kbps: number;
  loudness: boolean;
  enabled: boolean;
  logo_from_stream: boolean;
  /** HE-AAC (SBR); only there when the station service offers the choice. */
  sbr?: boolean;
  /** "dab+" or "dab" (MPEG Layer II); only there when the station service takes the choice. */
  codec?: "dab+" | "dab";
  /** Equal error protection 1-A to 4-A. */
  protection?: number;
}

/** Measured levels in dBFS. */
export interface Levels {
  peak_l: number | null;
  peak_r: number | null;
  rms_l: number | null;
  rms_r: number | null;
  hold_l?: number | null;
  hold_r?: number | null;
  clip_l?: boolean;
  clip_r?: boolean;
  silent?: boolean;
}

export interface StationPreview {
  station: number | null;
  url: string;
  on_air: string;
  title: string;
  failed: boolean;
  tls?: CertificateCheck;
  certificate_refused?: boolean;
  levels: Levels | null;
  seconds_left: number;
}

export interface StationLevels {
  stations: { id: number; on_air: string; levels: Levels | null }[];
  preview: StationPreview | null;
}

export interface StationLevelsView {
  enabled: boolean;
  report: StationLevels | null;
}

export interface Ensemble {
  label: string;
  short_label: string;
  id: string;
  ecc: string;
}

export interface SavedMultiplex {
  name: string;
  stations: number;
  used_cu: number;
}

/** The loudness levellers of the station service. */
export type Leveller = "synwave" | "loudnorm";

export interface Station extends StationFields {
  id: number;
  tls?: CertificateCheck;
  /** Where the logo comes from; empty without one. */
  logo: string;
  on_air: "main" | "backup" | "file" | "silence" | "external" | "off";
  title: string;
  label_on_air: string;
  /** Peak and RMS in dBFS; null without audio. */
  levels: Levels | null;
  capacity_units?: number;
  /** The state of its input in the multiplexer; null without one. */
  mux_input?: string | null;
  alarms: StationAlarm[];
  /** What codes it now; only with a service that publishes its encoders. */
  encoder_in_use?: string;
  /** What levels it now; empty when nothing does. */
  leveller_in_use?: string;
}

export interface StationAlarm {
  code: string;
  severity: string;
  station?: number | null;
}

export interface StationsReport {
  /** The general leveller of the stations that name none; absent with a service without the choice. */
  leveller?: Leveller;
  levellers?: Partial<Record<Leveller, boolean>>;
  loudness_target?: { lufs: number; true_peak_dbtp: number };
  /** Whether ETI and EDI are written to files. */
  files?: { eti: boolean; edi: boolean };
  /** Every language code of ETSI TS 101 756 the service knows. */
  languages?: { code: number; tag: string; name: string }[];
  /** Which encoders a station can ask for are installed; absent with a service without the choice. */
  encoders?: Partial<Record<StationEncoder, boolean>>;
  /** What each of those encoders can do. */
  encoder_capabilities?: EncoderCapability[];
  /** True when a station can be asked for HE-AAC. */
  sbr_available?: boolean;
  /** Stations take tls_verify. */
  tls_switch?: boolean;
  /** The channel modes a station may ask for, per coding; absent when the service takes none. */
  channel_modes?: Partial<Record<"dab" | "dab+", ChannelMode[]>>;
  outputs?: StationOutputs;
  /** How an external encoder can reach the multiplexer; absent when the service takes none. */
  external_inputs?: ("zmq" | "tcp" | "udp")[];
  /** ZeroMQ, live changes and further EDI destinations of the multiplex of the stations. */
  network?: ChainNetwork;
  on_air_rf: false;
  channel: string;
  encoder: string;
  ensemble: { id: string; label: string; short_label?: string; ecc?: string };
  /** The fields below are only there with a station service that edits whole multiplexes. */
  mode?: string;
  output?: boolean;
  setup?: { name: string | null; modified: boolean };
  setups?: SavedMultiplex[];
  preview?: StationPreview | null;
  capacity: { used: number; total: number };
  monitor: number | null;
  chain: { state: string | null; frames: number | null; alarms?: number | null };
  alarms: StationAlarm[];
  events: { time: string; station: number; name: string; on_air: string }[];
  stations: Station[];
}

export interface StationsView {
  enabled: boolean;
  report: StationsReport | null;
  /** Absent from a server without switches. */
  switches?: StationSwitches;
}

/** A slot of the output level timetable; `days` in the weekly grid, `date` in the exceptions. */
export interface PowerSlot {
  enabled: boolean;
  level_db: number;
  from: string;
  to: string;
  priority: number;
  days?: number[];
  date?: string;
}

export interface PowerTimetable {
  enabled: boolean;
  week: PowerSlot[];
  dates: PowerSlot[];
  default_level_db: number | null;
  override_level_db: number | null;
  override_until: string;
  ramp_seconds: number;
}

export interface PowerView {
  revision: number;
  timetable: PowerTimetable;
  max_level_db: number | null;
  configured_level_db: number;
  level_db: number;
  target_level_db: number | null;
  reason: string;
  ramping: boolean;
  on_air: boolean;
  clock: { now: string; local: string; time_zone: string; synchronised: boolean };
  simulated: boolean;
}

export interface BroadcastStatus {
  enabled: boolean;
  link: "off" | "ok" | "stale" | "unreadable";
  origin: "SIMULATED" | "FILE" | null;
  age_ms: number | null;
  mpx: Record<string, unknown> | null;
  rds_set: Record<string, unknown> | null;
  uecp: Record<string, unknown> | null;
  ews: Record<string, unknown> | null;
  /** The report of synwave-broadcastd; absent in servers that do not read it. */
  supervision?: SupervisionStatus;
}

/** The supervision of the primary and the backup input. */
export interface SupervisionStatus {
  enabled: boolean;
  link: "off" | "ok" | "stale" | "unreadable";
  age_ms: number | null;
  state: Record<string, number | string | boolean | null> | null;
  inputs: (Record<string, number | string | boolean | null> & { open: boolean; connected: boolean | null })[];
}

/** GET /api/multiplex/control: the remote control of the DAB multiplexer. */
export interface MuxControlView {
  enabled: boolean;
  channel: number;
  channels?: { channel: number; configured: boolean }[];
  link: "off" | "ok" | "unreachable" | "not_authorised";
  ensemble: { label: string; mode: number | null } | null;
  subchannels: { id: number; bitrate_kbps: number | null }[];
  services: { sid: number; label: string }[];
  reconfiguring: boolean | null;
  reconfigurations: number | null;
  multiplex_updates: number | null;
  multiplex_refused: string | null;
}

/** The orders the server passes to the multiplexer, each with only its own fields. */
export type MuxOrder =
  | { order: "label"; label: string; short_label?: string; sid?: string }
  | { order: "programme_type"; sid: string; code: number | null }
  | { order: "announcement"; cluster: number; on: boolean; types?: readonly string[]; subchannel?: number }
  | { order: "input"; subchannel: number; on: boolean }
  | { order: "destination"; destination: number; on: boolean }
  | { order: "reload" | "reconfigure" };

export interface EwsView {
  enabled: boolean;
  active: boolean;
  since: string | null;
  until: string | null;
  actor: string | null;
  audio: boolean;
  rds: boolean;
  text: string;
  broadcast: "ok" | "failed" | null;
  max_minutes: number;
  simulated: boolean;
}

/** What a slot of the single grid of GET /api/grid may set; a field that is absent is left to the earlier timetables. */
export interface GridChanges extends ProgrammeFields {
  rds_preset?: string;
  rds_ps?: string;
  rds_radiotext?: string;
  level_db?: number;
}

export interface GridEntry {
  id: string;
  name: string;
  enabled: boolean;
  priority: number;
  changes: GridChanges;
}

export interface GridSlot extends GridEntry {
  /** 1 (Monday) to 7 (Sunday), 8 for holidays. */
  days: number[];
  start: string;
  end: string;
}

export interface GridEvent extends GridEntry {
  start: string;
  end: string;
}

export interface GridHoliday {
  /** "YYYY-MM-DD", or "MM-DD" for every year. */
  date: string;
  name: string;
  /** The column of the week that day takes: 1 to 7, or 8 for the holiday slots. */
  as: number;
}

export interface GridData {
  enabled: boolean;
  ramp_seconds: number;
  holidays: GridHoliday[];
  defaults: GridChanges;
  week: GridSlot[];
  events: GridEvent[];
}

export interface GridResolved {
  changes: GridChanges;
  sources: Partial<Record<keyof GridChanges, string>>;
}

export interface GridView {
  revision: number;
  grid: GridData;
  time_zone: string;
  now_utc: string;
  now_local: string;
  holiday: string | null;
  in_force: GridResolved;
  missing_presets: string[];
  simulated: boolean;
}

export interface GridPreview {
  time_zone: string;
  from_utc: string;
  days: number;
  changes: (GridResolved & { at_utc: string; local: string; holiday: string | null })[];
  truncated: boolean;
  simulated: boolean;
}

export interface GridProposal {
  revision: number;
  grid: GridData;
  left_out: { from: string; what: string }[];
}

export type Purpose = "FM" | "DAB" | "FM_DAB";

/** GET /api/v1/equipment: what the factory fixed the unit for. A client hides what is not available and removes nothing. */
export interface EquipmentView {
  profile_version: string;
  source: "default" | "factory" | "unreadable";
  revision: number;
  purpose: Purpose | null;
  dac_module: "ECO" | "PRO" | null;
  power_model: {
    id: string | null;
    pa_module_type: string | null;
    pa_modules: number | null;
    max_fm_w: number | null;
    max_dab_w: number | null;
    max_level_dbm: number | null;
  };
  features: Record<string, boolean>;
}
