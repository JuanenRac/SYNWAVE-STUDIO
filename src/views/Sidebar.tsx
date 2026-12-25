// =============================================================================
// SYNWAVE - src/views/Sidebar.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The brand and the menu of the areas, in groups. It only chooses what is shown.
import type { ReactNode } from "react";
import type { Area, Language, Texts } from "../i18n";
import { GROUP_TEXT, NAV_GROUPS } from "../navGroups";
import { AreaIcon } from "./AreaIcon";

export function Sidebar({ brand, toggle, language, text, areas, area, onChoose }: {
  brand: ReactNode;
  toggle?: { collapsed: boolean; label: string; onToggle: () => void };
  language: Language;
  text: Texts;
  /** The areas the user is offered. */
  areas: readonly Area[];
  area: Area;
  onChoose: (area: Area) => void;
}) {
  return (
    <aside className="sidebar">
      <div className="sidebar-inner">
        <div className="brand">
          {brand}
          {toggle && (
            <button type="button" className="menu-toggle" title={toggle.label} aria-label={toggle.label} aria-expanded={!toggle.collapsed} onClick={toggle.onToggle}>{toggle.collapsed ? "›" : "‹"}</button>
          )}
        </div>
        <nav>
          {NAV_GROUPS.map((group) => {
            const offered = group.areas.filter((id) => areas.includes(id));
            return offered.length === 0 ? null : (
              <div key={group.id} className="nav-group" role="group" aria-label={GROUP_TEXT[language][group.id]}>
                <span className="nav-title" aria-hidden="true">{GROUP_TEXT[language][group.id]}</span>
                {offered.map((id) => (
                  <button key={id} type="button" data-area={id} title={text[id]} aria-current={id === area ? "page" : undefined} onClick={() => onChoose(id)}>
                    <AreaIcon area={id} />
                    <span>{text[id]}</span>
                  </button>
                ))}
              </div>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
