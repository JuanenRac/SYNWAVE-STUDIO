// =============================================================================
// SYNWAVE - src/views/AreaIcon.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The line drawing of each area of the menu. Decoration only: the name of the
// area is always written beside it.
import type { Area } from "../i18n";

const PATHS: Record<Area, string> = {
  outputs: "M3 4h5v5H3Z M10 4h5v5h-5Z M17 4h4v5h-4Z M3 15h5v5H3Z M10 15h5v5h-5Z M17 15h4v5h-4Z",
  dashboard: "M3 3h7v9H3Z M14 3h7v5h-7Z M14 12h7v9h-7Z M3 16h7v5H3Z",
  alarms: "M6 16V11a6 6 0 0 1 12 0v5l2 2H4Z M10 21h4",
  continuity: "M20 7a9 9 0 1 0 1 8 M20 3v4h-4 M12 8v5l3 2",
  recorder: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6",
  broadcast: "M12 12v9 M9 21h6 M8.5 8.5a5 5 0 0 0 0 7 M15.5 8.5a5 5 0 0 1 0 7 M5.5 5.5a9 9 0 0 0 0 13 M18.5 5.5a9 9 0 0 1 0 13 M12 12h.01",
  fm: "M2 12c2 0 2-7 4-7s2 14 4 14 2-14 4-14 2 14 4 14 2-7 4-7",
  dab: "M3 20V10 M7.5 20V4 M12 20v-7 M16.5 20V8 M21 20v-5",
  processor: "M5 3v10 M5 17v4 M12 3v4 M12 11v10 M19 3v12 M19 19v2 M3 15h4 M10 9h4 M17 17h4",
  grid: "M3 4h18v16H3Z M3 9h18 M9 9v11 M15 9v11 M5 12h2v4H5Z M11 14h2v4h-2Z",
  programme: "M4 5h16v16H4Z M4 10h16 M8 3v4 M16 3v4",
  rds: "M4 5h16v14H4Z M8 10h8 M8 14h5",
  rf: "M12 9v12 M8 21h8 M12 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2 M7 3a7 7 0 0 0 0 10 M17 3a7 7 0 0 1 0 10",
  analyzer: "M3 3v18h18 M6 17l3-7 3 4 3-9 3 12",
  pa: "M4 4l16 8-16 8Z",
  power: "M13 2 4 14h7l-1 8 9-12h-7Z",
  sync: "M20 7a9 9 0 0 0-16 3 M4 4v6h6 M4 17a9 9 0 0 0 16-3 M20 20v-6h-6",
  network: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M3 12h18 M12 3c3 3 3 15 0 18 M12 3c-3 3-3 15 0 18",
  nodes: "M5 4h14v6H5Z M5 14h14v6H5Z M8 7h.01 M8 17h.01",
  profiles: "M6 3h9l4 4v14H6Z M14 3v5h5 M9 13h7 M9 17h7",
  validation: "M12 3 4 6v5c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V6Z M8.5 12l2.5 2.5 4.5-5",
  settings: "M4 7h9 M17 7h3 M15 5v4 M4 17h3 M11 17h9 M9 15v4",
  maintenance: "M14 6a4 4 0 0 0 5 5L9 21a2.8 2.8 0 0 1-4-4L15 7Z M14 6l3-3 4 4-3 3",
  security: "M6 11h12v10H6Z M9 11V7a3 3 0 0 1 6 0v4",
  about: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M12 11v6 M12 7h.01",
  help: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.7 M12 17h.01",
};

export function AreaIcon({ area }: { area: Area }) {
  return (
    <svg className="area-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
      <path d={PATHS[area]} />
    </svg>
  );
}
