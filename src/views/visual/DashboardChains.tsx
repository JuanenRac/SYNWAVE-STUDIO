// =============================================================================
// SYNWAVE - src/views/visual/DashboardChains.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The chains of the first FM and DAB outputs on the dashboard. A server that does
// not report them, or that does not answer, shows nothing here.
import { useCallback, useEffect, useState } from "react";
import type { Client } from "../../api/client";
import type { DabSnapshot, FmSnapshot, Transmitter } from "../../api/types";
import type { Language, Texts } from "../../i18n";
import { useProfile } from "../../profile";
import { VISUAL_TEXT } from "../../visualText";
import { useSnapshots } from "../useSnapshots";
import { DabChainDiagram, FmChainDiagram } from "./SignalChains";

export function DashboardChains({ language, text, client, transmitter }: {
  language: Language; text: Texts; client: Client; transmitter: Transmitter | undefined;
}) {
  const fm = useSnapshots<FmSnapshot>(useCallback(() => client.fm(), [client]));
  const dab = useSnapshots<DabSnapshot>(useCallback(() => client.dab(), [client]));
  const has = useProfile();
  // whether the carriers of RDS2 are on, to name them in the chain
  const [rds2, setRds2] = useState(false);
  useEffect(() => {
    let shown = true;
    client.rds?.()?.then((view) => shown && setRds2(view?.data?.settings?.rds2?.on === true), () => undefined);
    return () => {
      shown = false;
    };
  }, [client]);
  const first = has("fm") ? fm.channels?.[0] : undefined;
  const multiplex = has("dab") ? dab.channels?.[0] : undefined;
  if (!first && !multiplex) return null;
  return (
    <div className="chains" data-testid="chains">
      <h2>{VISUAL_TEXT[language].chains}</h2>
      {first && <FmChainDiagram language={language} text={text} snapshot={first} old={fm.old} transmitter={transmitter} rds2={rds2} />}
      {multiplex && <DabChainDiagram language={language} text={text} snapshot={multiplex} old={dab.old} transmitter={transmitter} />}
    </div>
  );
}
