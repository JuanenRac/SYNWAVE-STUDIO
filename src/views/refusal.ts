// =============================================================================
// SYNWAVE - src/views/refusal.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
import { ApiFailure } from "../api/client";
import { label, type Texts } from "../i18n";

/** The reason the server gives for a refusal of the account, user and backup routes, in words. */
export function refusal(text: Texts, failure: unknown): string {
  if (!(failure instanceof ApiFailure)) return text.err_INTERNAL_FAULT;
  if (failure.code === "MODE_NOT_SUPPORTED") return text.err_MODE_NOT_SUPPORTED;
  const reason = failure.details.reason;
  if (typeof reason === "string") return label(text, "acc", reason);
  return failure.code === "NOT_FOUND" ? text.updServerTooOld : label(text, "err", failure.code);
}
