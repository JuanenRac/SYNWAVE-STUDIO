// =============================================================================
// SYNWAVE - src/views/Icon.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The symbols of the icon buttons. A button that uses one carries its name in aria-label and title.

const PATHS = {
  power: "M12 3v9M6.3 7a8 8 0 1 0 11.4 0",
  bypass: "M3 7h4l10 10h4M3 17h4L17 7h4M18 4l3 3-3 3M18 14l3 3-3 3",
  save: "M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6",
  remove: "M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13",
  listen: "M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11",
  stop: "M7 7h10v10H7z",
  input: "M12 3v11M7 10l5 5 5-5M5 20h14",
  output: "M12 15V4M7 8l5-5 5 5M5 20h14",
  both: "M8 4v16M4 16l4 4 4-4M16 20V4M12 8l4-4 4 4",
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name }: { name: IconName }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
