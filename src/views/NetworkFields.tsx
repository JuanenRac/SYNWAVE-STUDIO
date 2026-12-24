// =============================================================================
// SYNWAVE - src/views/NetworkFields.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The fields of the network settings, shared by the DAB chain and by the
// multiplex of the stations (which has its encoder inputs on each station).
import { FEC_MAX, freeDestination, type ChainNetwork, type Destination, type NetworkProblem, type ZmqInput } from "../chainNetwork";
import type { NetworkTexts } from "../networkText";

const fill = (template: string, value: number) => template.replace("{0}", String(value));

export function NetworkProblems({ own, found }: { own: NetworkTexts; found: NetworkProblem[] }) {
  if (found.length === 0) return null;
  return (
    <ul className="problem" data-testid="network-problems">
      {found.map((problem, n) => <li key={n} data-code={problem.code}>{fill(own[`w_${problem.where}`], problem.id)}: {own[`p_${problem.code}`]}</li>)}
    </ul>
  );
}

export function NetworkFields({ own, network, onChange, inputs }: {
  own: NetworkTexts; network: ChainNetwork; onChange: (change: (old: ChainNetwork) => ChainNetwork) => void;
  /** The sub-channels that may take a ZeroMQ encoder here; absent where the inputs are set elsewhere. */
  inputs?: number[];
}) {
  const flag = (key: "zmq_enabled" | "watch_multiplex", words: string) => (
    <label className="check"><input type="checkbox" name={key} checked={network[key]} onChange={(event) => { const on = event.target.checked; onChange((old) => ({ ...old, [key]: on })); }} /> {words}</label>
  );
  const input = (subchannel: number, change: ZmqInput | null) => onChange((old) => ({
    ...old, inputs: [...old.inputs.filter((one) => one.subchannel !== subchannel), ...(change === null ? [] : [change])].sort((a, b) => a.subchannel - b.subchannel),
  }));
  const destination = (id: number, change: Partial<Destination>) => onChange((old) => ({
    ...old, destinations: old.destinations.map((item) => (item.id === id ? { ...item, ...change } : item)),
  }));
  const add = () => onChange((old) => {
    const id = freeDestination(old.destinations);
    return id === null ? old : { ...old, destinations: [...old.destinations, { id, kind: "udp", address: "127.0.0.1", port: 12000 + id, pft: false, fec: null, enabled: false }] };
  });
  // Sub-channels that left the multiplex stay listed while they have an input, so that it can be taken out.
  const listed = [...new Set([...(inputs ?? []), ...network.inputs.map((one) => one.subchannel)])].sort((a, b) => a - b);

  return (
    <>
      <fieldset>
        <legend>{own.inputs}</legend>
        {flag("zmq_enabled", own.zmq)}
        <p className="hint">{own.zmqNote}</p>
        {inputs !== undefined && listed.map((id) => {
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
              <select name={`kind-${item.id}`} value={item.kind} onChange={(event) => destination(item.id, event.target.value === "tcp" ? { kind: "tcp", pft: false, fec: null } : { kind: "udp" })}>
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
            <button type="button" data-action="remove-destination" onClick={() => onChange((old) => ({ ...old, destinations: old.destinations.filter((one) => one.id !== item.id) }))}>{own.remove}</button>
          </div>
        ))}
        <button type="button" data-action="add-destination" disabled={freeDestination(network.destinations) === null} onClick={add}>{own.add}</button>
      </fieldset>
      {flag("watch_multiplex", own.watch)}
    </>
  );
}
