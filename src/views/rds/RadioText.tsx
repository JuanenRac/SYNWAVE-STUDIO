// =============================================================================
// SYNWAVE - src/views/rds/RadioText.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Radio texts in turns: by time or by times sent, how often, when and in which order.
import { fill, type When } from "../../rds/model";
import { Area, changed, Check, Field, lines, moved, Panel, Select } from "./Fields";
import type { EditorProps } from "./form";

export function RadioText({ form, edit, t, when }: EditorProps & { when: When }) {
  const list = form.rt_messages ?? [];
  const patch = (index: number, change: Partial<(typeof list)[number]> | null) => edit({ rt_messages: changed(list, index, change) });
  return (
    <Panel title={t.messages} name="rt-messages">
      <p className="rds-unsent">{t.notSent}</p>
      <Check name="rt_clear" text={t.clearScreen} checked={form.rt_clear !== false} onChange={(rt_clear) => edit({ rt_clear })} />
      {list.map((message, index) => (
        <div className="rds-row" key={index} data-message={index}>
          <Check name={`message-${index}-on`} text={t.on} checked={message.enabled} onChange={(enabled) => patch(index, { enabled })} />
          <Field name={`message-${index}-text`} label={t.text} value={message.text} max={64}
            warning={(fill(message.text, when) ?? "").length > 64 ? t.cut : undefined} onChange={(text) => patch(index, { text })} />
          <Area name={`message-${index}-also`} label={t.also} value={message.also.join("\n")} onChange={(value) => patch(index, { also: lines(value) })} />
          <Select name={`message-${index}-by`} label={t.by} value={message.by} options={[["time", t.byTime], ["count", t.byCount]]} onChange={(by) => patch(index, { by: by as "time" | "count" })} />
          {message.by === "time"
            ? <Field name={`message-${index}-seconds`} label={t.seconds} type="number" min={5} max={600} value={message.seconds} onChange={(value) => patch(index, { seconds: Number(value) })} />
            : <Field name={`message-${index}-count`} label={t.count} type="number" min={1} max={32} value={message.count} onChange={(value) => patch(index, { count: Number(value) })} />}
          <Field name={`message-${index}-every`} label={t.every} type="number" min={1} max={10} value={message.every} onChange={(value) => patch(index, { every: Number(value) })} />
          <Field name={`message-${index}-from`} label={t.validFrom} type="date" value={message.from} onChange={(from) => patch(index, { from })} />
          <Field name={`message-${index}-until`} label={t.validUntil} type="date" value={message.until} onChange={(until) => patch(index, { until })} />
          <button type="button" title={t.up} disabled={index === 0} onClick={() => edit({ rt_messages: moved(list, index, -1) })}>↑</button>
          <button type="button" title={t.down} disabled={index === list.length - 1} onClick={() => edit({ rt_messages: moved(list, index, 1) })}>↓</button>
          <button data-icon="trash" type="button" onClick={() => patch(index, null)}>{t.delete}</button>
        </div>
      ))}
      <button type="button" data-action="add-message" disabled={list.length >= 16}
        onClick={() => edit({ rt_messages: [...list, { text: "", also: [], by: "time", seconds: 30, count: 3, every: 1, enabled: true, from: "", until: "" }] })}>{t.addMessage}</button>
    </Panel>
  );
}
