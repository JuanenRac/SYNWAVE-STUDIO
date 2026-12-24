// =============================================================================
// SYNWAVE - src/views/stations/SubchannelTable.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The sub-channels of the live multiplex: one for each service, with its coding,
// its protection, its capacity units and the state of its multiplexer input.
import type { Station } from "../../api/types";
import { CHAIN_TEXT } from "../../chainText";
import { codecName, levelName, unitsOf } from "../../dabAudio";
import type { Language } from "../../i18n";
import type { StationEditorTexts } from "../../stationEditorText";
import { MISSING } from "../snapshotParts";

export function SubchannelTable({ language, parts, stations }: { language: Language; parts: StationEditorTexts; stations: Station[] }) {
  const chain = CHAIN_TEXT[language] as unknown as Record<string, string>;
  return (
    <div className="scroll">
      <table data-testid="station-subchannels">
        <thead>
          <tr><th>{parts.subchannel}</th><th>{parts.service}</th><th>SId</th><th>{parts.coding}</th><th>{parts.channelMode}</th><th>kbit/s</th><th>{parts.protection}</th><th>CU</th><th>{parts.input}</th></tr>
        </thead>
        <tbody>
          {stations.map((station) => (
            <tr key={station.id} data-subchannel={station.id}>
              <td>{station.id}</td>
              <td>{station.name}</td>
              <td>{station.sid}</td>
              <td>{codecName(station.codec)}{station.sbr === true ? " · HE-AAC" : ""}</td>
              <td>{station.channel_mode === undefined ? MISSING : parts[`cm_${station.channel_mode}`]}</td>
              <td>{station.bitrate_kbps}</td>
              <td>{levelName(station.protection ?? 3, station.codec ?? "dab+")}</td>
              <td>{station.enabled ? unitsOf(station.bitrate_kbps, station.protection ?? 3, station.codec) : 0}</td>
              <td>{!station.enabled ? parts.off : station.mux_input ? (chain[station.mux_input] ?? station.mux_input) : MISSING}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
