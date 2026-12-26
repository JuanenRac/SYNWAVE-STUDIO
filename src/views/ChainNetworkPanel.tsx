// =============================================================================
// SYNWAVE - src/views/ChainNetworkPanel.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The network settings of the DAB chain: applied through the server, with the
// permission and after a confirmation, or copied into chain.conf by a person.
// The server and the chain service say whether applying is possible.
import { useCallback, useEffect, useState } from "react";
import { ApiFailure, type Client } from "../api/client";
import type { DabMultiplexView, Identity } from "../api/types";
import { APPLY_TEXT } from "../applyText";
import { chainLines, emptyNetwork, networkProblems, savedNetwork, saveNetwork, type ChainNetwork } from "../chainNetwork";
import { TEXT, type Language } from "../i18n";
import { may } from "../model";
import { NETWORK_TEXT } from "../networkText";
import { NetworkFields, NetworkProblems } from "./NetworkFields";
import { Intro } from "./visual/Intro";

const POLL_MS = 2000;

export function ChainNetworkPanel({ language, subchannels, client, me = null }: { language: Language; subchannels: number[]; client?: Client | null; me?: Identity | null }) {
  const own = NETWORK_TEXT[language];
  const said = APPLY_TEXT[language];
  const [open, setOpen] = useState(false);
  const [network, setNetwork] = useState<ChainNetwork>(savedNetwork);
  useEffect(() => saveNetwork(network), [network]);
  const found = networkProblems(network, subchannels);

  const [view, setView] = useState<DabMultiplexView | null>(null);
  const [inUse, setInUse] = useState<ChainNetwork | null>(null);
  const [asked, setAsked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [refused, setRefused] = useState<string | null>(null);
  const read = useCallback(async () => {
    if (!client) return;
    try {
      setView((await client.dabMultiplex()).data);
      setInUse((await client.dab()).data.chain?.network ?? null);
    } catch {
      // What cannot be read is not kept as if it still held.
      setView(null);
      setInUse(null);
    }
  }, [client]);
  useEffect(() => {
    if (!open) return;
    void read();
    const timer = setInterval(() => void read(), POLL_MS);
    return () => clearInterval(timer);
  }, [open, read]);

  const download = () => {
    const url = URL.createObjectURL(new Blob([chainLines(network)], { type: "text/plain" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "chain-network.conf";
    link.click();
    URL.revokeObjectURL(url);
  };
  const apply = async () => {
    if (!client) return;
    setAsked(false);
    setBusy(true);
    setRefused(null);
    try {
      setView(await client.applyDabNetwork(network));
    } catch (failure) {
      setRefused(failure instanceof ApiFailure ? failure.message : String(failure));
      await read();
    } finally {
      setBusy(false);
    }
  };
  const allowed = may(me, "configure");
  const why = !view?.enabled ? own.notSetUp : !allowed ? said.noRole : !view.takes_network ? own.notTaken : null;

  return (
    <section className="chain-network" data-testid="chain-network">
      <button type="button" data-action="network-open" aria-expanded={open} onClick={() => setOpen(!open)}>{own.show}</button>
      {open && (
        <div className="mux-panel">
          <Intro language={language}>{own.intro}</Intro>
          <NetworkFields own={own} network={network} onChange={setNetwork} inputs={subchannels} />
          <NetworkProblems own={own} found={found} />
          <h4>{own.lines}</h4>
          <pre data-testid="chain-lines">{chainLines(network)}</pre>
          <div className="row">
            <button type="button" data-action="download-network" disabled={found.length > 0} onClick={download}>{own.download}</button>
            <button type="button" data-action="network-in-use" disabled={inUse === null} onClick={() => setNetwork({ ...emptyNetwork(), ...inUse })}>{own.takeInUse}</button>
            <button type="button" data-action="apply-network" disabled={busy || asked || why !== null || found.length > 0 || view?.can_apply !== true} aria-describedby="network-apply-why" onClick={() => setAsked(true)}>{own.apply}</button>
          </div>
          {asked && (
            <span className="confirm" role="alertdialog" aria-label={own.apply}>
              <span>{own.applyConfirm}</span>
              <button type="button" data-action="network-confirm" disabled={busy} onClick={() => void apply()}>{TEXT[language].confirm}</button>
              <button type="button" data-action="network-cancel" onClick={() => setAsked(false)}>{TEXT[language].cancel}</button>
            </span>
          )}
          <p className="hint" id="network-apply-why">{why}</p>
          {why === null && view && <p data-testid="network-state" data-state={view.state ?? "unknown"} role="status">{said.state}: {said[`s_${view.state ?? "unknown"}`]}{view.detail === null ? "" : ` · ${view.detail}`}</p>}
          {refused !== null && <p role="alert" className="problem">{said.failed}: {refused}</p>}
        </div>
      )}
    </section>
  );
}
