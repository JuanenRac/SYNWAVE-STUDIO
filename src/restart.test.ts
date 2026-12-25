// =============================================================================
// SYNWAVE - src/restart.test.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Waiting for the server after a restart, and the words for why it was refused.
import { describe, expect, it } from "vitest";
import { ApiFailure, Client } from "./api/client";
import { TEXT } from "./i18n";
import { restartRefusal, serverIsBack } from "./restart";
import { SYSTEM_TEXT } from "./systemText";

const timing = { first: 1, every: 1, settle: 50, limit: 200 };
const answering = (answers: boolean[]) => new Client({ token: "t" }, "", (async () => {
  if (!(answers.shift() ?? true)) throw new TypeError("gone");
  return new Response(JSON.stringify({ status: "ok" }));
}) as typeof fetch);

describe("waiting for the server", () => {
  it("is over once it has gone and answers again", async () => {
    const answers = [true, false, false, true, false];
    expect(await serverIsBack(answering(answers), () => false, timing)).toBe(true);
    expect(answers).toEqual([false]);
  });

  it("gives up after the limit", async () => {
    const client = new Client({ token: "t" }, "", (async () => { throw new TypeError("gone"); }) as typeof fetch);
    expect(await serverIsBack(client, () => false, { ...timing, limit: 5 })).toBe(false);
  });
});

describe("why a restart was refused", () => {
  const own = SYSTEM_TEXT.en;
  const refused = (reason: string, more: Record<string, unknown> = {}) => restartRefusal(own, TEXT.en, new ApiFailure("INVALID_STATE", "no", { reason, ...more }));

  it("says each reason in words, with the seconds to wait", () => {
    expect(refused("restart_disabled")).toBe(own.restartOff);
    expect(refused("restart_unavailable")).toBe(own.restartUnavailable);
    expect(refused("restart_too_soon", { retry_after_s: 40 })).toContain("40 s");
  });
});
