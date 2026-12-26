// =============================================================================
// SYNWAVE - src/views/Continuity.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The offers to resume after a mains cut or to stand in for another unit. This
// screen only shows them: an offer is taken on the emission screen, where a
// person arms and activates with the usual confirmations.
import { useCallback, useEffect, useState } from "react";
import { ApiFailure, type Client } from "../api/client";
import { OFFER_STATES, type ContinuityView, type OfferState } from "../api/equipment";
import type { Identity } from "../api/types";
import { EQUIPMENT_TEXT, type EquipmentTexts } from "../equipmentText";
import type { Language, Texts } from "../i18n";
import { may } from "../model";
import { Mark, type Shape } from "./Marks";
import { ChainDiagram, type NodeState } from "./visual/ChainDiagram";
import { Glyph, type GlyphName } from "./visual/Glyph";
import { Intro } from "./visual/Intro";
import { Panel } from "./visual/Panel";
import { Steps } from "./visual/Steps";

export const CONTINUITY_POLL_MS = 3000;

const STATE_MARK: Record<OfferState, { shape: Shape; sign: string; tone: "plain" | "attention" | "alarm" }> = {
  off: { shape: "dashed", sign: "–", tone: "plain" },
  not_applicable: { shape: "dashed", sign: "–", tone: "plain" },
  refused: { shape: "diamond", sign: "×", tone: "alarm" },
  waiting: { shape: "triangle", sign: "…", tone: "attention" },
  offered: { shape: "octagon", sign: "!", tone: "attention" },
  taken: { shape: "circle", sign: "✓", tone: "plain" },
};

const stateWord = (own: EquipmentTexts, state: OfferState) => own[`st_${state}`];

function Offer({ own, id, title, glyph, offer, language, view, me, onOpen }: {
  own: EquipmentTexts;
  id: "resume" | "standby";
  title: string;
  glyph: GlyphName;
  offer: ContinuityView["resume"];
  language: Language;
  view: ContinuityView;
  me: Identity | null;
  onOpen: () => void;
}) {
  const known = offer !== null && OFFER_STATES.includes(offer.state) ? offer : null;
  return (
    <Panel name={id} title={title} glyph={glyph} badge={known === null
      ? <Mark shape="dashed" sign="?" tone="attention" text="—" />
      : <Mark {...STATE_MARK[known.state]} text={stateWord(own, known.state)} />}>
      {known === null ? <p>{own.noAnswer}</p> : (
        <>
          <Steps label={`${own.offerSteps}: ${title}`} at={["waiting", "offered", "taken"].includes(known.state) ? known.state : null}
            steps={[
              { id: "waiting", glyph: "clock", name: stateWord(own, "waiting") },
              { id: "offered", glyph, name: stateWord(own, "offered") },
              { id: "taken", glyph: "check", name: stateWord(own, "taken") },
            ]} />
          {/* The reason is the short English sentence of the supervisor, written as it came. */}
          {known.reason !== "" && <p className="hint" lang="en" data-testid={`${id}-reason`}>{known.reason}</p>}
          {known.state === "offered" && (
            <div className="offer-take">
              {!view.take.arm_enabled ? <p role="status">{own.armOff}</p> : !may(me, "arm") ? <p role="status">{own.noArm}</p> : (
                <button type="button" data-action="take" lang={language} onClick={onOpen}><Glyph name="transmitter" size={18} /> {own.take}</button>
              )}
              <p className="hint">{own.takeHint}</p>
            </div>
          )}
        </>
      )}
    </Panel>
  );
}

export function Continuity({ language, text, client, me, onOpen }: {
  language: Language;
  text: Texts;
  client: Client;
  me: Identity | null;
  /** Opens the emission screen, where an offer is taken. */
  onOpen: () => void;
}) {
  const own = EQUIPMENT_TEXT[language];
  const [view, setView] = useState<ContinuityView | null>(null);
  const [problem, setProblem] = useState<"tooOld" | "failed" | null>(null);

  const read = useCallback(async () => {
    try {
      const { data } = await client.continuity();
      if (typeof data.enabled !== "boolean" || typeof data.peer !== "object" || typeof data.take !== "object") throw new ApiFailure("INTERNAL_FAULT");
      setView(data);
      setProblem(null);
    } catch (failure) {
      setProblem(failure instanceof ApiFailure && failure.code === "NOT_FOUND" ? "tooOld" : "failed");
    }
  }, [client]);

  useEffect(() => {
    void read();
    const poll = setInterval(() => void read(), CONTINUITY_POLL_MS);
    return () => clearInterval(poll);
  }, [read]);

  const when = (value: string | null) => (value === null ? "—" : new Date(value).toLocaleString(language));
  const truth = (value: boolean | null) => (value === null ? "—" : value ? own.yes : own.no);
  const peerState: NodeState = view === null || view.link !== "ok" ? "none" : view.peer_alarm ? "alarm" : view.peer.last_report_at === null ? "none" : "ok";

  return (
    <section data-testid="continuity" className="continuity">
      <h1>{text.continuity}</h1>
      <Intro language={language}>{own.continuityIntro}</Intro>
      {problem !== null && <p role="alert" className="problem">{own[problem]}</p>}
      {view === null ? problem === null && <p>{own.loading}</p> : !view.enabled ? (
        <div className="off-card" data-testid="continuity-off">
          <Glyph name="restart" size={40} />
          <p><strong>{own.off}</strong></p>
          <p className="hint">{own.contOffHow}</p>
        </div>
      ) : (
        <>
          <p className="row">
            {view.simulated && <Mark shape="triangle" sign="!" tone="attention" text={text.simulatedReading} />}
            {!view.available && <span role="status">{own.noSupervisor}</span>}
            {view.available && view.link !== "ok" && <span role="status">{own.noAnswer}</span>}
          </p>
          {view.peer_alarm === "PEER_LOST" || view.peer_alarm === "PEER_FAILED"
            ? <p role="alert" className="problem" data-testid="peer-alarm">{own[`alarm_${view.peer_alarm}`]}</p> : null}
          <div className="panel-grid">
            <Offer own={own} id="resume" title={own.resume} glyph="restart" offer={view.resume} language={language} view={view} me={me} onOpen={onOpen} />
            <Offer own={own} id="standby" title={own.standby} glyph="swap" offer={view.standby} language={language} view={view} me={me} onOpen={onOpen} />
          </div>
          {view.was_on_air_at_cut === true && <p data-testid="was-on-air"><Mark shape="circle" sign="✓" text={own.wasOnAir} /></p>}
          <ChainDiagram language={language} title={own.peers} simulated={view.simulated ? text.simulatedReading : undefined} nodes={[
            {
              id: "this", glyph: "server", name: own.thisUnit, figure: view.peer.sends ? truth(view.peer.sent_ok) : "—", state: view.link === "ok" ? "ok" : "none",
              rows: [[own.sends, truth(view.peer.sends)], [own.sentOk, truth(view.peer.sent_ok)]],
            },
            {
              id: "other", glyph: "server", name: own.otherUnit, figure: view.peer.last_report_at === null ? "—" : new Date(view.peer.last_report_at).toLocaleTimeString(language),
              state: peerState, rows: [[own.receives, truth(view.peer.receives)], [own.lastReport, when(view.peer.last_report_at)]],
            },
          ]} />
        </>
      )}
    </section>
  );
}
