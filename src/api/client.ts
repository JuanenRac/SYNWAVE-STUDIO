// =============================================================================
// SYNWAVE - src/api/client.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Reads and orders of the server. The token travels only in the Authorization
// header, never in an address. Only requestArm and requestActivate lead towards
// emission, both simulated, and each is sent once for one action of a person.
import type { AudioMeters, AudioPointId, AudioView } from "./audio";
import type { ChainNetwork } from "../chainNetwork";
import {
  API_CODES, type Alarm, type Answer, type ApiCode, type Identity, type Reading, type ServerEvent, type Settings, type SystemView,
  type Transaction, type Transmitter,
  type UpdateComponent, type UpdateView, type SystemPackagesView,
  type Account, type AuditCheck, type AuditEntry, type BackupDocument, type UserList,
  type LogLine, type ServerInfo, type SystemInfo,
  type ProgrammeFields, type ProgrammePreview, type ProgrammeView, type StoredTimetable, type Timetable,
  type RdsSettings, type RdsSource, type PowerTimetable, PowerView, RdsSourcesView, type RdsSourceTest, type RdsView,
  type Capabilities, type LevelCeiling, type Destination, type NodeList, type InputModuleList, type QuantityCatalog, type HistorySeries, type HistoryExport,
  type Outputs, type FmSnapshot, type DabSnapshot, type DabChain, DabMultiplexView, type SettingsCatalog, type SettingsView,
  type AnalyzerAnswer, type AnalyzerCheck, type AnalyzerDocument, type AnalyzerSummary, type NotificationsView, type SupervisorService,
  type ChosenSource, type ServerSettingValue, type ServerSettingsView,
  type BackupCheck, type BackupRestored,
  type MuxControlView, type MuxLinks, type MuxOrder, type PairingCode, type PairingView, type Preflight, type ReceptionView, type Leveller, type StationFields, type StationSwitches, type StationsView, type StationLevelsView, type Ensemble,
  type BroadcastStatus, type EwsView,
  type EquipmentView, type GridData, type GridPreview, type GridProposal, type GridView,
} from "./types";
import type { ProcessorChange, ProcessorPreset, ProcessorUnit, ProcessorView, Value } from "./processor";
import type { BlackBoxView, ContinuityView, RecorderMark, RecorderView, RolesView, Segment } from "./equipment";

export type FailureCode = ApiCode | "NETWORK";

export class ApiFailure extends Error {
  readonly code: FailureCode;
  readonly details: Record<string, unknown>;

  constructor(code: FailureCode, message: string = code, details: Record<string, unknown> = {}) {
    super(message);
    this.code = code;
    this.details = details;
  }
}

export interface Session {
  token: string;
}

export const TRANSACTION_STEPS = ["stage", "validate", "prepare", "commit", "abort"] as const;
export type TransactionStep = (typeof TRANSACTION_STEPS)[number];

/** A new identifier; randomUUID only exists in secure contexts. */
export function newId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

interface Envelope {
  status?: string;
  system_boot_id?: string;
  timestamp_utc?: string;
  config_generation?: number;
  data?: unknown;
  error?: { code?: string; message?: string; key?: string; details?: Record<string, unknown> };
}

export interface ClockView {
  synced: boolean;
  source: "internet" | "system" | null;
  utc_ms: number | null;
  zone: string;
  /** Empty: the zone of the computer. */
  zone_chosen: string;
  machine_zone: string;
  offset_minutes: number;
  internet: boolean;
  ntp_server: string;
}

export class Client {
  readonly session: Session;
  /** What the server last said about the token, and the start of the server that said it. */
  identity: Identity | null = null;
  identityBoot = "";
  private readonly base: string;
  private readonly transport: typeof fetch;

  constructor(session: Session, base = "", transport: typeof fetch = (...args) => fetch(...args)) {
    this.session = session;
    this.base = base;
    this.transport = transport;
  }

  private async request<T>(method: "GET" | "POST" | "PUT", path: string, body?: unknown, file?: { data: Blob; headers: Record<string, string> }): Promise<Answer<T>> {
    let envelope: Envelope;
    let ok: boolean;
    try {
      const response = await this.transport(this.base + path, {
        method,
        headers: { Authorization: `Bearer ${this.session.token}`, ...(body === undefined ? {} : { "Content-Type": "application/json" }), ...file?.headers },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
        ...(file === undefined ? {} : { body: file.data }),
        cache: "no-store",
        // A package takes longer to travel or to be fetched than a reading.
        signal: AbortSignal.timeout(path.startsWith("/api/admin/") && method === "POST" ? 300_000 : 10_000),
      });
      ok = response.ok;
      envelope = (await response.json()) as Envelope;
    } catch {
      throw new ApiFailure("NETWORK");
    }
    if (!ok || envelope.status !== "ok") {
      const error = envelope.error;
      const code = API_CODES.find((known) => known === error?.code) ?? "INTERNAL_FAULT";
      // The start of the server that refused tells a restart apart from a session that ended.
      const details = { ...error?.details, ...(error?.key ? { key: error.key } : {}), ...(envelope.system_boot_id ? { boot_id: envelope.system_boot_id } : {}) };
      throw new ApiFailure(code, error?.message, details);
    }
    return { data: envelope.data as T, boot_id: envelope.system_boot_id ?? "", config_generation: envelope.config_generation ?? 0, at: envelope.timestamp_utc };
  }

  private async order<T>(path: string, action: string, target: string, parameters?: Record<string, unknown>): Promise<T> {
    // Every order has to name the user of the token: the server says which one it is.
    const { actor } = this.identity ?? (await this.identify()).data;
    const command = {
      command_id: newId(),
      actor,
      target,
      action,
      timestamp_utc: new Date().toISOString(),
      ...(parameters === undefined ? {} : { parameters }),
    };
    const answer = await this.request<{ resource: T }>("POST", path, command);
    return answer.data.resource;
  }

  async identify() {
    const answer = await this.request<Identity>("GET", "/api/v1/me");
    this.identity = answer.data;
    this.identityBoot = answer.boot_id;
    return answer;
  }

  system() {
    return this.request<SystemView>("GET", "/api/v1/system");
  }

  telemetry() {
    return this.request<{ readings: Reading[]; supervisor?: SupervisorService }>("GET", "/api/v1/telemetry");
  }

  fm() {
    return this.request<{ channels: FmSnapshot[] }>("GET", "/api/v1/telemetry/fm");
  }

  /** The multiplex that dab(), dabMultiplex() and the orders of the multiplex are about. */
  private multiplex = 1;

  /** This client for another multiplex; the session is the same. */
  forMultiplex(channel: number): Client {
    const other = Object.create(this) as Client;
    other.multiplex = channel;
    return other;
  }

  /** The DAB snapshots; `chain` is that of the multiplex of this client, `chains` all of them when there are several. */
  async dab() {
    const answer = await this.request<{ channels: DabSnapshot[]; chain?: DabChain; chains?: (DabChain & { channel: number })[] }>("GET", "/api/v1/telemetry/dab");
    if (this.multiplex === 1) return answer;
    return { ...answer, data: { ...answer.data, chain: answer.data.chains?.find((item) => item.channel === this.multiplex) } };
  }

  outputs() {
    return this.request<Outputs>("GET", "/api/v1/outputs");
  }

  dabMultiplex() {
    return this.request<DabMultiplexView>("GET", this.ofMultiplex("/api/v1/dab/multiplex"));
  }

  /** A path about the multiplex of this client; the first one needs no query. */
  private ofMultiplex(path: string) {
    return this.multiplex === 1 ? path : `${path}?channel=${this.multiplex}`;
  }

  private multiplexOrder(action: "apply" | "revert", parameters: Record<string, unknown>) {
    return this.order<DabMultiplexView>(action === "revert" ? "/api/v1/dab/multiplex/revert" : "/api/v1/dab/multiplex", `multiplex.${action}`, "multiplex",
      { ...parameters, confirm: true, ...(this.multiplex === 1 ? {} : { channel: this.multiplex }) });
  }

  /** The order of a person, once confirmed: the text of multiplex.conf for the DAB chain service. */
  applyDabMultiplex(multiplex: string) {
    return this.multiplexOrder("apply", { multiplex });
  }

  /** The order of a person, once confirmed: the network settings of the DAB chain service, whole; the multiplex in use stays. */
  applyDabNetwork(network: ChainNetwork) {
    return this.multiplexOrder("apply", { network });
  }

  /** The order of a person, once confirmed: the audio sources chosen here, the whole list; the multiplex in use stays. */
  applyDabSources(sources: ChosenSource[]) {
    return this.multiplexOrder("apply", { sources });
  }

  /** The order of a person, once confirmed: the configuration that ran before the last one kept. */
  revertDabMultiplex() {
    return this.multiplexOrder("revert", {});
  }

  /** The link with the RF analyzer, its channel figures and the verdict of the DAB mask. Levels are relative and uncalibrated. */
  analyzer() {
    return this.request<AnalyzerSummary>("GET", "/api/v1/analyzer");
  }

  /** Where the receiver of the analyzer listens: frequency_hz, sample_rate_hz, gain_db. Reception only. */
  tuneAnalyzer(changes: Record<string, number>) {
    return this.request<{ tuning: AnalyzerDocument }>("POST", "/api/analyzer/tuning", changes);
  }

  /** The limits of the measurements that raise alarms, with what each one says now. */
  analyzerAlarms() {
    return this.request<{ checks: AnalyzerCheck[] }>("GET", "/api/analyzer/alarms");
  }

  setAnalyzerAlarms(checks: Record<string, Record<string, unknown>>) {
    return this.request<{ checks: AnalyzerCheck[] }>("POST", "/api/analyzer/alarms", { checks });
  }

  /** Parts of the report of the analyzer, or a SIMULATED fault of its synthetic signal. */
  analyzerOptions(changes: { features?: Record<string, boolean>; simulation_fault?: string }) {
    return this.request<{ options: AnalyzerDocument }>("POST", "/api/analyzer/options", changes);
  }

  /** What SYNWAVE-BROADCAST says it is generating, from its status file on the server. */
  broadcast() {
    return this.request<BroadcastStatus>("GET", "/api/broadcast");
  }

  /** What the multiplexer of one channel says it holds, when the server controls it. */
  muxControl(channel: number) {
    return this.request<MuxControlView>("GET", channel === 1 ? "/api/multiplex/control" : `/api/multiplex/control?channel=${channel}`);
  }

  /** One order of a person, once confirmed, to the multiplexer. */
  muxOrder(body: MuxOrder & { confirm: true; channel: number }) {
    return this.request<{ channel: number; updated?: boolean; reconfiguring?: boolean }>("POST", "/api/multiplex/control", body);
  }

  /** The campaigns and runs the analyzer keeps. */
  analyzerCampaigns() {
    return this.request<AnalyzerDocument>("GET", "/api/analyzer/campaigns");
  }

  /** One action of the campaigns: enable, save, delete, run, cancel or delete_run. Reception only. */
  orderCampaign(body: Record<string, unknown>) {
    return this.request<AnalyzerDocument>("POST", "/api/analyzer/campaigns", body);
  }

  /** A report of a run or of the comparison of two, as CSV or PDF. */
  async analyzerReport(path: string): Promise<Blob> {
    return (await this.raw(path, AbortSignal.timeout(30_000))).blob();
  }

  analyzerFmHistory() {
    return this.request<AnalyzerDocument>("GET", "/api/analyzer/fm/history");
  }

  resetFmHistory() {
    return this.request<AnalyzerDocument>("POST", "/api/analyzer/fm/history", { action: "reset" });
  }

  /** The emergency warning, launched and ended by a person; the server checks the permission and audits the order. */
  ews() {
    return this.request<EwsView>("GET", "/api/v1/ews");
  }

  startEws() {
    return this.order<EwsView>("/api/v1/ews", "ews.start", "ews", { confirm: true });
  }

  endEws() {
    return this.order<EwsView>("/api/v1/ews", "ews.stop", "ews", { confirm: true });
  }

  analyzerSpectrum() {
    return this.request<AnalyzerAnswer>("GET", "/api/v1/analyzer/spectrum");
  }

  analyzerWaterfall() {
    return this.request<AnalyzerAnswer>("GET", "/api/v1/analyzer/waterfall");
  }

  analyzerFm() {
    return this.request<AnalyzerAnswer>("GET", "/api/v1/analyzer/fm");
  }

  analyzerDab() {
    return this.request<AnalyzerAnswer>("GET", "/api/v1/analyzer/dab");
  }

  /** The channels that tell of alarms. They are set on the unit, never from here. */
  notifications() {
    return this.request<NotificationsView>("GET", "/api/v1/notifications");
  }

  testNotification(channel: string) {
    return this.order<{ channel: string; queued: boolean }>("/api/v1/notifications/test", "notifications.test", channel, { channel });
  }

  settingsCatalog() {
    return this.request<SettingsCatalog>("GET", "/api/v1/settings/catalog");
  }

  settings() {
    return this.request<SettingsView>("GET", "/api/v1/settings");
  }

  /** All or nothing. A change that is not live needs `confirm`; nothing here arms or transmits. */
  writeSettings(baseGeneration: number, changes: Settings, confirm = false) {
    return this.order<SettingsView>("/api/v1/settings", "settings.write", "settings",
      { base_generation: baseGeneration, changes, ...(confirm ? { confirm: true } : {}) });
  }

  rollbackSettings(baseGeneration: number, confirm = false) {
    return this.order<SettingsView>("/api/v1/settings/rollback", "settings.rollback", "settings",
      { base_generation: baseGeneration, ...(confirm ? { confirm: true } : {}) });
  }

  quantityCatalog() {
    return this.request<QuantityCatalog>("GET", "/api/v1/telemetry/catalog");
  }

  history(metricId: string, instance: string | undefined, from: string, limit: number) {
    const query = new URLSearchParams({ metric_id: metricId, ...(instance === undefined ? {} : { instance }), from, limit: String(limit) });
    return this.request<HistorySeries>("GET", `/api/v1/history?${query.toString()}`);
  }

  /** `keys` name quantities, each optionally with #instance. */
  historyExport(keys: string[], from: string) {
    const query = new URLSearchParams({ metric_id: keys.join(","), from });
    return this.request<HistoryExport>("GET", `/api/v1/history/export?${query.toString()}`);
  }

  alarms() {
    return this.request<{ alarms: Alarm[] }>("GET", "/api/v1/alarms");
  }

  eventsAfter(bootId: string, sequence: number) {
    return this.request<{ snapshot_required: boolean; events: ServerEvent[] }>(
      "GET", `/api/v1/events?boot_id=${encodeURIComponent(bootId)}&sequence=${sequence}`);
  }

  configuration() {
    return this.request<{ generation: number; settings: Settings }>("GET", "/api/v1/configs");
  }

  transaction(id: string) {
    return this.request<Transaction>("GET", `/api/v1/config-transactions/${encodeURIComponent(id)}`);
  }

  acknowledge(alarmId: string) {
    return this.order<Alarm>(`/api/v1/alarms/${encodeURIComponent(alarmId)}/acknowledge`, "alarm.acknowledge", alarmId);
  }

  /** What the server says about itself to anybody. */
  async serverInfo(): Promise<ServerInfo> {
    // This one route answers without the envelope of the API.
    const response = await this.transport(`${this.base}/api/info`, { cache: "no-store", signal: AbortSignal.timeout(10_000) });
    return (await response.json()) as ServerInfo;
  }

  serverSettings() {
    return this.request<ServerSettingsView>("GET", "/api/admin/settings");
  }

  /** null brings a setting back to its factory value. */
  saveServerSettings(changes: Record<string, ServerSettingValue>) {
    return this.request<ServerSettingsView>("PUT", "/api/admin/settings", { changes });
  }

  /** The services of the computer, as GET /api/mux-status counts them. */
  muxServices() {
    return this.request<{ services: { unit: string; state: string }[] }>("GET", "/api/mux-status");
  }

  preflight() {
    return this.request<Preflight>("GET", "/api/v1/preflight");
  }

  pairing() {
    return this.request<PairingView>("GET", "/api/pairing/settings");
  }

  setPairing(changes: { pairing?: boolean; discovery?: boolean }) {
    return this.request<PairingView>("POST", "/api/pairing/settings", changes);
  }

  pairingCode(origin: string) {
    return this.request<PairingCode>("POST", "/api/pairing/code", { origin });
  }

  muxLinks() {
    return this.request<MuxLinks>("GET", "/api/mux-status");
  }

  reception() {
    return this.request<ReceptionView>("GET", "/api/reception");
  }

  switchReception(name: "multicast" | "announce" | "read_labels", value: boolean) {
    return this.request<ReceptionView>("POST", "/api/reception/switch", { name, value });
  }

  clock() {
    return this.request<ClockView>("GET", "/api/v1/time");
  }

  clockZones() {
    return this.request<{ zones: string[] }>("GET", "/api/v1/time/zones");
  }

  /** The clock of the screens; the clock of the computer is not set. */
  setClock(parameters: Record<string, unknown>) {
    return this.order<ClockView>("/api/v1/time", "time.write", "time", parameters);
  }

  systemInfo() {
    return this.request<SystemInfo>("GET", "/api/admin/system");
  }

  systemLog() {
    return this.request<{ entries: LogLine[] }>("GET", "/api/admin/system/logs");
  }

  diagnostics() {
    return this.request<Record<string, unknown>>("GET", "/api/admin/system/diagnostics");
  }

  /** Answers to anybody: whether the server is there. */
  health() {
    return this.request<undefined>("GET", "/api/health");
  }

  setAnalyzerService(on: boolean) {
    return this.request<{ requested: boolean; on: boolean }>("POST", "/api/admin/system/analyzer", { on, confirm: true });
  }

  restartServer() {
    return this.request<{ restarting: boolean }>("POST", "/api/admin/system/restart", { confirm: true });
  }

  nodes() {
    return this.request<NodeList>("GET", "/api/nodes");
  }

  /** The fingerprint is the one the person saw, so that another unit at that place is not enrolled. */
  enrolNode(id: string, fingerprint: string) {
    return this.request<NodeList>("POST", `/api/nodes/${encodeURIComponent(id)}/enrol`, { fingerprint, confirm: true });
  }

  removeNode(id: string) {
    return this.request<NodeList>("POST", `/api/nodes/${encodeURIComponent(id)}/delete`, { confirm: true });
  }

  /** The DAB+ streaming stations of the server computer. None of these routes leads towards emission. */
  stations() {
    return this.request<StationsView>("GET", "/api/stations");
  }

  /** Only the levels, asked many times each second. */
  stationLevels() {
    return this.request<StationLevelsView>("GET", "/api/stations/levels");
  }

  setStationSwitches(changes: Partial<StationSwitches>) {
    return this.request<object>("POST", "/api/stations/switches", changes);
  }

  setEnsemble(ensemble: Ensemble) {
    return this.request<object>("POST", "/api/stations/ensemble", ensemble);
  }

  orderStations(ids: number[]) {
    return this.request<object>("POST", "/api/stations/order", { ids });
  }

  /** ZeroMQ, live changes and EDI destinations of the multiplex of the stations; the inputs are set on each station. */
  setStationsNetwork({ zmq_enabled, watch_multiplex, destinations }: ChainNetwork) {
    return this.request<object>("POST", "/api/stations/network", { zmq_enabled, watch_multiplex, destinations });
  }

  /** Starts or stops the multiplexer and its encoders; software only. */
  setStationsLeveller(leveller: Leveller | "") {
    return this.request<object>("POST", "/api/stations/leveller", { leveller });
  }

  /** What is not named stays as it was. */
  setStationsFiles(files: { eti?: boolean; edi?: boolean }) {
    return this.request<object>("POST", "/api/stations/files", files);
  }

  setStationsOutput(running: boolean) {
    return this.request<object>("POST", "/api/stations/output", { running });
  }

  savedMultiplex(order: { action: "save" | "load" | "duplicate" | "delete" | "new"; name?: string; to?: string; overwrite?: boolean }) {
    return this.request<object>("POST", "/api/stations/setups", order);
  }

  /** Measures a stream that is not in the multiplex; an empty object stops it. */
  previewStream(what: { url?: string; station?: number; tls_verify?: boolean }) {
    return this.request<object>("POST", "/api/stations/preview", what);
  }

  addStation(fields: StationFields) {
    return this.request<object>("POST", "/api/stations", fields);
  }

  changeStation(id: number, fields: StationFields) {
    return this.request<object>("POST", `/api/stations/${id}`, fields);
  }

  removeStation(id: number) {
    return this.request<object>("POST", `/api/stations/${id}/delete`, {});
  }

  /** The station heard on the audio output of the server computer, or none. */
  monitorStation(id: number | null) {
    return this.request<object>("POST", "/api/stations/monitor", { station: id });
  }

  uploadStationLogo(id: number, picture: Blob) {
    return this.request<object>("POST", `/api/stations/${id}/logo`, undefined, { data: picture, headers: { "Content-Type": "application/octet-stream" } });
  }

  removeStationLogo(id: number) {
    return this.request<object>("POST", `/api/stations/${id}/logo/delete`, {});
  }

  /** An answer that is not an envelope: a picture or a stream. */
  private async raw(path: string, signal: AbortSignal): Promise<Response> {
    let response: Response;
    try {
      response = await this.transport(this.base + path, { headers: { Authorization: `Bearer ${this.session.token}` }, cache: "no-store", signal });
    } catch {
      throw new ApiFailure("NETWORK");
    }
    if (!response.ok) throw new ApiFailure("NOT_FOUND");
    return response;
  }

  async stationLogo(id: number): Promise<Blob> {
    return (await this.raw(`/api/stations/${id}/logo`, AbortSignal.timeout(10_000))).blob();
  }

  /** The audio of a station, until `signal` stops it. */
  async stationAudio(id: number, signal: AbortSignal): Promise<ReadableStream<Uint8Array>> {
    const { body } = await this.raw(`/api/stations/${id}/listen`, signal);
    if (!body) throw new ApiFailure("NETWORK");
    return body;
  }

  /** The levels for the meters as server-sent events, until `signal` stops it. */
  async levelStream(signal: AbortSignal, rate = 25): Promise<ReadableStream<Uint8Array>> {
    const { body } = await this.raw(`/api/levels/stream?rate=${rate}`, signal);
    if (!body) throw new ApiFailure("NETWORK");
    return body;
  }

  processor() {
    return this.request<ProcessorView>("GET", "/api/processor");
  }

  processorChange(unit: string, change: ProcessorChange) {
    return this.request<ProcessorUnit>("POST", `/api/processor/units/${encodeURIComponent(unit)}`, change);
  }

  saveProcessorPreset(band: string, name: string, values: Record<string, Value>) {
    return this.request<ProcessorPreset>("POST", "/api/processor/presets", { band, name, values });
  }

  deleteProcessorPreset(id: string) {
    return this.request<ProcessorPreset[]>("POST", `/api/processor/presets/${encodeURIComponent(id)}/delete`, {});
  }

  audio() {
    return this.request<AudioView>("GET", "/api/audio");
  }

  audioMeters(source: string) {
    return this.request<AudioMeters>("GET", `/api/audio/meters?source=${encodeURIComponent(source)}`);
  }

  audioSettings(listen: boolean) {
    return this.request<unknown>("POST", "/api/audio/settings", { listen });
  }

  /** The sound of one point of the audio path, until `signal` stops it. */
  async pointAudio(source: string, point: AudioPointId, signal: AbortSignal): Promise<ReadableStream<Uint8Array>> {
    const { body } = await this.raw(`/api/audio/listen?source=${encodeURIComponent(source)}&point=${point}`, signal);
    if (!body) throw new ApiFailure("NETWORK");
    return body;
  }

  inputModules() {
    return this.request<InputModuleList>("GET", "/api/v1/input-modules");
  }

  /** The fingerprint is the one the person saw: the server refuses another one. */
  authorizeInputModule(id: string, fingerprint: string) {
    return this.order<InputModuleList>(`/api/v1/input-modules/${encodeURIComponent(id)}/authorize`, "modules.authorize", id, { fingerprint });
  }

  revokeInputModule(id: string) {
    return this.order<InputModuleList>(`/api/v1/input-modules/${encodeURIComponent(id)}/revoke`, "modules.revoke", id);
  }

  systemPackages() {
    return this.request<SystemPackagesView>("GET", "/api/admin/update/system");
  }

  systemPackagesCheck() {
    return this.request<SystemPackagesView>("POST", "/api/admin/update/system/check", {});
  }

  systemPackagesApply(digest: string, confirmation?: string) {
    return this.request<SystemPackagesView>("POST", "/api/admin/update/system/apply", { digest, confirm: true, confirmation });
  }

  updates() {
    return this.request<UpdateView>("GET", "/api/admin/update");
  }

  updateFromGitHub(component: UpdateComponent) {
    return this.request<UpdateView>("POST", "/api/admin/update/github", { component });
  }

  updateUpload(archive: File, signature: string) {
    return this.request<UpdateView>("POST", "/api/admin/update/upload", undefined, {
      data: archive,
      headers: { "Content-Type": "application/octet-stream", "X-Synwave-File": archive.name, "X-Synwave-Signature": signature },
    });
  }

  /** Without `confirmation` this is the first step: the server answers one and changes nothing. */
  updateInstall(planId: string, downgrade: boolean, confirmation?: string, at?: string) {
    return this.request<UpdateView>("POST", "/api/admin/update/install", { plan_id: planId, confirm: true, downgrade, confirmation, at });
  }

  updateRollback(component: UpdateComponent, confirmation?: string) {
    return this.request<UpdateView>("POST", "/api/admin/update/rollback", { component, confirm: true, confirmation });
  }

  updateCancel() {
    return this.request<UpdateView>("POST", "/api/admin/update/cancel", {});
  }

  account() {
    return this.request<Account>("GET", "/api/auth/account");
  }

  logout() {
    return this.request<object>("POST", "/api/auth/logout", {});
  }

  changePassword(current: string, password: string) {
    return this.request<object>("POST", "/api/auth/password", { current, password });
  }

  startTwoFactor(password: string) {
    return this.request<{ secret: string; uri: string }>("POST", "/api/auth/two-factor/start", { password });
  }

  confirmTwoFactor(code: string) {
    return this.request<{ recovery_codes?: string[] }>("POST", "/api/auth/two-factor/confirm", { code });
  }

  renewRecoveryCodes(password: string) {
    return this.request<{ recovery_codes: string[] }>("POST", "/api/auth/two-factor/recovery", { password });
  }

  stopTwoFactor(password: string) {
    return this.request<object>("POST", "/api/auth/two-factor/off", { password });
  }

  users() {
    return this.request<UserList>("GET", "/api/admin/users");
  }

  createUser(name: string, role: string, password: string) {
    return this.request<UserList>("POST", "/api/admin/users", { name, role, password });
  }

  changeUser(name: string, changes: { role?: string; disabled?: boolean; password?: string; reset_two_factor?: boolean }) {
    return this.request<UserList>("POST", `/api/admin/users/${encodeURIComponent(name)}`, changes);
  }

  deleteUser(name: string) {
    return this.request<UserList>("POST", `/api/admin/users/${encodeURIComponent(name)}/delete`, { confirm: true });
  }

  auditVerify() {
    return this.request<AuditCheck>("GET", "/api/v1/audit/verify");
  }

  audit() {
    return this.request<{ entries: AuditEntry[] }>("GET", "/api/v1/audit/events");
  }

  createBackup(passphrase: string) {
    return this.request<BackupDocument>("POST", "/api/admin/backup", { passphrase });
  }

  verifyBackup(passphrase: string, backup: unknown) {
    return this.request<BackupCheck>("POST", "/api/admin/backup/verify", { passphrase, backup });
  }

  restoreBackup(passphrase: string, backup: unknown) {
    return this.request<BackupRestored>("POST", "/api/admin/backup/restore", { passphrase, backup, confirm: true });
  }

  /** Asks to mute. It can only ever take RF away. */
  inhibit() {
    return this.order<Transmitter>("/api/v1/rf/inhibit", "rf.inhibit", "rf");
  }

  capabilities() {
    return this.request<Capabilities>("GET", "/api/v1/capabilities");
  }

  /** The first of two orders. Simulation only: nothing is transmitted. */
  requestArm(configGeneration: number, bootId: string, destination: Destination) {
    return this.order<Transmitter>("/api/v1/transmitter/arm-request", "transmitter.arm", "transmitter",
      { config_generation: configGeneration, boot_id: bootId, destination });
  }

  /** The second order, the confirmation of the first, with the number and the digest of what was read. */
  requestActivate(armId: string, summaryDigest: string) {
    return this.order<Transmitter>("/api/v1/transmitter/activate-request", "transmitter.activate", "transmitter",
      { arm_id: armId, summary_digest: summaryDigest });
  }

  /** Asks to stop and disarm. It can only ever take RF away. */
  stopTransmitter() {
    return this.order<Transmitter>("/api/v1/transmitter/stop", "transmitter.stop", "transmitter");
  }

  /** The order of a person, once confirmed: a new period without the time reference, FM only. It arms and starts nothing. */
  renewHoldover() {
    return this.order<Transmitter>("/api/v1/clock/holdover/renew", "holdover.renew", "clock", { confirm: true });
  }

  levelCeiling() {
    return this.request<LevelCeiling>("GET", "/api/v1/transmitter/level-ceiling");
  }

  /** The ceiling of the output level; `confirm` after the person confirmed a raise. It arms and starts nothing. */
  setLevelCeiling(levelDbm: number, confirm: boolean) {
    return this.order<LevelCeiling>("/api/v1/transmitter/level-ceiling", "ceiling.set", "transmitter", { level_dbm: levelDbm, confirm });
  }

  /** Closes a latched alarm; the server does it only when the cause is verified gone. */
  clearFault(alarmId: string) {
    return this.order<Alarm>("/api/v1/maintenance/clear-fault", "fault.clear", alarmId, { alarm_id: alarmId });
  }

  /** What the factory fixed the unit for; an older server does not have the route. */
  equipment() {
    return this.request<EquipmentView>("GET", "/api/v1/equipment");
  }

  grid() {
    return this.request<GridView>("GET", "/api/grid");
  }

  gridPreview(days: number) {
    return this.request<GridPreview>("GET", `/api/grid/preview?days=${days}`);
  }

  /** A grid proposed from the earlier timetables; the server changes nothing. */
  gridProposal() {
    return this.request<GridProposal>("GET", "/api/grid/import");
  }

  /** The whole grid, on the revision it was made on. Nothing here arms or transmits. */
  setGrid(baseRevision: number, grid: GridData) {
    return this.request<GridView>("POST", "/api/grid", { base_revision: baseRevision, grid });
  }

  programme() {
    return this.request<ProgrammeView>("GET", "/api/v1/programme");
  }

  timetable() {
    return this.request<StoredTimetable>("GET", "/api/v1/programme/timetable");
  }

  programmePreview(days: number) {
    return this.request<ProgrammePreview>("GET", `/api/v1/programme/preview?days=${days}`);
  }

  setTimetable(baseRevision: number, timetable: Timetable) {
    return this.order<ProgrammeView>("/api/v1/programme/timetable", "programme.timetable", "programme", { base_revision: baseRevision, timetable });
  }

  overrideProgramme(changes: ProgrammeFields, minutes?: number) {
    return this.order<ProgrammeView>("/api/v1/programme/override", "programme.override", "programme", { changes, ...(minutes === undefined ? {} : { minutes }) });
  }

  releaseProgramme() {
    return this.order<ProgrammeView>("/api/v1/programme/release", "programme.release", "programme");
  }

  rds() {
    return this.request<RdsView>("GET", "/api/v1/rds");
  }

  setRds(baseRevision: number, settings: RdsSettings) {
    return this.order<RdsView>("/api/v1/rds/settings", "rds.settings", "rds", { base_revision: baseRevision, settings });
  }

  preferences() {
    return this.request<{ preferences: Record<string, string>; choices: Record<string, string[]> }>("GET", "/api/v1/preferences");
  }

  setPreferences(changes: Record<string, string>) {
    return this.order<unknown>("/api/v1/preferences", "preferences.write", "preferences", { changes });
  }

  powerTimetable() {
    return this.request<PowerView>("GET", "/api/power/timetable");
  }

  setPowerTimetable(baseRevision: number, timetable: PowerTimetable) {
    return this.request<PowerView>("POST", "/api/power/timetable", { base_revision: baseRevision, timetable });
  }

  setPowerLimit(baseRevision: number, maxLevelDb: number | null) {
    return this.request<PowerView>("POST", "/api/power/limit", { base_revision: baseRevision, max_level_db: maxLevelDb });
  }

  rdsSources() {
    return this.request<RdsSourcesView>("GET", "/api/rds/sources");
  }

  setRdsSources(baseRevision: number, sources: RdsSource[]) {
    return this.request<RdsSourcesView>("POST", "/api/rds/sources", { base_revision: baseRevision, sources });
  }

  testRdsSource(source: RdsSource) {
    return this.request<RdsSourceTest>("POST", "/api/rds/sources/test", { source });
  }

  /** `station` is the PI of another station; null for the own one. */
  announceTraffic(on: boolean, minutes: number | undefined, station: string | null) {
    return this.order<RdsView>("/api/v1/rds/traffic", "rds.traffic", "rds", {
      on, ...(minutes === undefined ? {} : { minutes }), ...(station === null ? {} : { station }),
    });
  }

  /** What each role may do and who has it, for an administrator. */
  roles() {
    return this.request<RolesView>("GET", "/api/admin/roles");
  }

  /** The whole list of each named action, or null to go back to the security file; all or nothing. */
  changeRoles(permissions: Record<string, string[] | null>) {
    return this.request<RolesView>("POST", "/api/admin/roles", { confirm: true, permissions });
  }

  /** The offers of the supervisor. An offer is taken on the emission screen with the usual two orders; this route gives none. */
  continuity() {
    return this.request<ContinuityView>("GET", "/api/continuity");
  }

  recorder() {
    return this.request<RecorderView>("GET", "/api/recorder");
  }

  recorderList(from: number, to: number, stream: string) {
    const query = new URLSearchParams({ from_ms: String(from), to_ms: String(to), ...(stream === "" ? {} : { stream }) });
    return this.request<{ items: Segment[]; next_from_ms: number | null }>("GET", `/api/recorder/list?${query.toString()}`);
  }

  recorderMarks(from: number, to: number) {
    const query = new URLSearchParams({ from_ms: String(from), to_ms: String(to) });
    return this.request<{ items: RecorderMark[]; next_from_ms: number | null }>("GET", `/api/recorder/marks?${query.toString()}`);
  }

  recorderMark(text: string, at: number) {
    return this.request<unknown>("POST", "/api/recorder/mark", { text, t_ms: at });
  }

  recorderExport(name: string, from: number, to: number, stream: string) {
    return this.request<{ folder: string }>("POST", "/api/recorder/export", { confirm: true, name, from_ms: from, to_ms: to, ...(stream === "" ? {} : { stream }) });
  }

  /** A file of the list; the token travels in the header, so it is fetched here and saved by the page. */
  async recorderFile(name: string): Promise<Blob> {
    return (await this.raw(`/api/recorder/file?name=${encodeURIComponent(name)}`, AbortSignal.timeout(300_000))).blob();
  }

  blackbox() {
    return this.request<BlackBoxView>("GET", "/api/blackbox");
  }

  async blackboxFile(id: string): Promise<Blob> {
    return (await this.raw(`/api/blackbox/${encodeURIComponent(id)}`, AbortSignal.timeout(60_000))).blob();
  }

  keepCapture(id: string, keep: boolean) {
    return this.request<{ id: string; kept: boolean }>("POST", `/api/blackbox/${encodeURIComponent(id)}/keep`, { keep });
  }

  createTransaction(txnId: string, baseGeneration: number, settings: Settings) {
    return this.order<Transaction>("/api/v1/config-transactions", "config.create", "config", {
      txn_id: txnId, base_generation: baseGeneration, settings,
    });
  }

  step(txnId: string, step: TransactionStep) {
    return this.order<Transaction>(`/api/v1/config-transactions/${encodeURIComponent(txnId)}/${step}`, `config.${step}`, txnId);
  }
}

/** Signs in with a user and a password; the token it gives is used like any other. */
export async function passwordToken(
  user: string, password: string, code: string, base = "", transport: typeof fetch = (...args) => fetch(...args),
): Promise<string> {
  let envelope: Envelope;
  try {
    const response = await transport(`${base}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user, password, ...(code === "" ? {} : { code }) }),
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
    envelope = (await response.json()) as Envelope;
  } catch {
    throw new ApiFailure("NETWORK");
  }
  const token = (envelope.data as { token?: unknown } | undefined)?.token;
  if (envelope.status === "ok" && typeof token === "string") return token;
  const failure = API_CODES.find((known) => known === envelope.error?.code) ?? "INTERNAL_FAULT";
  throw new ApiFailure(failure, envelope.error?.message, envelope.error?.details);
}
