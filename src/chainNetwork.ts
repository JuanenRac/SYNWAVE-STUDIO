// =============================================================================
// SYNWAVE - src/chainNetwork.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The network settings of the DAB chain service, without React: ZeroMQ encoder
// inputs, further EDI destinations and live changes of the multiplex, as the
// lines of chain.conf of SYNWAVE-MUX. The server cannot write that file, so the
// lines are copied there by a person. Everything is off as shipped.
export const DESTINATIONS_MAX = 16;
export const FEC_MAX = 5;

export interface Destination {
  id: number;
  kind: "udp" | "tcp";
  address: string;
  port: number;
  /** UDP only: PFT fragments, and how many lost ones Reed-Solomon makes good (null for none). */
  pft: boolean;
  fec: number | null;
  enabled: boolean;
}

export interface ZmqInput {
  subchannel: number;
  address: string;
  port: number;
}

export interface ChainNetwork {
  zmq_enabled: boolean;
  watch_multiplex: boolean;
  inputs: ZmqInput[];
  destinations: Destination[];
}

export const emptyNetwork = (): ChainNetwork => ({ zmq_enabled: false, watch_multiplex: false, inputs: [], destinations: [] });

export type NetworkProblemCode = "address" | "port" | "port_repeated" | "fec" | "zmq_off" | "subchannel";
export interface NetworkProblem {
  code: NetworkProblemCode;
  where: "input" | "destination";
  /** The sub-channel of an input, the number of a destination. */
  id: number;
}

const ipv4 = (text: string) => {
  const parts = text.split(".");
  return parts.length === 4 && parts.every((part) => /^(0|[1-9][0-9]{0,2})$/.test(part) && Number(part) <= 255);
};
const portOk = (port: number) => Number.isInteger(port) && port >= 1 && port <= 65535;

export function networkProblems(network: ChainNetwork, subchannels: readonly number[]): NetworkProblem[] {
  const found: NetworkProblem[] = [];
  const ports = new Set<number>();
  for (const input of network.inputs) {
    const at = { where: "input" as const, id: input.subchannel };
    if (!subchannels.includes(input.subchannel)) found.push({ code: "subchannel", ...at });
    if (!network.zmq_enabled) found.push({ code: "zmq_off", ...at });
    if (!ipv4(input.address)) found.push({ code: "address", ...at });
    if (!portOk(input.port)) found.push({ code: "port", ...at });
    else if (ports.has(input.port)) found.push({ code: "port_repeated", ...at });
    ports.add(input.port);
  }
  for (const item of network.destinations) {
    const at = { where: "destination" as const, id: item.id };
    if (!ipv4(item.address)) found.push({ code: "address", ...at });
    if (!portOk(item.port)) found.push({ code: "port", ...at });
    if (item.kind === "udp" && item.fec !== null && (!item.pft || !Number.isInteger(item.fec) || item.fec < 0 || item.fec > FEC_MAX)) found.push({ code: "fec", ...at });
  }
  return found;
}

export const freeDestination = (destinations: readonly Destination[]): number | null => {
  for (let id = 1; id <= DESTINATIONS_MAX; id += 1) if (!destinations.some((item) => item.id === id)) return id;
  return null;
};

const onOff = (value: boolean) => (value ? "on" : "off");

/** The lines for chain.conf. */
export function chainLines(network: ChainNetwork): string {
  const lines = [`mux.zmq_enabled = ${onOff(network.zmq_enabled)}`, `mux.watch_multiplex = ${onOff(network.watch_multiplex)}`];
  for (const input of network.inputs) lines.push(`source.${input.subchannel} = zmq:${input.address}:${input.port}`);
  for (const item of [...network.destinations].sort((a, b) => a.id - b.id)) {
    const protection = item.kind === "udp" && item.pft ? ` pft${item.fec === null ? "" : ` fec=${item.fec}`}` : "";
    lines.push(`mux.destination.${item.id} = ${item.kind}:${item.address}:${item.port}${protection}`, `mux.destination.${item.id}.enabled = ${onOff(item.enabled)}`);
  }
  return `${lines.join("\n")}\n`;
}

const DRAFT_KEY = "synwave.studio.chain-network";
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

/** The draft of this browser; everything off when there is none that can be read. */
export function savedNetwork(): ChainNetwork {
  try {
    const value: unknown = JSON.parse(globalThis.localStorage?.getItem(DRAFT_KEY) ?? "");
    if (isRecord(value) && typeof value.zmq_enabled === "boolean" && typeof value.watch_multiplex === "boolean" &&
      Array.isArray(value.inputs) && value.inputs.every(isRecord) && Array.isArray(value.destinations) && value.destinations.every(isRecord)) {
      return value as unknown as ChainNetwork;
    }
  } catch {
    // Nothing kept, or nothing that can be read.
  }
  return emptyNetwork();
}

export function saveNetwork(network: ChainNetwork): void {
  try {
    globalThis.localStorage?.setItem(DRAFT_KEY, JSON.stringify(network));
  } catch {
    // The draft then lasts for this page only.
  }
}
