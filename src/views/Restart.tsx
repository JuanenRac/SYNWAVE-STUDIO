// =============================================================================
// SYNWAVE - src/views/Restart.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Ordering a restart of the server, from the places that offer it: the order,
// the wait until it answers again and what is said meanwhile.
import { useEffect, useRef, useState } from "react";
import type { Client } from "../api/client";
import type { Texts } from "../i18n";
import { restartRefusal, serverIsBack } from "../restart";
import type { SystemTexts } from "../systemText";

export interface Restart {
  waiting: boolean;
  lost: boolean;
  failure: unknown;
  order: () => Promise<void>;
}

export function useRestart(client: Client, onBack?: () => void): Restart {
  const [waiting, setWaiting] = useState(false);
  const [lost, setLost] = useState(false);
  const [failure, setFailure] = useState<unknown>(null);
  const gone = useRef(false);
  const back = useRef(onBack);
  back.current = onBack;
  useEffect(() => {
    gone.current = false;
    return () => { gone.current = true; };
  }, []);
  const order = async () => {
    setFailure(null);
    setLost(false);
    try {
      await client.restartServer();
    } catch (thrown) {
      setFailure(thrown);
      return;
    }
    setWaiting(true);
    const answered = await serverIsBack(client, () => gone.current);
    if (gone.current) return;
    setWaiting(false);
    if (answered) back.current?.();
    else setLost(true);
  };
  return { waiting, lost, failure, order };
}

export function RestartState({ own, text, restart }: { own: SystemTexts; text: Texts; restart: Restart }) {
  return (
    <>
      {restart.failure !== null && <p role="alert" className="problem">{restartRefusal(own, text, restart.failure)}</p>}
      {restart.waiting && <p role="status">{own.restarting}</p>}
      {restart.lost && <p role="alert" className="problem">{own.restartLost}</p>}
    </>
  );
}
