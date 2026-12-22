// =============================================================================
// SYNWAVE - src/views/ThemePicker.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
import { label, type Texts } from "../i18n";
import { AUTO_THEME, GROUPS, THEMES, type ThemeGroup } from "../theme";

const GROUP_LABELS: Record<ThemeGroup, "themeDark" | "themeLight" | "themeContrast"> = {
  dark: "themeDark",
  light: "themeLight",
  contrast: "themeContrast",
};

export function ThemePicker({ text, theme, onChange }: { text: Texts; theme: string; onChange: (theme: string) => void }) {
  return (
    <label>
      {text.theme}
      <select name="theme" value={theme} onChange={(event) => onChange(event.target.value)}>
        <option value={AUTO_THEME}>{text.themeAuto}</option>
        {GROUPS.map((group) => (
          <optgroup key={group} label={text[GROUP_LABELS[group]]}>
            {THEMES.filter((item) => item.group === group).map((item) => <option key={item.id} value={item.id}>{label(text, "theme", item.id)}</option>)}
          </optgroup>
        ))}
      </select>
    </label>
  );
}
