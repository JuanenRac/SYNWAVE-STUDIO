// =============================================================================
// SYNWAVE - src/views/Roles.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// What each role may do, as a grid of actions and roles. An administrator changes
// it where the server has that switched on; the server holds every rule and
// writes each change to the audit.
import { useCallback, useEffect, useState } from "react";
import { ApiFailure, type Client } from "../api/client";
import type { Role, RolesView } from "../api/equipment";
import type { Action } from "../api/types";
import { EQUIPMENT_TEXT, type EquipmentTexts } from "../equipmentText";
import { label, type Language, type Texts } from "../i18n";
import { Mark } from "./Marks";
import { Glyph, type GlyphName } from "./visual/Glyph";

const ACTION_GLYPH: Record<Action, GlyphName> = {
  read: "info", acknowledge: "bell", configure: "sliders", inhibit: "power", clear_fault: "check", audit: "list", simulate: "modulator",
  programme: "calendar", administer: "key", arm: "shield", transmit: "transmitter", level_ceiling: "gauge", factory: "box",
};

const actionName = (own: EquipmentTexts, action: Action) => (own as Record<string, string>)[`act_${action}`] ?? action;
const same = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((item) => b.includes(item));

export function Roles({ language, text, client }: { language: Language; text: Texts; client: Client }) {
  const own = EQUIPMENT_TEXT[language];
  const [view, setView] = useState<RolesView | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  /** Actions with a new list; null takes one back to the security file. */
  const [draft, setDraft] = useState<Partial<Record<Action, Role[] | null>>>({});
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [chosen, setChosen] = useState<Role | null>(null);

  /** A server that only reads the roles sends the two lists alone: then nothing can be changed. */
  const [readOnlyServer, setReadOnlyServer] = useState(false);
  const take = (data: RolesView) => {
    if (!Array.isArray(data?.actions) || !Array.isArray(data.roles)) throw new ApiFailure("INTERNAL_FAULT");
    setReadOnlyServer(typeof data.editable !== "boolean");
    setView({
      ...data,
      editable: data.editable === true,
      air_editable: data.air_editable === true,
      locked: data.locked ?? [],
      changed: data.changed ?? [],
      security_file: data.security_file ?? {},
    });
  };
  const load = useCallback(async () => {
    try {
      take((await client.roles()).data);
    } catch (failure) {
      setProblem(failure instanceof ApiFailure && failure.code === "NOT_FOUND" ? own.tooOld : own.failed);
    }
  }, [client, own]);
  useEffect(() => {
    void load();
  }, [load]);

  if (view === null) return <p data-testid="roles-none">{problem ?? own.loading}</p>;

  const now = (action: Action): Role[] => view.roles.filter((row) => row.permissions.includes(action)).map((row) => row.role);
  const listed = (action: Action): Role[] => {
    const typed = draft[action];
    return typed === undefined ? now(action) : typed ?? view.security_file[action] ?? [];
  };
  const locked = (action: Action) => !view.editable || view.locked.includes(action);
  /** Why one box cannot be changed, as the server would refuse it. */
  const fixed = (action: Action, role: Role) => locked(action)
    || (action === "inhibit" && (view.security_file.inhibit ?? []).includes(role))
    || (action === "read" && role === "administrator" && (view.security_file.read ?? []).includes("administrator"));

  const toggle = (action: Action, role: Role, on: boolean) => {
    setDone(false);
    setProblem(null);
    setAsking(false);
    setDraft((old) => {
      const list = view.roles.map((row) => row.role).filter((item) => (item === role ? on : listed(action).includes(item)));
      const next = { ...old };
      if (same(list, now(action))) delete next[action];
      else next[action] = list;
      return next;
    });
  };

  const save = async () => {
    setBusy(true);
    setAsking(false);
    setProblem(null);
    try {
      take((await client.changeRoles(draft as Record<string, string[] | null>)).data);
      setDraft({});
      setDone(true);
    } catch (failure) {
      const known = failure instanceof ApiFailure ? failure : new ApiFailure("INTERNAL_FAULT");
      const reason = typeof known.details.reason === "string" ? (own as Record<string, string>)[`why_${known.details.reason}`] ?? known.details.reason : "";
      const field = typeof known.details.field === "string" ? actionName(own, known.details.field as Action) : "";
      setProblem([label(text, "err", known.code), field, reason].filter(Boolean).join(" · "));
    }
    setBusy(false);
  };

  const pending = Object.keys(draft) as Action[];
  const person = view.roles.find((row) => row.role === chosen);

  return (
    <div className="roles" data-testid="roles">
      <p className="hint">{own.rolesIntro}</p>
      {!view.editable && <p role="status" data-testid="roles-off">{readOnlyServer ? own.tooOld : own.rolesOff}</p>}
      {view.editable && !view.air_editable && <p className="hint">{own.airNote}</p>}
      <ul className="role-chips">
        {view.roles.map((row) => (
          <li key={row.role}>
            <button type="button" data-role={row.role} aria-pressed={chosen === row.role} onClick={() => setChosen(chosen === row.role ? null : row.role)}>
              <Glyph name="user" size={18} />
              <span>{label(text, "role", row.role)}</span>
              <span className="count">{row.users.length}</span>
            </button>
          </li>
        ))}
      </ul>
      {person !== undefined && (
        <p data-testid="role-people">
          <strong>{own.who}: </strong>
          {person.users.length === 0 ? own.nobody : person.users.map((user) => <code key={`${user.kind}-${user.actor}`}>{user.actor} </code>)}
        </p>
      )}
      <div className="scroll">
        <table className="role-grid">
          <thead>
            <tr><th>{own.action}</th>{view.roles.map((row) => <th key={row.role}>{label(text, "role", row.role)}</th>)}</tr>
          </thead>
          <tbody>
            {view.actions.map((action) => (
              <tr key={action} data-action-row={action} data-changed={action in draft || undefined}>
                <th scope="row">
                  <span className="role-action"><Glyph name={ACTION_GLYPH[action] ?? "info"} size={18} />{actionName(own, action)}</span>
                  {view.editable && view.locked.includes(action) && <Mark shape="square" sign="–" text={own.lockedNote} />}
                  {view.changed.includes(action) && <Mark shape="triangle" sign="!" tone="attention" text={own.changedNote} />}
                  {view.editable && view.changed.includes(action) && !view.locked.includes(action) && draft[action] !== null && (
                    <button type="button" data-action="back-to-file" onClick={() => { setDone(false); setDraft((old) => ({ ...old, [action]: null })); }}>{own.backToFile}</button>
                  )}
                </th>
                {view.roles.map((row) => (
                  <td key={row.role}>
                    <input type="checkbox" name={`${action}-${row.role}`} aria-label={`${actionName(own, action)}: ${label(text, "role", row.role)}`}
                      checked={listed(action).includes(row.role)} disabled={busy || fixed(action, row.role)}
                      onChange={(event) => toggle(action, row.role, event.target.checked)} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {problem !== null && <p role="alert" className="problem">{problem}</p>}
      {done && <p role="status">{own.rolesDone}</p>}
      {pending.length > 0 && (
        <div className="apply-bar">
          <p data-testid="pending-roles">{own.pendingRoles}: {pending.map((action) => actionName(own, action)).join(", ")}</p>
          {asking ? (
            <div className="confirm" role="alertdialog" aria-label={own.rolesAsk}>
              <p>{own.rolesAsk}</p>
              <button type="button" data-action="roles-confirm" disabled={busy} onClick={() => void save()}>{own.confirm}</button>
              <button data-icon="x" type="button" onClick={() => setAsking(false)}>{own.cancel}</button>
            </div>
          ) : (
            <>
              <button type="button" data-action="roles-save" disabled={busy} onClick={() => setAsking(true)}>{own.saveRoles}</button>
              <button type="button" data-action="roles-discard" disabled={busy} onClick={() => { setDraft({}); setProblem(null); }}>{own.discard}</button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
