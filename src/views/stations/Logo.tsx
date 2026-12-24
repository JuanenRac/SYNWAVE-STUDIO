// =============================================================================
// SYNWAVE - src/views/stations/Logo.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The picture of a station.
import { useEffect, useState } from "react";
import type { Client } from "../../api/client";
import type { Station } from "../../api/types";
import type { StationTexts } from "../../stationsText";

/** The picture as a data address: the pages of Studio take no other kind. */
export function Logo({ client, station, own }: { client: Client; station: Station; own: StationTexts }) {
  const [source, setSource] = useState<string | null>(null);
  useEffect(() => {
    setSource(null);
    // The station service says "none" for a station without a picture.
    if (!station.logo || station.logo === "none") return;
    let gone = false;
    client.stationLogo(station.id).then((picture) => {
      const reader = new FileReader();
      reader.onload = () => { if (!gone) setSource(String(reader.result)); };
      reader.readAsDataURL(picture);
    }).catch(() => undefined);
    return () => { gone = true; };
  }, [client, station.id, station.logo]);
  if (source === null) return <span className="hint">{own.noLogo}</span>;
  return <img src={source} alt={`${own.logo}: ${station.name}`} width={80} height={60} style={{ objectFit: "contain" }} />;
}

