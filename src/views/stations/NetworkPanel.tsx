// =============================================================================
// SYNWAVE - src/views/stations/NetworkPanel.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// ZeroMQ, live changes and further EDI destinations of the multiplex of the
// stations: applied only after a confirmation. With the switch of the function
// off only turning things off is left. Nothing here leads to transmission.
import { useState } from "react";
import { emptyNetwork, networkProblems, type ChainNetwork } from "../../chainNetwork";
import type { Language, Texts } from "../../i18n";
import { NETWORK_TEXT } from "../../networkText";
import type { StationEditorTexts } from "../../stationEditorText";
import { NetworkFields, NetworkProblems } from "../NetworkFields";
import { Ask } from "./Ask";

/** True when the settings only switch things off, which is never refused. */
const turnsOff = (network: ChainNetwork) => !network.zmq_enabled && !network.watch_multiplex && network.destinations.length === 0;

export function NetworkPanel({ language, parts, text, inUse, switchedOn, allowed, busy, onApply }: {
  language: Language; parts: StationEditorTexts; text: Texts; inUse: ChainNetwork; switchedOn: boolean; allowed: boolean; busy: boolean; onApply: (network: ChainNetwork) => void;
}) {
  const own = NETWORK_TEXT[language];
  const [network, setNetwork] = useState<ChainNetwork>(() => ({ ...emptyNetwork(), ...inUse }));
  const [asking, setAsking] = useState(false);
  const found = networkProblems(network, []);
  return (
    <div className="mux-panel" data-testid="station-network">
      <h4>{own.show}</h4>
      <p className="hint">{own.stationIntro}</p>
      <NetworkFields own={own} network={network} onChange={setNetwork} />
      <NetworkProblems own={own} found={found} />
      {!switchedOn && <p className="hint">{parts.featureOff}</p>}
      {allowed && (
        <div className="row">
          <button type="button" data-action="station-network-reset" onClick={() => setNetwork({ ...emptyNetwork(), ...inUse })}>{own.takeInUse}</button>
          <button type="button" data-action="station-network-apply" disabled={busy || asking || found.length > 0 || (!switchedOn && !turnsOff(network))} onClick={() => setAsking(true)}>{own.apply}</button>
        </div>
      )}
      {asking && <Ask words={own.applyConfirm} action="station-network" busy={busy} text={text} onNo={() => setAsking(false)} onYes={() => { setAsking(false); onApply(network); }} />}
    </div>
  );
}
