// =============================================================================
// SYNWAVE - src/views/SourceFields.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The pieces of the card of a source of the DAB chain: an input that may be one
// of the test signals of the encoder, and the addresses of a packet data source.
import type { ChosenSource, PacketAddress } from "../api/types";
import type { SourceTexts } from "../sourceText";

const SIGNALS = ["tone", "sweep", "noise", "channels"] as const;
export const PACKETS_MAX = 16;

export const isTest = (input: string | undefined) => input?.startsWith("test:") === true;

/** Whether a source says all it must before it can be applied. */
export function completeSource(source: ChosenSource): boolean {
  if (source.codec === "packets") {
    const rows = source.packets ?? [];
    const used = new Set(rows.map((row) => row.address));
    return rows.length > 0 && used.size === rows.length &&
      rows.every((row) => row.address >= 1 && row.address <= 1021 && /^(dir:.+|udp:[^:]+:[0-9]+)$/.test((row.input ?? "").trim()));
  }
  return (source.input ?? "").trim() !== "" && (source.input_backup === undefined || source.input_backup.trim() !== "");
}

export function InputField({ name, label, value, testable, own, onChange }: {
  name: string; label: string; value: string; testable: boolean; own: SourceTexts; onChange: (value: string) => void;
}) {
  const [, signal = "", frequency = ""] = isTest(value) ? value.split(":") : [];
  return (
    <>
      {(testable || signal !== "") && (
        <label>{`${label}: ${own.signal}`}
          <select name={`${name}-signal`} value={signal} onChange={(event) => onChange(event.target.value === "" ? "" : `test:${event.target.value}`)}>
            <option value="">{own.signalOwn}</option>
            {SIGNALS.map((item) => <option key={item} value={item}>{own[`t_${item}`]}</option>)}
          </select>
        </label>
      )}
      {signal === "" && (
        <label>{label}
          <input name={name} value={value} maxLength={800} spellCheck={false} autoComplete="off" onChange={(event) => onChange(event.target.value)} />
        </label>
      )}
      {signal === "tone" && (
        <label>{own.toneHz}
          <input type="number" name={`${name}-hz`} min={20} max={20000} placeholder="1000" value={frequency}
            onChange={(event) => onChange(event.target.value === "" ? "test:tone" : `test:tone:${event.target.value}`)} />
        </label>
      )}
    </>
  );
}

export function PacketRows({ index, rows, own, onChange }: { index: number; rows: PacketAddress[]; own: SourceTexts; onChange: (rows: PacketAddress[]) => void }) {
  const change = (at: number, changes: Partial<PacketAddress>) => onChange(rows.map((row, i) => (i === at ? { ...row, ...changes } : row)));
  const next = () => Math.max(0, ...rows.map((row) => row.address)) + 1;
  return (
    <div className="source-part">
      {rows.map((row, at) => (
        <div className="row" key={at} data-packet={at}>
          <label>{own.packetAddress}
            <input type="number" name={`packet-address-${index}-${at}`} min={1} max={1021} value={row.address || ""} onChange={(event) => change(at, { address: Math.round(Number(event.target.value)) })} />
          </label>
          <label>{own.packetInput}
            <input name={`packet-input-${index}-${at}`} value={row.input ?? ""} maxLength={800} spellCheck={false} autoComplete="off" onChange={(event) => change(at, { input: event.target.value })} />
          </label>
          <button type="button" data-action="remove-address" disabled={rows.length === 1} onClick={() => onChange(rows.filter((_, i) => i !== at))}>{own.removeAddress}</button>
        </div>
      ))}
      <button type="button" data-action="add-address" disabled={rows.length >= PACKETS_MAX || next() > 1021} onClick={() => onChange([...rows, { address: next(), input: "dir:" }])}>{own.addAddress}</button>
      <p className="hint">{own.packetHint}</p>
    </div>
  );
}
