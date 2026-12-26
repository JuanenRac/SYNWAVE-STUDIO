// =============================================================================
// SYNWAVE - src/views/Network.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The unit on the network: discovery and pairing of phones, the links of the
// computer (station service, EDI, files, MQTT) and the EDI reception. Each part
// is read apart and only what the server and the role give is shown.
import { useEffect, useState } from "react";
import { ApiFailure, type Client } from "../api/client";
import type { Identity, MuxLinks, PairingCode, PairingView, ReceptionView, SystemInfo } from "../api/types";
import { label, type Language, type Texts } from "../i18n";
import { LINK_TEXT } from "../linkText";
import { may } from "../model";
import { QrCode } from "./QrCode";
import { useAsked, type Problem } from "./useAsked";
import { VISUAL_TEXT } from "../visualText";
import { ChainDiagram } from "./visual/ChainDiagram";

const fill = (template: string, ...values: (string | number)[]) => values.reduce<string>((out, value, at) => out.replace(`{${at}}`, String(value)), template);
const bytes = (value: number) => (value >= 1e9 ? `${(value / 1e9).toFixed(1)} GB` : value >= 1e6 ? `${(value / 1e6).toFixed(1)} MB` : `${Math.round(value / 1e3)} kB`);

type Words = (typeof LINK_TEXT)["en"];
const word = (own: Words, key: string) => (own as Record<string, string>)[key] ?? key;
const told = (own: Words, problem: Problem) => (problem === "tooOld" ? own.tooOld : own.failed);

function Phones({ language, text, client }: { language: Language; text: Texts; client: Client }) {
  const own = LINK_TEXT[language];
  const { data, problem, take } = useAsked<PairingView>(() => client.pairing(), (found) => typeof found.discovery === "boolean");
  const [code, setCode] = useState<PairingCode | null>(null);
  const [error, setError] = useState<string | null>(null);
  const secure = globalThis.location?.protocol === "https:";
  const order = async (run: () => Promise<void>) => {
    setError(null);
    try {
      await run();
    } catch (failure) {
      setError(label(text, "err", failure instanceof ApiFailure ? failure.code : "INTERNAL_FAULT"));
    }
  };
  if (!data) return <p>{problem ? told(own, problem) : own.loading}</p>;
  return (
    <div data-testid="network-phones">
      {(["discovery", "pairing"] as const).map((name) => (
        <p key={name} data-switch={name}>
          <strong>{own[name]}</strong>: {data[name] ? own.on : own.off}{" "}
          <button type="button" data-action={`switch-${name}`} onClick={() => void order(async () => {
            take((await client.setPairing({ [name]: !data[name] })).data);
            if (name === "pairing") setCode(null);
          })}>{data[name] ? own.switchOff : own.switchOn}</button>
        </p>
      ))}
      <p className="hint">{fill(own.ports, data.discovery_port, data.public_port)}</p>
      <p className="hint">{own.fingerprint}: {data.cert_fingerprint ? <code style={{ overflowWrap: "anywhere" }}>{data.cert_fingerprint}</code> : own.noCertificate}</p>
      {!data.kept && <p className="hint">{own.notKept}</p>}
      {data.pairing && (secure
        ? <button type="button" data-action="pairing-code" onClick={() => void order(async () => setCode((await client.pairingCode(globalThis.location.origin)).data))}>{own.makeCode}</button>
        : <p className="hint">{own.needsHttps}</p>)}
      {data.pairing && code && (
        <div>
          {/* The text the apps read, its keys in alphabetical order. */}
          <QrCode value={`synwave-pair:${JSON.stringify({ cert: code.cert_fingerprint, code: code.code, origin: code.origin, v: 1 })}`} title={own.pairing} />
          <p>{fill(own.scan, new Date(code.expires_at).toLocaleTimeString(language))}</p>
        </div>
      )}
      {error && <p role="alert" className="problem">{error}</p>}
    </div>
  );
}

function Links({ language, client, me }: { language: Language; client: Client; me: Identity | null }) {
  const own = LINK_TEXT[language];
  const { data, problem, read } = useAsked<MuxLinks>(() => client.muxLinks(), (found) => Array.isArray(found.chains) && typeof found.stations === "object");
  const [system, setSystem] = useState<SystemInfo | null>(null);
  const administrator = me?.role === "administrator";
  useEffect(() => {
    let shown = true;
    if (administrator) void client.systemInfo().then(({ data: info }) => shown && info?.mqtt && setSystem(info), () => undefined);
    return () => {
      shown = false;
    };
  }, [client, administrator]);
  if (!data) return <p>{problem ? told(own, problem) : own.loading}</p>;
  const edi = data.chains.flatMap((chain) => chain.edi_destinations.map((item) => ({ ...item, channel: chain.channel })));
  return (
    <div data-testid="network-links">
      <p><button type="button" data-action="links-refresh" onClick={() => void read()}>{own.refresh}</button></p>
      <ChainDiagram language={language} title={VISUAL_TEXT[language].chainNet} nodes={[
        { id: "browser", glyph: "browser", name: VISUAL_TEXT[language].browser, figure: globalThis.location?.host || "—", state: "ok", rows: [[own.computer, globalThis.location?.origin ?? "—"]] },
        { id: "server", glyph: "server", name: VISUAL_TEXT[language].server, figure: `${data.host.cpus} CPU`, state: "ok",
          rows: [[own.memory, `${bytes(data.host.memory_free_bytes)} / ${bytes(data.host.memory_total_bytes)}`], [own.load, String(data.host.load_1m)]] },
        { id: "stations", glyph: "stations", name: VISUAL_TEXT[language].stations, figure: word(own, `link_${data.stations.link}`),
          state: data.stations.link === "ok" ? "ok" : data.stations.link === "off" ? "off" : "warn",
          rows: [[own.stations, data.stations.link === "ok" ? fill(own.withSound, data.stations.with_sound, data.stations.total) : word(own, `link_${data.stations.link}`)]] },
      ]} />
      <dl className="facts">
        <div><dt>{own.stations}</dt>
        <dd>{word(own, `link_${data.stations.link}`)}{data.stations.link === "ok" ? ` · ${fill(own.withSound, data.stations.with_sound, data.stations.total)}` : ""}</dd></div>
        {system && <div><dt>{own.mqtt}</dt><dd>{!system.mqtt.configured ? own.link_off : system.mqtt.connected ? own.connected : own.disconnected}</dd></div>}
        <div><dt>{own.computer}</dt>
        <dd>{own.memory}: {bytes(data.host.memory_free_bytes)} / {bytes(data.host.memory_total_bytes)} · {own.load}: {data.host.load_1m} ({data.host.cpus} CPU)</dd></div>
      </dl>
      {edi.length > 0 && (
        <>
          <h3>{own.edi}</h3>
          <ul>{edi.map((item) => <li key={`${item.channel}-${item.id}`}>DAB {item.channel} · {item.id} ({item.kind}){item.packets === null ? "" : ` · ${fill(own.packets, item.packets)}`}</li>)}</ul>
        </>
      )}
      {data.outputs.length > 0 && (
        <>
          <h3>{own.files}</h3>
          <ul>{data.outputs.map((file) => <li key={file.name}>{file.name}: {file.bytes === null ? "—" : bytes(file.bytes)}{file.bytes_per_s === null ? "" : ` · ${bytes(file.bytes_per_s)}/s`}</li>)}</ul>
        </>
      )}
    </div>
  );
}

function Reception({ language, text, client, me }: { language: Language; text: Texts; client: Client; me: Identity | null }) {
  const own = LINK_TEXT[language];
  const { data, problem, take } = useAsked<ReceptionView>(() => client.reception(), (found) => typeof found.link === "string");
  const [error, setError] = useState<string | null>(null);
  if (!data) return <p>{problem ? told(own, problem) : own.loading}</p>;
  const reading = data.reading;
  const writer = may(me, "configure") || may(me, "administer");
  return (
    <div data-testid="network-reception">
      <p>{word(own, `link_${data.link}`)}{reading?.ensemble.label ? ` · ${reading.ensemble.label}` : ""}{reading ? ` · ${reading.services.length}` : ""}</p>
      {reading && !reading.control && <p className="hint">{own.receptionControl}</p>}
      {reading && (["multicast", "announce", "read_labels"] as const).map((name) => (
        <p key={name}>
          {own[name]}: {reading.switches[name] ? own.on : own.off}{" "}
          {writer && reading.control && (
            <button type="button" data-action={`reception-${name}`} onClick={() => {
              setError(null);
              void client.switchReception(name, !reading.switches[name]).then(({ data: after }) => take(after),
                (failure) => setError(label(text, "err", failure instanceof ApiFailure ? failure.code : "INTERNAL_FAULT")));
            }}>{reading.switches[name] ? own.switchOff : own.switchOn}</button>
          )}
        </p>
      ))}
      {error && <p role="alert" className="problem">{error}</p>}
    </div>
  );
}

export function Network({ language, text, client, me }: { language: Language; text: Texts; client: Client; me: Identity | null }) {
  const own = LINK_TEXT[language];
  return (
    <section data-testid="network">
      <h1>{text.network}</h1>
      {me?.role === "administrator" && (
        <>
          <h2>{own.pairing}</h2>
          <Phones language={language} text={text} client={client} />
        </>
      )}
      <h2>{own.links}</h2>
      <Links language={language} client={client} me={me} />
      <h2>{own.reception}</h2>
      <Reception language={language} text={text} client={client} me={me} />
    </section>
  );
}
