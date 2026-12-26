// =============================================================================
// SYNWAVE - src/api/equipment.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The answers of /api/admin/roles, /api/continuity, /api/recorder and
// /api/blackbox of SYNWAVE-SERVER. Nothing here has a way to the transmitter.
import type { Action, ROLES } from "./types";

export type Role = (typeof ROLES)[number];

export interface RolesView {
  editable: boolean;
  air_editable: boolean;
  locked: Action[];
  changed: Action[];
  security_file: Partial<Record<Action, Role[]>>;
  actions: Action[];
  roles: { role: Role; permissions: Action[]; users: { actor: string; kind: string; disabled: boolean }[] }[];
}

export const OFFER_STATES = ["off", "not_applicable", "refused", "waiting", "offered", "taken"] as const;
export type OfferState = (typeof OFFER_STATES)[number];

export interface ContinuityView {
  enabled: boolean;
  available: boolean;
  link: "off" | "unknown" | "ok";
  resume: { state: OfferState; reason: string } | null;
  standby: { state: OfferState; reason: string } | null;
  was_on_air_at_cut: boolean | null;
  peer_alarm: string | null;
  take: { orders: string[]; arm_enabled: boolean };
  peer: { receives: boolean; sends: boolean; sent_ok: boolean | null; last_report_at: string | null };
  simulated: boolean;
}

export interface RecorderView {
  enabled: boolean;
  link: "off" | "ok" | "unreachable";
  downloads: boolean;
  mark_alarms: boolean;
  marks_lost: number;
  bytes: number | null;
  dropped_bytes: number | null;
  errors: number | null;
  stopped_no_space: boolean | null;
  marks: number | null;
  audio_codec: string | null;
  audio_fallback: boolean | null;
}

export const STREAMS = ["audio", "eti", "edi"] as const;

export interface Segment {
  file: string;
  stream: string;
  start_ms: number;
  end_ms: number | null;
  bytes: number;
  complete: boolean;
  marked: boolean;
}

export interface RecorderMark {
  t_ms: number;
  source: string;
  text: string;
}

export interface Capture {
  id: string;
  cause: string;
  fault_ms: number | null;
  complete: boolean | null;
  simulated: boolean | null;
  bytes: number;
  written_at: string;
  kept: boolean;
}

export interface BlackBoxView {
  enabled: boolean;
  readable: boolean | null;
  captures: Capture[];
  supervisor: { last: string; capturing: boolean; write_errors: number } | null;
}
