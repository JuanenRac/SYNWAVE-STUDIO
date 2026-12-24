// =============================================================================
// SYNWAVE - src/views/ChainNetworkPanel.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The network settings of the DAB chain, written here and copied into chain.conf
// by a person. Applying them from here is shown as not possible, because the
// chain service takes only the multiplex from the server.
import { useEffect, useState } from "react";
import { chainLines, FEC_MAX, freeDestination, networkProblems, savedNetwork, saveNetwork, type ChainNetwork, type Destination, type ZmqInput } from "../chainNetwork";
import type { Language } from "../i18n";
import { NETWORK_TEXT } from "../networkText";

const fill = (template: string, value: number) => template.replace("{0}", String(value));

export function ChainNetworkPanel({ language, subchannels }: { language: Language; subchannels: number[] }) {
  const own = NETWORK_TEXT[language];
  const [open, setOpen] = useState(false);
  const [network, setNetwork] = useState<ChainNetwork>(savedNetwork);
  useEffect(() => saveNetwork(network), [network]);
  const found = networkProblems(network, subchannels);

  const flag = (key: "zmq_enabled" | "watch_multiplex", words: string) => (
    <label className="check"><input type="checkbox" name={key} checked={network[key]} onChange={(event) => setNetwork({ ...network, [key]: event.target.checked })} /> {words}</label>
  );
  const input = (subchannel: number, change: ZmqInput | null) => setNetwork((old) => ({
    ...old, inputs: [...old.inputs.filter((one) => one.subchannel !== subchannel), ...(change === null ? [] : [change])].sort((a, b) => a.subchannel - b.subchannel),
  }));
  const destination = (id: number, change: Partial<Destination>) => setNetwork((old) => ({
    ...old, destinations: old.destinations.map((item) => (item.id === id ? { ...item, ...change } : item)),
  }));
  const add = () => setNetwork((old) => {
    const id = freeDestination(old.destinations);
    return id === null ? old : { ...old, destinations: [...old.destinations, { id, kind: "udp", address: "127.0.0.1", port: 12000 + id, pft: false, fec: null, enabled: false }] };
  });
  const download = () => {
    const url = URL.createObjectURL(new Blob([chainLines(network)], { type: "text/plain" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "chain-network.conf";
    link.click();
    URL.revokeObjectURL(url);
  };
  // Sub-channels that left the multiplex stay listed while they have an input, so that it can be taken out.
  const listed = [...new Set([...subchannels, ...network.inputs.map((one) => one.subchannel)])].sort((a, b) => a - b);

  return (
    <section className="chain-network" data-testid="chain-network">
      <button type="button" data-action="network-open" aria-expanded={open} onClick={() => setOpen(!open)}>{own.show}</button>
      {open && (
        <div className="mux-panel">
          <p className="hint">{own.intro}</p>
          <fieldset>
            <legend>{own.inputs}</legend>
            {flag("zmq_enabled", own.zmq)}
            <p className="hint">{own.zmqNote}</p>
            {listed.map((id) => {
              const chosen = network.inputs.find((one) => one.subchannel === id);
              return (
                <div className="row" key={id} data-input={id}>
                  <label className="check"><input type="checkbox" name={`zmq-${id}`} checked={chosen !== undefined}
                    onChange={(event) => input(id, event.target.checked ? { subchannel: id, address: "127.0.0.1", port: 9200 + id } : null)} /> {fill(own.useZmq, id)}</label>
                  {chosen && (
                    <>
                      <label>{own.address}<input name={`zmq-address-${id}`} maxLength={15} value={chosen.address} onChange={(event) => input(id, { ...chosen, address: event.target.value })} /></label>
                      <label>{own.port}<input name={`zmq-port-${id}`} type="number" min={1} max={65535} value={chosen.port} onChange={(event) => input(id, { ...chosen, port: Number(event.target.value) })} /></label>
                    </>
                  )}
                </div>
              );
            })}
          </fieldset>
          <fieldset>
            <legend>{own.destinations}</legend>
            {network.destinations.map((item) => (
              <div className="row" key={item.id} data-destination={item.id}>
                <strong>{fill(own.destination, item.id)}</strong>
                <label>{own.kind}
                  <select name={`kind-${item.id}`} value={item.kind} onChange={(event) => destination(item.id, { kind: event.target.value === "tcp" ? "tcp" : "udp" })}>
                    <option value="udp">UDP</option>
                    <option value="tcp">TCP</option>
                  </select>
                </label>
                <label>{own.address}<input name={`address-${item.id}`} maxLength={15} value={item.address} onChange={(event) => destination(item.id, { address: event.target.value })} /></label>
                <label>{own.port}<input name={`port-${item.id}`} type="number" min={1} max={65535} value={item.port} onChange={(event) => destination(item.id, { port: Number(event.target.value) })} /></label>
                <label className="check"><input type="checkbox" name={`pft-${item.id}`} disabled={item.kind === "tcp"} checked={item.kind === "udp" && item.pft}
                  onChange={(event) => destination(item.id, { pft: event.target.checked, ...(event.target.checked ? {} : { fec: null }) })} /> {own.pft}</label>
                <label>{own.fec}
                  <select name={`fec-${item.id}`} disabled={item.kind === "tcp" || !item.pft} value={item.fec ?? ""} onChange={(event) => destination(item.id, { fec: event.target.value === "" ? null : Number(event.target.value) })}>
                    <option value="">{own.none}</option>
                    {Array.from({ length: FEC_MAX + 1 }, (_, fec) => <option key={fec} value={fec}>{fec}</option>)}
                  </select>
                </label>
                <label className="check"><input type="checkbox" name={`enabled-${item.id}`} checked={item.enabled} onChange={(event) => destination(item.id, { enabled: event.target.checked })} /> {own.enabled}</label>
                <button type="button" data-action="remove-destination" onClick={() => setNetwork((old) => ({ ...old, destinations: old.destinations.filter((one) => one.id !== item.id) }))}>{own.remove}</button>
              </div>
            ))}
            <button type="button" data-action="add-destination" disabled={freeDestination(network.destinations) === null} onClick={add}>{own.add}</button>
          </fieldset>
          {flag("watch_multiplex", own.watch)}
          {found.length > 0 && (
            <ul className="problem" data-testid="network-problems">
              {found.map((problem, n) => <li key={n} data-code={problem.code}>{fill(own[`w_${problem.where}`], problem.id)}: {own[`p_${problem.code}`]}</li>)}
            </ul>
          )}
          <h4>{own.lines}</h4>
          <pre data-testid="chain-lines">{chainLines(network)}</pre>
          <div className="row">
            <button type="button" data-action="download-network" disabled={found.length > 0} onClick={download}>{own.download}</button>
            <button type="button" data-action="apply-network" disabled aria-describedby="network-apply-why">{own.apply}</button>
          </div>
          <p className="hint" id="network-apply-why">{own.applyWhy}</p>
        </div>
      )}
    </section>
  );
}
