// =============================================================================
// SYNWAVE - src/views/visual/Glyph.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The small line drawings of the tiles and diagrams. Decoration only: the words
// are always written beside them.
const PATHS = {
  info: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M12 11v6 M12 7h.01",
  source: "M9 18V5l11-2v12 M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M20 15a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  processing: "M4 6h10 M18 6h2 M16 4v4 M4 12h2 M10 12h10 M8 10v4 M4 18h12 M20 18h0 M18 16v4",
  rds: "M4 5h16v14H4Z M8 10h8 M8 14h5",
  encoder: "M8 6 3 12l5 6 M16 6l5 6-5 6 M14 4l-4 16",
  multiplex: "M3 5h5l8 14h5 M3 12h18 M3 19h5l8-14h5",
  modulator: "M2 12c2 0 2-7 4-7s2 14 4 14 2-14 4-14 2 14 4 14 2-7 4-7",
  transmitter: "M12 9v12 M8 21h8 M12 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2 M7 3a7 7 0 0 0 0 10 M17 3a7 7 0 0 1 0 10",
  reference: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M12 7v5l3 2",
  browser: "M3 4h18v16H3Z M3 9h18 M6 6.5h.01 M9 6.5h.01",
  server: "M5 4h14v6H5Z M5 14h14v6H5Z M8 7h.01 M8 17h.01",
  stations: "M4 9h16v11H4Z M8 9l9-6 M15 14a2 2 0 1 0 0 .01 M7 13h3 M7 16h3",
  reception: "M12 4v12 M7 11l5 5 5-5 M4 20h16",
  phones: "M7 3h10v18H7Z M11 18h2",
  power: "M13 2 4 14h7l-1 8 9-12h-7Z",
  temperature: "M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0 M12 9v8",
  fan: "M12 12a2 2 0 1 0 .01 0 M12 10c0-4 4-7 6-4s-2 6-4 6 M14 13c4 1 6 5 2 6s-5-3-4-5 M10 13c-3 3-8 3-7-1s5-3 7-1",
  gauge: "M4 18a8 8 0 1 1 16 0 M12 18l4-6",
  memory: "M5 7h14v10H5Z M9 3v4 M15 3v4 M9 17v4 M15 17v4",
  disk: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4",
  user: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M4 21c1-5 4-7 8-7s7 2 8 7",
  bell: "M6 16V11a6 6 0 0 1 12 0v5l2 2H4Z M10 21h4",
  check: "M4 12l5 5L20 6",
  shield: "M12 3 4 6v5c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V6Z",
  key: "M8 10a4 4 0 1 0 0.01 0Z M11 13l9 9 M16 18l3-3",
  lock: "M6 11h12v10H6Z M9 11V7a3 3 0 0 1 6 0v4",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M12 7v5l4 2",
  calendar: "M4 5h16v16H4Z M4 10h16 M8 3v4 M16 3v4",
  list: "M9 6h11 M9 12h11 M9 18h11 M4 6h.01 M4 12h.01 M4 18h.01",
  record: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6",
  box: "M3 8l9-5 9 5v9l-9 5-9-5Z M3 8l9 5 9-5 M12 13v9",
  download: "M12 4v11 M7 10l5 5 5-5 M4 20h16",
  flag: "M5 21V4 M5 5h12l-3 4 3 4H5",
  restart: "M20 7a9 9 0 1 0 1 8 M20 3v4h-4",
  swap: "M4 8h14 M14 4l4 4-4 4 M20 16H6 M10 12l-4 4 4 4",
  sliders: "M4 7h9 M17 7h3 M15 5v4 M4 17h3 M11 17h9 M9 15v4",
  network: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M3 12h18 M12 3c3 3 3 15 0 18 M12 3c-3 3-3 15 0 18",
  chart: "M3 3v18h18 M6 17l3-7 3 4 3-9 3 12",
  play: "M7 4l13 8-13 8Z",
  file: "M6 3h9l4 4v14H6Z M14 3v5h5",
} as const;

export type GlyphName = keyof typeof PATHS;

export function Glyph({ name, size = 20 }: { name: GlyphName; size?: number }) {
  return (
    <svg className="glyph" viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false">
      <path d={PATHS[name]} />
    </svg>
  );
}
