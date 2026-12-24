// =============================================================================
// SYNWAVE - src/server.e2e.test.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The client of Studio against a running SYNWAVE-SERVER and its simulated
// subsystem. Skipped unless tools/server_check.mjs has started one.
import { describe, expect, it } from "vitest";
import { Client, newId } from "./api/client";
import { connectLive } from "./api/live";
import type { Snapshot } from "./api/types";

const env = (globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env;
const base = env.SYNWAVE_E2E_URL ?? "";
const client = (role: "auditor" | "engineer" | "operator" | "service" | "viewer") => new Client({ token: env[`SYNWAVE_E2E_${role.toUpperCase()}`] ?? "" }, base);

/** An order only the simulator knows; Studio itself has no way to send it. */
async function fault(name: string, active: boolean) {
  const response = await fetch(`${base}/api/v1/sim/faults`, {
    method: "POST",
    headers: { Authorization: `Bearer ${env.SYNWAVE_E2E_ENGINEER}`,"Content-Type": "application/json" },
    body: JSON.stringify({
      command_id: newId(), actor: "engineer", target: "simulator", action: "sim.fault", timestamp_utc: new Date().toISOString(),
      parameters: { fault: name, active },
    }),
  });
  expect(response.status).toBe(200);
}

describe.skipIf(base === "")("against SYNWAVE-SERVER", () => {
  it("reads a simulated, muted subsystem and its telemetry", async () => {
    const system = (await client("viewer").system()).data;
    expect(system).toMatchObject({ simulated: true, health: "ONLINE", transmitter: { state: "STOPPED", rf_condition: "MUTED", transmit: "inhibited" } });
    const readings = (await client("viewer").telemetry()).data.readings;
    expect(readings.length).toBeGreaterThan(0);
    // A quantity the simulated plant has no figure for is reported without a value, never as zero.
    expect(readings.every((reading) => (reading.quality === "VALID" ? typeof reading.value === "number" : reading.value === null))).toBe(true);
    expect(readings.every((reading) => typeof reading.age_ms === "number")).toBe(true);
    expect(readings.some((reading) => reading.quality === "VALID")).toBe(true);
  });

  it("serves the catalog and the history that the panels read", async () => {
    const catalog = (await client("viewer").quantityCatalog()).data;
    expect(catalog.quantities.map((quantity) => quantity.id)).toContain("pa.forward_power");
    const from = new Date(Date.now() - 3_600_000).toISOString().replace(/\.\d+Z$/, "Z");
    const series = (await client("viewer").history("pa.forward_power", "1", from, 240)).data;
    expect(series).toMatchObject({ metric_id: "pa.forward_power", unit: "W" });
    expect(Array.isArray(series.points)).toBe(true);
    const file = (await client("viewer").historyExport(["pa.forward_power#1"], from)).data;
    expect(file.csv.startsWith("timestamp_utc,metric_id,instance,value,unit,origin")).toBe(true);
  });

  it("learns the user, role and permissions of each token", async () => {
    expect((await client("viewer").identify()).data).toEqual({ actor: "viewer", role: "viewer", permissions: ["read"] });
    // A newer server also gives the operator the override of the programme and the arming and keying of the transmitter.
    expect((await client("operator").identify()).data.permissions.filter((item) => !["programme", "arm", "transmit"].includes(item))).toEqual(["read", "acknowledge", "inhibit"]);
    expect((await client("service").identify()).data.permissions).toContain("clear_fault");
  });

  it("asks to mute and clears a latched fault according to the role", async () => {
    await expect(client("viewer").inhibit()).rejects.toMatchObject({ code: "PERMISSION_DENIED" });
    expect(await client("operator").inhibit()).toMatchObject({ transmit: "inhibited" });
    await fault("critical_fault", true);
    const alarm = (await client("viewer").alarms()).data.alarms.find((item) => item.active && item.code === "SIM_CRITICAL_FAULT")!;
    await expect(client("operator").clearFault(alarm.alarm_id)).rejects.toMatchObject({ code: "PERMISSION_DENIED" });
    await expect(client("service").clearFault(alarm.alarm_id)).rejects.toMatchObject({ code: "INTERLOCK_OPEN" });
    await fault("critical_fault", false);
    expect((await client("service").clearFault(alarm.alarm_id)).active).toBe(false);
    expect((await client("viewer").system()).data.transmitter).toMatchObject({ state: "STOPPED", transmit: "inhibited" });
  });

  it("reads, overrides and saves the programme on a server that has it, without touching the transmitter", async () => {
    const engineer = client("engineer");
    const first = await engineer.programme().catch((failure: unknown) => failure as { code: string });
    // A server from before the timetable answers that it does not have it.
    if ("code" in first) return expect(first.code).toBe("NOT_FOUND");
    const before = (await engineer.system()).data.transmitter;
    const { revision } = (await engineer.timetable()).data;
    await engineer.setTimetable(revision, {
      time_zone: "Europe/Madrid", defaults: { service_label: "Test" },
      weekly: [{ id: "all", name: "All day", days: [1, 2, 3, 4, 5, 6, 7], start: "00:00", end: "24:00", changes: { dls: "All day" } }], events: [],
    });
    expect((await client("viewer").programme()).data.programme).toEqual({ service_label: "Test", dls: "All day" });
    expect((await client("viewer").programmePreview(7)).data.changes).toEqual([]);
    await expect(client("viewer").overrideProgramme({ dls: "x" })).rejects.toMatchObject({ code: "PERMISSION_DENIED" });
    expect((await client("operator").overrideProgramme({ dls: "Now" }, 5)).programme.dls).toBe("Now");
    expect((await client("operator").releaseProgramme()).override).toBeNull();
    expect((await engineer.system()).data.transmitter).toMatchObject({ state: before.state, transmit: "inhibited" });
  });

  it("saves the RDS settings and runs a traffic announcement on a server that has them", async () => {
    const engineer = client("engineer");
    const first = await engineer.rds().catch((failure: unknown) => failure as { code: string });
    if ("code" in first) return expect(first.code).toBe("NOT_FOUND");
    const saved = await engineer.setRds(first.data.revision, {
      ...first.data.settings, enabled: true, pi: "2C01", ps: "TEST", tp: true, af: [98.1],
      other_stations: [{ pi: "2C02", ps: "OTHER", pty: 1, tp: true, af: [] }],
    });
    expect(saved.encoder_settings).toContain("rds_pi = 2C01");
    await expect(client("viewer").announceTraffic(true, 5, null)).rejects.toMatchObject({ code: "PERMISSION_DENIED" });
    expect((await client("operator").announceTraffic(true, 5, null)).effective.ta).toBe(true);
    expect((await client("operator").announceTraffic(true, 5, "2C02")).announcements).toHaveLength(2);
    await client("operator").announceTraffic(false, undefined, null);
    expect((await client("operator").announceTraffic(false, undefined, "2C02")).announcements).toEqual([]);
    expect((await engineer.system()).data.transmitter).toMatchObject({ transmit: "inhibited" });
  });

  it("acknowledges an alarm according to the role", async () => {
    await fault("sensor_fault", true);
    const alarm = (await client("viewer").alarms()).data.alarms.find((item) => item.active && item.code === "SIM_SENSOR_FAULT")!;
    await expect(client("viewer").acknowledge(alarm.alarm_id)).rejects.toMatchObject({ code: "PERMISSION_DENIED" });
    expect((await client("operator").acknowledge(alarm.alarm_id)).acknowledged_by).toBe("operator");
    await fault("sensor_fault", false);
  });

  it("completes a transaction, and reports the guards of a blocked one", async () => {
    const engineer = client("engineer");
    await expect(client("operator").createTransaction("e2e-0", 0, { "test.level": 1 })).rejects.toMatchObject({ code: "PERMISSION_DENIED" });
    const run = async (id: string) => {
      const generation = (await engineer.configuration()).data.generation;
      await engineer.createTransaction(id, generation, { "test.level": generation + 1 });
      for (const step of ["stage", "validate", "prepare"] as const) await engineer.step(id, step);
    };
    await run("e2e-1");
    expect((await engineer.step("e2e-1", "commit")).state).toBe("COMPLETE");
    expect((await engineer.configuration()).data.settings).toEqual({ "test.level": 1 });
    await run("e2e-2");
    await fault("armed", true);
    await expect(engineer.step("e2e-2", "commit")).rejects.toMatchObject({ code: "INTERLOCK_OPEN", details: { blockers: ["DISARMED"] } });
    await fault("armed", false);
    expect((await engineer.step("e2e-2", "abort")).state).toBe("ABORTED");
    expect((await engineer.transaction("e2e-2")).data.state).toBe("ABORTED");
  });

  it("lets the auditor check the audit chain and nothing else", async () => {
    const auditor = client("auditor");
    expect((await auditor.identify()).data).toMatchObject({ role: "auditor", permissions: ["audit"] });
    expect((await auditor.auditVerify()).data).toMatchObject({ intact: true, broken_at: null });
    await expect(auditor.system()).rejects.toMatchObject({ code: "PERMISSION_DENIED" });
    await expect(client("engineer").audit()).rejects.toMatchObject({ code: "PERMISSION_DENIED" });
  });

  it("gets a snapshot, events and telemetry on the live channel, and the events it missed", async () => {
    let snapshot: Snapshot | null = null;
    const events: number[] = [];
    let telemetry = 0;
    const close = connectLive(`${base.replace(/^http/, "ws")}/ws`, env.SYNWAVE_E2E_VIEWER ?? "", {
      connected: () => undefined,
      snapshot: (data) => { snapshot = data; },
      event: (event) => events.push(event.sequence),
      telemetry: () => { telemetry += 1; },
    });
    await expect.poll(() => snapshot).not.toBeNull();
    await client("operator").system();
    await fault("sensor_fault", true);
    await expect.poll(() => events.length).toBeGreaterThan(0);
    await expect.poll(() => telemetry).toBeGreaterThan(0);
    close();
    await fault("sensor_fault", false);
    const missed = (await client("viewer").eventsAfter(snapshot!.boot_id, events[0]!)).data;
    expect(missed.snapshot_required).toBe(false);
    expect(missed.events.some((event) => event.event_type === "FAULT_CLEARED")).toBe(true);
  });

  it("reads the FM and DAB snapshots, writes a setting and goes back, without touching the transmitter", async () => {
    const engineer = client("engineer");
    const fm = (await client("viewer").fm()).data.channels;
    expect(fm[0]).toMatchObject({ origin: "SIMULATED", channel: 1 });
    expect((await client("viewer").dab()).data.channels[0]).toMatchObject({ origin: "SIMULATED", capacity: { total_cu: 864 } });
    const catalog = (await client("viewer").settingsCatalog()).data;
    expect(catalog.settings.map((spec) => spec.id)).toContain("system.name");
    const before = (await engineer.settings()).data;
    await expect(client("viewer").writeSettings(before.generation, { "system.name": "Studio" })).rejects.toMatchObject({ code: "PERMISSION_DENIED" });
    await expect(engineer.writeSettings(before.generation, { "fm.1.preemphasis_us": 75 })).rejects.toMatchObject({ details: { reason: "confirmation_required" } });
    const written = await engineer.writeSettings(before.generation, { "system.name": "Studio" });
    expect(written.values["system.name"]).toBe("Studio");
    await expect(engineer.writeSettings(before.generation, { "system.name": "Late" })).rejects.toMatchObject({ code: "STALE_REVISION" });
    expect((await engineer.rollbackSettings(written.generation, true)).values["system.name"]).toBe(before.values["system.name"]);
    expect((await engineer.system()).data.transmitter).toMatchObject({ transmit: "inhibited" });
  });
});

describe.skipIf(base === "")("the analyzer and the notice channels of SYNWAVE-SERVER", () => {
  it("say that nothing is configured, without any figure", async () => {
    const viewer = client("viewer");
    const summary = (await viewer.analyzer()).data;
    expect(summary).toMatchObject({ enabled: false, link: "off", reading: null, mask: { exceeded: null, worst_margin_db: null } });
    for (const part of [viewer.analyzerSpectrum(), viewer.analyzerWaterfall(), viewer.analyzerFm(), viewer.analyzerDab()]) {
      expect((await part).data).toMatchObject({ link: "off", reading: null });
    }
    const channels = (await viewer.notifications()).data.channels;
    expect(channels.map((channel) => channel.id)).toEqual(["webhook", "syslog", "email", "telegram"]);
    expect(channels.every((channel) => !channel.enabled)).toBe(true);
    await expect(viewer.testNotification("webhook")).rejects.toMatchObject({ code: "PERMISSION_DENIED" });
  });
});
