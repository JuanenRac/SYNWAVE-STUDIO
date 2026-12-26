// =============================================================================
// SYNWAVE - src/views/Nodes.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The nodes of the unit: which answer, which are enrolled and how each one is.
// An administrator enrols or removes, each time with a confirmation; the server
// checks both again. No order here reaches the transmitter.
import { useCallback, useEffect, useState } from "react";
import { ApiFailure, type Client } from "../api/client";
import type { Identity, NodeList, NodeStatus, NodeView } from "../api/types";
import { label, type Language, type Texts } from "../i18n";
import { NODE_TEXT, type NodeTexts } from "../nodeText";
import { Mark } from "./Marks";
import { Intro } from "./visual/Intro";
import { Glyph } from "./visual/Glyph";

export const NODES_POLL_MS = 3000;

const fill = (template: string, ...values: (string | number)[]) =>
  values.reduce<string>((done, value, index) => done.replace(`{${index}}`, String(value)), template);

const word = (own: NodeTexts, prefix: string, code: string) => (own as Record<string, string>)[`${prefix}_${code}`] ?? code;

function problem(own: NodeTexts, text: Texts, failure: unknown): string {
  if (!(failure instanceof ApiFailure)) return text.err_INTERNAL_FAULT;
  const reason = failure.details.reason;
  if (typeof reason === "string" && `reason_${reason}` in own) return word(own, "reason", reason);
  return `${own.refused} ${label(text, "err", failure.code)}`;
}

function StatusMark({ own, status }: { own: NodeTexts; status: NodeStatus }) {
  const shown = word(own, "status", status);
  if (status === "online") return <Mark shape="circle" sign="✓" text={shown} />;
  if (status === "discovered") return <Mark shape="dashed" sign="…" text={shown} />;
  if (status === "silent") return <Mark shape="triangle" sign="!" tone="attention" text={shown} />;
  return <Mark shape="octagon" sign="×" tone="alarm" text={shown} />;
}

/** What was asked about, with the fingerprint seen at that moment: that is what is sent. */
interface Asked {
  order: "enrol" | "remove";
  id: string;
  fingerprint: string;
}

export function Nodes({ language, text, client, me }: { language: Language; text: Texts; client: Client; me: Identity | null }) {
  const own = NODE_TEXT[language];
  const [list, setList] = useState<NodeList | null>(null);
  const [old, setOld] = useState(false);
  const [missing, setMissing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [asked, setAsked] = useState<Asked | null>(null);
  const [busy, setBusy] = useState(false);
  const administrator = me?.role === "administrator";

  const read = useCallback(async () => {
    try {
      setList((await client.nodes()).data);
      setOld(false);
      setMissing(false);
    } catch (failure) {
      if (failure instanceof ApiFailure && failure.code === "NOT_FOUND") setMissing(true);
      // What was read before stays, marked as old.
      else setOld(true);
    }
  }, [client]);

  useEffect(() => {
    void read();
    const poll = setInterval(() => void read(), NODES_POLL_MS);
    return () => clearInterval(poll);
  }, [read]);

  const send = async ({ order, id, fingerprint }: Asked) => {
    setBusy(true);
    setError(null);
    setAsked(null);
    try {
      setList((await (order === "enrol" ? client.enrolNode(id, fingerprint) : client.removeNode(id))).data);
    } catch (failure) {
      setError(problem(own, text, failure));
      await read();
    }
    setBusy(false);
  };

  const nodes = list?.nodes ?? [];
  const enrolled = nodes.filter((node) => node.enrolled);
  const ask = (order: Asked["order"], node: NodeView) => setAsked({ order, id: node.node_id, fingerprint: node.fingerprint });

  return (
    <section data-testid="nodes">
      <h1>{text.nodes}</h1>
      <Intro language={language}>{own.intro}</Intro>
      {missing && <p role="alert" className="problem">{own.tooOld}</p>}
      {old && <p role="status">{text.notFresh}</p>}
      {error && <p role="alert" className="problem">{error}</p>}
      {list?.simulated && <p><Mark shape="triangle" sign="!" tone="attention" text={text.simulated} /></p>}
      {list && <p data-testid="nodes-summary">{fill(own.summary, enrolled.filter((node) => node.status === "online").length, enrolled.length, nodes.length - enrolled.length)}</p>}
      {list && !administrator && <p className="hint">{own.adminOnly}</p>}
      {asked && (
        <p className="confirm" role="alertdialog">
          <span>{asked.order === "enrol" ? fill(own.enrolConfirm, asked.id, asked.fingerprint) : fill(own.removeConfirm, asked.id)}</span>
          <button type="button" data-action="node-confirm" disabled={busy} onClick={() => void send(asked)}>{text.confirm}</button>
          <button type="button" data-action="node-cancel" onClick={() => setAsked(null)}>{text.cancel}</button>
        </p>
      )}
      {list && nodes.length === 0 && <p>{own.none}</p>}
      {nodes.length > 0 && (
        <table>
          <thead>
            <tr><th>{own.node}</th><th>{own.kind}</th><th>{own.status}</th><th>{own.fingerprint}</th><th>{own.lastSeen}</th><th /></tr>
          </thead>
          <tbody>
            {nodes.map((node) => (
              <tr key={node.node_id} data-node={node.node_id} data-status={node.status}>
                <th scope="row">{node.node_id}</th>
                <td><span className="kind"><Glyph name={node.kind.includes("fan") ? "fan" : node.kind.includes("supply") || node.kind.includes("psu") ? "power" : node.kind.includes("pa") ? "transmitter" : "server"} />{word(own, "kind", node.kind)}</span></td>
                <td>
                  <StatusMark own={own} status={node.status} />
                  {node.answering && <div className="hint">{fill(own.answering, node.answering.join(", "))}</div>}
                </td>
                <td><code>{node.fingerprint}</code></td>
                <td>{node.last_seen_age_ms === null ? own.never : fill(own.ago, Math.round(node.last_seen_age_ms / 1000))}</td>
                <td>
                  {administrator && (node.enrolled
                    ? <button type="button" data-action="node-remove" disabled={busy || old} onClick={() => ask("remove", node)}>{own.remove}</button>
                    : node.status === "discovered" && <button type="button" data-action="node-enrol" disabled={busy || old} onClick={() => ask("enrol", node)}>{own.enrol}</button>)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
