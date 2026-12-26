// =============================================================================
// SYNWAVE - src/views/NoticeChannels.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The channels that tell of alarms (webhook, syslog, e-mail, Telegram): which are
// on and how they are doing. They are set on the unit; from here an administrator
// can only queue a test notice.
import { useCallback, useEffect, useState } from "react";
import { ApiFailure, type Client } from "../api/client";
import type { Identity, NoticeChannelId, NotificationsView } from "../api/types";
import { CHANNEL_TEXT } from "../channelText";
import { label, type Language, type Texts } from "../i18n";
import { may } from "../model";
import { Mark } from "./Marks";
import { MISSING } from "./snapshotParts";
import { Intro } from "./visual/Intro";

export const CHANNELS_POLL_MS = 5000;

const NAMES: Record<NoticeChannelId, string> = { webhook: "Webhook", syslog: "Syslog", email: "E-mail", telegram: "Telegram" };

export function NoticeChannels({ language, text, client, me }: { language: Language; text: Texts; client: Client; me: Identity | null }) {
  const own = CHANNEL_TEXT[language];
  const [view, setView] = useState<NotificationsView | null>(null);
  const [problem, setProblem] = useState<"tooOld" | "failed" | null>(null);
  const [busy, setBusy] = useState(false);
  const [outcome, setOutcome] = useState<{ ok: boolean; message: string } | null>(null);

  const read = useCallback(async () => {
    try {
      const { data } = await client.notifications();
      if (!Array.isArray(data.channels)) throw new ApiFailure("INTERNAL_FAULT");
      setView(data);
      setProblem(null);
    } catch (failure) {
      setProblem(failure instanceof ApiFailure && failure.code === "NOT_FOUND" ? "tooOld" : "failed");
    }
  }, [client]);

  useEffect(() => {
    void read();
    const timer = setInterval(() => void read(), CHANNELS_POLL_MS);
    return () => clearInterval(timer);
  }, [read]);

  const test = async (channel: NoticeChannelId) => {
    setBusy(true);
    setOutcome(null);
    try {
      await client.testNotification(channel);
      setOutcome({ ok: true, message: own.queued.replace("{0}", NAMES[channel] ?? channel) });
      await read();
    } catch (failure) {
      setOutcome({ ok: false, message: label(text, "err", failure instanceof ApiFailure ? failure.code : "INTERNAL_FAULT") });
    }
    setBusy(false);
  };

  const mayTest = may(me, "administer");
  const when = (value: string | null) => (value === null ? MISSING : new Date(value).toLocaleString(language));

  return (
    <section data-testid="channels">
      <h2>{own.title}</h2>
      <Intro language={language}>{own.intro}</Intro>
      {problem !== null && <p role="alert" className="problem">{own[problem]}</p>}
      {problem !== null && view !== null && <p role="alert" className="problem">{text.notFresh}</p>}
      {view === null && problem === null && <p>{own.loading}</p>}
      {view !== null && (
        <>
          <p data-testid="channel-rules">
            {own.minSeverity}: {label(text, "sev", view.min_severity)} · {view.escalate_minutes > 0 ? own.escalate.replace("{0}", String(view.escalate_minutes)) : own.noEscalation}
          </p>
          <div className="scroll">
            <table className="channels-table">
              <thead>
                <tr><th>{own.channel}</th><th>{own.status}</th><th>{own.waiting}</th><th>{own.sent}</th><th>{own.dropped}</th><th>{own.lastSent}</th><th>{own.lastError}</th>{mayTest && <th />}</tr>
              </thead>
              <tbody>
                {view.channels.map((channel) => (
                  <tr key={channel.id} data-channel={channel.id}>
                    <td>{NAMES[channel.id] ?? channel.id}</td>
                    <td>
                      {!channel.enabled ? <Mark shape="square" sign="–" text={own.off} />
                        : channel.failing ? <Mark shape="octagon" sign="×" tone="alarm" text={own.failing} />
                          : channel.last_error !== null ? <Mark shape="triangle" sign="!" tone="attention" text={own.retrying} />
                            : <Mark shape="circle" sign="✓" text={own.on} />}
                    </td>
                    {/* A channel that is off has no figures: zeros would read as measured. */}
                    <td>{channel.enabled ? channel.waiting : MISSING}</td>
                    <td>{channel.enabled ? channel.sent : MISSING}</td>
                    <td>{channel.enabled ? channel.dropped : MISSING}</td>
                    <td>{when(channel.last_sent_at)}</td>
                    <td>{channel.last_error ?? MISSING}</td>
                    {mayTest && (
                      <td>
                        {channel.enabled && (
                          <button type="button" data-action="test-channel" disabled={busy} onClick={() => void test(channel.id)}>{own.test}</button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!mayTest && <p className="hint">{own.testAdmin}</p>}
        </>
      )}
      {outcome !== null && <p role={outcome.ok ? "status" : "alert"} className={outcome.ok ? undefined : "problem"} data-testid="channel-outcome">{outcome.message}</p>}
    </section>
  );
}
