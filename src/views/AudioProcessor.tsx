// =============================================================================
// SYNWAVE - src/views/AudioProcessor.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The audio processor as a rack unit: which processor is being controlled, its
// switch and bypass, input and output meters, loudness, the gain of each stage,
// the spectrum, the multiplex in FM and one card for each stage of the catalog.
// The server holds the permissions; a stage is lit only while the server says it
// is processing. Nothing here reaches the transmitter.
import { useEffect, useState, type FormEvent } from "react";
import { ApiFailure, type Client } from "../api/client";
import { watchProcessor, type Band, type ProcessorFrame, type ProcessorParam, type ProcessorStage, type ProcessorUnit, type ProcessorView, type Value } from "../api/processor";
import type { Identity } from "../api/types";
import { AUDIO_TEXT } from "../audioText";
import { label, type Language, type Texts } from "../i18n";
import { Gauge } from "../instruments/Gauge";
import { LevelMeter } from "../instruments/LevelMeter";
import { may } from "../model";
import { PROCESSOR_TEXT, type ProcessorTexts } from "../processorText";
import { useProfile } from "../profile";
import { AudioPoints } from "./AudioPoints";
import { Icon } from "./Icon";
import { DEVIATION_SCALE, POWER_SCALE } from "./LevelsConsole";
import { Simulated } from "./Simulated";
import { ViewSwitch, type Sides } from "./ViewSwitch";
import "../processor.css";

const METER_MS = 100;

const bandHz = (hz: number) => (hz >= 1000 ? `${hz / 1000}k` : String(hz));

/** A bar of gain: reductions grow to the left of the middle, gains to the right. */
function GainBar({ name, value, range = 24 }: { name: string; value: number | null; range?: number }) {
  const width = value === null ? 0 : Math.min(50, (Math.abs(value) / range) * 50);
  return (
    <div className="proc-gain" data-idle={value === null || undefined}>
      <span>{name}</span>
      <div className="proc-gain-track" role="meter" aria-label={name} aria-valuenow={value ?? 0} aria-valuemin={-range} aria-valuemax={range}>
        <i style={value !== null && value < 0 ? { right: "50%", width: `${width}%` } : { left: "50%", width: `${width}%` }} data-sign={value !== null && value < 0 ? "down" : "up"} />
      </div>
      <output>{value === null ? "—" : `${value > 0 ? "+" : ""}${value.toFixed(1)} dB`}</output>
    </div>
  );
}

/** Octave bands: the input as an outline, the output filled. */
function Spectrum({ frame, own }: { frame: ProcessorFrame | null; own: ProcessorTexts }) {
  const bands = frame?.spectrum.bands_hz ?? [];
  const height = (db: number) => Math.min(100, Math.max(1, ((db + 60) / 66) * 100));
  return (
    <figure className="proc-spectrum">
      <svg viewBox="0 0 200 100" preserveAspectRatio="none" role="img" aria-label={own.spectrum}>
        <title>{own.spectrum}</title>
        {bands.map((hz, index) => {
          const wide = 200 / bands.length;
          const out = height(frame!.spectrum.output_db[index] ?? -60);
          const input = height(frame!.spectrum.input_db[index] ?? -60);
          return (
            <g key={hz}>
              <rect className="proc-out" x={index * wide + 2} width={wide - 4} y={100 - out} height={out} />
              <rect className="proc-in" x={index * wide + 1} width={wide - 2} y={100 - input} height={input} />
            </g>
          );
        })}
      </svg>
      <figcaption>{bands.map((hz) => <span key={hz}>{bandHz(hz)}</span>)}</figcaption>
    </figure>
  );
}

/** A number is sent when the person lets go of it, not while it moves. */
function NumberSetting({ param, value, name, disabled, onSet }: { param: ProcessorParam; value: number; name: string; disabled: boolean; onSet: (value: number) => void }) {
  const [typed, setTyped] = useState<string | null>(null);
  const commit = () => {
    const next = Number(typed);
    if (typed !== null && typed !== "" && Number.isFinite(next) && next >= param.min! && next <= param.max! && next !== value) onSet(next);
    setTyped(null);
  };
  return (
    <input type="number" aria-label={name} title={`${param.min} … ${param.max} ${param.unit}`} min={param.min} max={param.max} step={param.step}
      disabled={disabled} value={typed ?? value} onChange={(event) => setTyped(event.target.value)} onBlur={commit}
      onKeyDown={(event) => { if (event.key === "Enter") commit(); }} />
  );
}

function StageCard({ stage, unit, active, language, own, disabled, onValues }: {
  stage: ProcessorStage; unit: ProcessorUnit; active: boolean; language: Language; own: ProcessorTexts; disabled: boolean;
  onValues: (values: Record<string, Value>) => void;
}) {
  const name = stage.names[language] ?? stage.id;
  return (
    <section className="proc-stage" data-stage={stage.id} data-active={active || undefined}>
      <header>
        <span className="proc-lamp" aria-hidden="true" />
        <h3>{name}</h3>
        <small>{active ? own.active : own.inactive}</small>
        {stage.switch !== null && (
          <button type="button" role="switch" aria-checked={unit.values[stage.switch] === true} aria-label={name} disabled={disabled}
            onClick={() => onValues({ [stage.switch!]: unit.values[stage.switch!] !== true })}>
            {unit.values[stage.switch] === true ? own.on : own.off}
          </button>
        )}
      </header>
      {stage.params.map((param) => {
        const paramName = param.names[language] ?? param.key;
        const value = unit.values[param.key];
        return (
          <div className="proc-setting" key={param.key}>
            <span>{paramName}{param.unit && param.type === "number" ? ` (${param.unit})` : ""}</span>
            {param.type === "choice" ? (
              <select aria-label={paramName} disabled={disabled} value={String(value)} onChange={(event) => onValues({ [param.key]: event.target.value })}>
                {param.choices!.map((one) => <option key={one} value={one}>{one === "off" ? own.off : `${one} ${param.unit}`}</option>)}
              </select>
            ) : param.count > 1 ? (
              <div className="proc-many">
                {(value as number[]).map((one, index) => (
                  <NumberSetting key={index} param={param} value={one} name={`${paramName} ${index + 1}`} disabled={disabled}
                    onSet={(next) => onValues({ [param.key]: (value as number[]).map((old, at) => (at === index ? next : old)) })} />
                ))}
              </div>
            ) : (
              <NumberSetting param={param} value={value as number} name={paramName} disabled={disabled} onSet={(next) => onValues({ [param.key]: next })} />
            )}
          </div>
        );
      })}
      {stage.params.length === 0 && <p className="hint">{own.noSettings}</p>}
    </section>
  );
}

export function AudioProcessor({ language, text, client, me, watch = watchProcessor }: {
  language: Language; text: Texts; client: Client; me: Identity | null; watch?: typeof watchProcessor;
}) {
  const own = PROCESSOR_TEXT[language];
  const has = useProfile();
  const [view, setView] = useState<ProcessorView | null>(null);
  const [missing, setMissing] = useState(false);
  const [chosenBand, setBand] = useState<Band>("fm");
  const [channel, setChannel] = useState(1);
  const [frame, setFrame] = useState<ProcessorFrame | null>(null);
  const [failure, setFailure] = useState("");
  const [presetName, setPresetName] = useState("");
  const [chosenPreset, setChosenPreset] = useState("");
  const [version, setVersion] = useState(0);
  const [sides, setSides] = useState<Sides>("both");
  const bands = (["fm", "dab"] as const).filter((one) => has(one));
  const band: Band = bands.includes(chosenBand) ? chosenBand : bands[0] ?? "fm";
  const id = `${band}:${channel}`;

  useEffect(() => {
    let shown = true;
    const read = async () => {
      try {
        const { data } = await client.processor();
        if (shown) { setView(data); setMissing(false); }
      } catch (thrown) {
        if (shown && thrown instanceof ApiFailure && (thrown.code === "NOT_FOUND" || thrown.code === "NETWORK")) setMissing(thrown.code === "NOT_FOUND");
      }
    };
    void read();
    const timer = setInterval(() => void read(), 3000);
    return () => { shown = false; clearInterval(timer); };
  }, [client, version]);

  useEffect(() => {
    setFrame(null);
    return watch(client.session.token, id, setFrame);
  }, [client, id, watch]);

  const unit = view?.units.find((one) => one.id === id);
  const editable = may(me, "programme");
  const send = async (act: () => Promise<unknown>) => {
    setFailure("");
    try {
      await act();
    } catch (thrown) {
      const code = thrown instanceof ApiFailure ? thrown.code : "INTERNAL_FAULT";
      setFailure(`${own.failed}: ${label(text, "err", code)}`);
    }
    setVersion((old) => old + 1);
  };

  if (missing) return <><h1>{own.title}</h1><p>{own.unavailable}</p></>;
  if (!view || !unit) return <><h1>{own.title}</h1><p>…</p></>;
  const catalog = view.catalog.bands[band];
  const presets = view.presets.filter((one) => one.band === band);
  const fresh = frame !== null;
  const meter = (side: "input" | "output", title: string) => (
    <div className="proc-io">
      <h3>{title}</h3>
      <LevelMeter stamp={frame?.seq ?? 0} intervalMs={METER_MS} simulated
        channels={[0, 1].map((index) => ({ name: `${title} ${index === 0 ? "L" : "R"}`, short: index === 0 ? "L" : "R",
          peak: frame?.[side].peak_dbfs[index] ?? null, rms: frame?.[side].rms_dbfs[index] ?? null, clip: (frame?.[side].peak_dbfs[index] ?? -99) >= 0 }))} />
    </div>
  );

  return (
    <div className="proc">
      <Simulated />
      <h1>{own.title}</h1>
      <p>{own.intro}</p>
      <div className="proc-bands">
        <span className="proc-tabs" role="tablist">
          {bands.map((one) => (
            <button key={one} type="button" role="tab" aria-selected={one === band} onClick={() => { setBand(one); setChosenPreset(""); }}>{one.toUpperCase()}</button>
          ))}
        </span>
        <span className="proc-channels">
          <span>{own.channel}</span>
          {view.units.filter((one) => one.band === band).map((one) => (
            <button key={one.id} type="button" aria-pressed={one.channel === channel} data-on={one.on || undefined} onClick={() => setChannel(one.channel)}>{one.channel}</button>
          ))}
        </span>
      </div>

      <section className="proc-unit" data-on={unit.on || undefined} data-bypass={unit.bypass || undefined}>
        <p className="proc-which" data-testid="processor-which">{own.controlling}: <strong>{catalog.names[language]}</strong> · {band.toUpperCase()} {channel}</p>
        <p className="hint">{own.notSent}{band === "fm" ? ` ${own.other}` : ""}</p>
        <div className="proc-front">
          <button type="button" role="switch" className="proc-power icon-button" aria-checked={unit.on} disabled={!editable}
            aria-label={unit.on ? own.on : own.off} title={unit.on ? own.on : own.off}
            onClick={() => void send(() => client.processorChange(id, { on: !unit.on }))}><Icon name="power" /></button>
          <button type="button" className="proc-bypass icon-button" aria-pressed={unit.bypass} disabled={!editable}
            aria-label={unit.bypass ? own.bypassed : own.bypass} title={unit.bypass ? own.bypassed : own.bypass}
            onClick={() => void send(() => client.processorChange(id, { bypass: !unit.bypass }))}><Icon name="bypass" /></button>
          <label>{own.preset}
            <select value={chosenPreset} disabled={!editable} onChange={(event) => {
              const preset = event.target.value;
              setChosenPreset(preset);
              if (preset) void send(() => client.processorChange(id, { preset }));
            }}>
              <option value="">{own.choose}</option>
              {presets.map((one) => <option key={one.id} value={one.id}>{one.names?.[language] ?? one.name}</option>)}
            </select>
          </label>
          {chosenPreset.startsWith("user:") && editable && (
            <button type="button" className="icon-button" aria-label={own.remove} title={own.remove}
              onClick={() => void send(async () => { await client.deleteProcessorPreset(chosenPreset); setChosenPreset(""); })}><Icon name="remove" /></button>
          )}
        </div>
        {editable && (
          <form className="proc-save" onSubmit={(event: FormEvent) => {
            event.preventDefault();
            if (presetName.trim()) void send(async () => { await client.saveProcessorPreset(band, presetName.trim(), unit.values); setPresetName(""); });
          }}>
            <input value={presetName} maxLength={view.catalog.preset_name_max} aria-label={own.name} placeholder={own.name} onChange={(event) => setPresetName(event.target.value)} />
            <button type="submit" className="icon-button" aria-label={own.save} title={own.save}><Icon name="save" /></button>
          </form>
        )}
        {!editable && <p className="hint">{own.readOnly}</p>}
        {!unit.on && <p className="proc-note">{own.passing}</p>}
        {failure && <p role="alert">{failure}</p>}
      </section>

      {!fresh && <p className="hint">{own.noMeters}</p>}
      <div className="proc-io-switch"><ViewSwitch value={sides} own={AUDIO_TEXT[language]} onChange={setSides} /></div>
      <div className="proc-meters">
        {sides !== "output" && meter("input", own.input)}
        {sides !== "input" && meter("output", own.output)}
      </div>
      <AudioPoints language={language} client={client} me={me} />
      <div className="proc-row">
        <section className="proc-box">
          <h2>{own.loudness}</h2>
          <dl className="proc-lufs">
            {([["momentary_lufs", own.momentary], ["short_lufs", own.short], ["integrated_lufs", own.integrated]] as const).map(([key, name]) => (
              <div key={key}><dt>{name}</dt><dd>{frame ? frame.loudness[key].toFixed(1) : "—"}<small> LUFS</small></dd></div>
            ))}
          </dl>
        </section>
        <section className="proc-box">
          <h2>{own.reduction}</h2>
          {band === "fm" ? (
            <>
              <GainBar name={own.agc} value={frame?.reduction.agc_gain_db ?? null} />
              {[0, 1, 2, 3, 4].map((index) => {
                const reduced = frame?.reduction.band_reduction_db?.[index];
                return <GainBar key={index} name={`${own.band} ${index + 1}`} value={reduced === undefined ? null : -reduced} />;
              })}
              <GainBar name={own.limiter} value={frame?.reduction.limiter_reduction_db == null ? null : -frame.reduction.limiter_reduction_db} />
            </>
          ) : (
            <>
              <GainBar name={own.leveller} value={frame?.reduction.leveller_gain_db ?? null} range={30} />
              <GainBar name={own.limiter} value={frame?.reduction.limiter_reduction_db == null ? null : -frame.reduction.limiter_reduction_db} />
            </>
          )}
        </section>
      </div>
      <div className="proc-row">
        <section className="proc-box"><h2>{own.spectrum}</h2><Spectrum frame={frame} own={own} /></section>
        {band === "fm" && (
          <section className="proc-box">
            <h2>MPX</h2>
            <Gauge label={own.deviation} unit="kHz" stamp={frame?.seq ?? 0} simulated scale={DEVIATION_SCALE} value={frame?.mpx ? frame.mpx.deviation_peak_hz / 1000 : null} />
            <Gauge label={own.power} unit="dBr" stamp={frame?.seq ?? 0} simulated scale={POWER_SCALE} value={frame?.mpx?.power_dbr ?? null} />
          </section>
        )}
      </div>

      <h2>{own.stages}</h2>
      <div className="proc-stages">
        {catalog.stages.map((stage) => (
          <StageCard key={`${id}-${stage.id}`} stage={stage} unit={unit} active={frame?.active.includes(stage.id) === true} language={language} own={own}
            disabled={!editable} onValues={(values) => void send(() => client.processorChange(id, { values }))} />
        ))}
      </div>
      {unit.config_lines.length > 0 && (
        <details className="proc-config">
          <summary>{own.config}</summary>
          <pre>{unit.config_lines.join("\n")}</pre>
        </details>
      )}
    </div>
  );
}
