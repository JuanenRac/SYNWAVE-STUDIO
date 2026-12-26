// =============================================================================
// SYNWAVE - src/main.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { installButtonIcons } from "./icons/buttonIcons";
import { applyTheme, savedTheme } from "./theme";
import "./themes.css";
import "./design.css";
import "./instruments/instruments.css";
import "./visual.css";
import "./panels.css";
import "./icons/buttonIcons.css";

// Before the first drawing, so the page does not flash in the main theme when another one was chosen.
applyTheme(savedTheme());

const root = document.getElementById("root");
if (root) {
  installButtonIcons(root);
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
