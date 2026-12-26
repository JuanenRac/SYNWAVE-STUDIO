// =============================================================================
// SYNWAVE - src/App.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ApiFailure, Client, passwordToken, type FailureCode, type Session } from "./api/client";
import type { SocketFactory } from "./api/live";
import { AREAS, label, LANGUAGE_NAMES, savedLanguage, saveLanguage, TEXT, type Area, type Language, type Texts } from "./i18n";
import { auditOnly, isFresh, may, muteState } from "./model";
import { useNotices } from "./notices";
import { AudioProcessor } from "./views/AudioProcessor";
import { ClockPanel } from "./views/ClockPanel";
import { forget, keep, remembered } from "./session";
import { useTheme } from "./theme";
import { useStudio } from "./useStudio";
import { Alarms } from "./views/Alarms";
import { Analyzer } from "./views/Analyzer";
import { NoticeChannels } from "./views/NoticeChannels";
import { Configuration } from "./views/Configuration";
import { Dashboard } from "./views/Dashboard";
import { Help, ScreenHelp } from "./views/Help";
import { SystemPanel } from "./views/SystemPanel";
import { SystemPackages } from "./views/SystemPackages";
import { Login, type Credentials } from "./views/Login";
import { BroadcastArea } from "./views/BroadcastArea";
import { InputModules } from "./views/InputModules";
import { Nodes } from "./views/Nodes";
import { Network } from "./views/Network";
import { Sync } from "./views/Sync";
import { Validation } from "./views/Validation";
import { Outputs } from "./views/Outputs";
import { Equipment } from "./views/Equipment";
import { Dab } from "./views/Dab";
import { Fm } from "./views/Fm";
import { SettingsPanel } from "./views/Settings";
import { useTrend } from "./useTrend";
import { areaFeature, hasOf, ProfileScope, useEquipment } from "./profile";
import { PROFILE_TEXT } from "./profileText";
import { Grid } from "./views/Grid";
import { ProfileCard } from "./views/ProfileCard";
import { Programme } from "./views/Programme";
import { PowerTimetable } from "./views/power/PowerTimetable";
import { Rds } from "./views/Rds";
import { Backup } from "./views/Backup";
import { Security } from "./views/Security";
import { Continuity } from "./views/Continuity";
import { Recorder } from "./views/Recorder";
import { Mark, MuteMark, RfMark, SeverityMark } from "./views/Marks";
import { RfMute } from "./views/RfMute";
import { Emission } from "./views/Emission";
import { StopButton } from "./views/StopButton";
import { Updates } from "./views/Updates";
import { ThemePicker } from "./views/ThemePicker";
import { Sidebar } from "./views/Sidebar";
import { StatusBar } from "./views/StatusBar";
import { AreaIcon } from "./views/AreaIcon";
import { About } from "./views/About";
import { ConfigurationArea } from "./views/ConfigurationArea";
import { SESSION_END_TEXT, type SessionEnd } from "./sessionEndText";
import type { BackupRestored } from "./api/types";
import { RestoredNotice } from "./views/Backup";
import { SHELL_TEXT } from "./shellText";
import "./shell.css";
import { SimulationScope, SimulationSlot } from "./views/Simulated";
import { useTableLabels } from "./views/visual/labelTables";

interface Connections {
  base?: string;
  transport?: typeof fetch;
  socket?: SocketFactory;
}

function LanguagePicker({ text, language, onChange }: { text: Texts; language: Language; onChange: (language: Language) => void }) {
  return (
    <label>
      {text.language}
      <select name="language" value={language} onChange={(event) => onChange(event.target.value as Language)}>
        {Object.entries(LANGUAGE_NAMES).map(([code, name]) => <option key={code} value={code}>{name}</option>)}
      </select>
    </label>
  );
}

/** The groups of the catalog of quantities that each of the two areas shows. */
const PA_GROUPS = ["pa", "thermal", "fans"] as const;
const POWER_GROUPS = ["supply", "psu"] as const;

const Brand = ({ console: under }: { console: string }) => (
  <>
    <img className="brand-mark" src="/icon.svg" alt="" width="40" height="40" />
    <span className="brand-name"><strong>SYN<span>WAVE</span></strong><small>{under}</small></span>
  </>
);

const MENU_KEY = "synwave.studio.menu";
const menuSaved = (): boolean => {
  try {
    return globalThis.localStorage?.getItem(MENU_KEY) === "collapsed";
  } catch {
    return false;
  }
};

/** The signed-in page: the permanent header, the menu of the areas and the area chosen. */
function Workspace({ client, language, picker, socket, onSignOut, onRejected, onRestored }: {
  client: Client;
  language: Language;
  picker: ReactNode;
  socket: SocketFactory | undefined;
  onSignOut: () => void;
  onRejected: (why: "restarted" | "ended") => void;
  onRestored: (restored: BackupRestored) => void;
}) {
  const text = TEXT[language];
  const closed = auditOnly(client.identity);
  const equipment = useEquipment(client, closed);
  const has = hasOf(equipment);
  const areas: readonly Area[] = closed ? ["security", "help", "about"] : AREAS.filter((id) => has(areaFeature(id)));
  const [chosen, setArea] = useState<Area>(closed ? "security" : "dashboard");
  // A page the profile took away while it was open gives way to the dashboard.
  const area: Area = areas.includes(chosen) ? chosen : "dashboard";
  // Once opened, the programme stays mounted, so that leaving the area does not lose a timetable being edited.
  const [programmeOpened, setProgrammeOpened] = useState(false);
  const [gridOpened, setGridOpened] = useState(false);
  const [rdsOpened, setRdsOpened] = useState(false);
  const [settingsOpened, setSettingsOpened] = useState(false);
  const { state, now, refresh } = useStudio(client, onRejected, socket);
  const fresh = isFresh(state.systemAt, now) && !state.offline;
  const transmitter = fresh ? state.system?.transmitter : undefined;
  const condition = transmitter?.rf_condition ?? "UNKNOWN";
  const mute = muteState(transmitter);
  const critical = state.alarms.filter((alarm) => alarm.active && alarm.severity === "CRITICAL").length;
  const trend = useTrend(state.readings, state.readingsAt);
  const changed = useCallback(() => void refresh(), [refresh]);
  const notices = useNotices(state.alarms, state.systemAt !== null, language);
  const views = { text, language, client, state, now, onChanged: changed };
  const shell = SHELL_TEXT[language];
  const [collapsed, setCollapsed] = useState(menuSaved);
  const page = useRef<HTMLElement>(null);
  useTableLabels(page);
  const collapse = () => {
    try {
      globalThis.localStorage?.setItem(MENU_KEY, collapsed ? "open" : "collapsed");
    } catch {
      // The choice then lasts for this page only.
    }
    setCollapsed(!collapsed);
  };
  const choose = (id: Area) => {
    setArea(id);
    if (id === "programme") setProgrammeOpened(true);
    if (id === "grid") setGridOpened(true);
    if (id === "rds") setRdsOpened(true);
    if (id === "settings") setSettingsOpened(true);
  };

  return (
    <ProfileScope view={equipment}>
    <SimulationScope language={language} always={state.system?.simulated === true}>
      <div className="shell" data-menu={collapsed ? "collapsed" : undefined}>
        <header>
          <div className="top-title" aria-hidden="true"><AreaIcon area={area} /><span>{text[area]}</span></div>
          <div className="top-status">
            {!closed && (
              <>
                <span className="chip" role="status" data-testid="connection" data-icon={!state.offline && state.live ? "own" : undefined}>
                  {state.offline ? <Mark shape="octagon" sign="×" tone="alarm" text={text.offline} />
                    : state.live ? <Mark shape="circle" sign="✓" text={text.connected} />
                      : <Mark shape="dashed" sign="…" tone="attention" text={text.reconnecting} />}
                </span>
                <span className="chip" data-testid="transmitter"><span data-icon="tower">{text.transmitterState}: </span>{transmitter ? label(text, "tx", transmitter.state) : "—"}</span>
                <span className="chip" data-testid="rf" data-condition={condition}><span data-icon="antenna">{text.rfCondition}: </span><RfMark condition={condition} text={label(text, "rf", condition)} /></span>
              </>
            )}
            {mute !== "NO_REPORT" && mute !== "UNKNOWN" && (
              <span className="chip" data-testid="mute-state" data-mute={mute}><span data-icon="mute">{text.muteState}: </span><MuteMark state={mute} text={label(text, "mute", mute)} /></span>
            )}
            {critical > 0 && <span className="chip chip-alarm"><SeverityMark severity="CRITICAL" text={`${text.criticalAlarms}: ${critical}`} /></span>}
            {equipment?.source === "unreadable" && <span className="chip chip-alarm" data-testid="profile"><Mark shape="octagon" sign="×" tone="alarm" text={PROFILE_TEXT[language].unreadable} /></span>}
            {equipment?.source !== "unreadable" && (equipment?.purpose === "FM" || equipment?.purpose === "DAB") && (
              <span className="chip" data-testid="profile">{PROFILE_TEXT[language].chip}: {PROFILE_TEXT[language][equipment.purpose]}</span>
            )}
          </div>
          {/* The requests that only take RF away, apart from everything else. */}
          {may(state.me, "inhibit") && (
            <div className="danger-zone">
              <StopButton language={language} text={text} client={client} onChanged={changed} />
              <RfMute text={text} client={client} onChanged={changed} />
            </div>
          )}
          <SimulationSlot />
          <div className="top-tools">
            {picker}
          </div>
        </header>
        <p className="banner">
          <span>{text.noTransmit}</span>
        </p>
        <Sidebar brand={<Brand console={shell.console} />} toggle={{ collapsed, label: collapsed ? shell.expand : shell.collapse, onToggle: collapse }} language={language} text={text} areas={areas} area={area} onChoose={choose} />
        <main ref={page}>
          {area !== "help" && <ScreenHelp key={`help-${area}`} language={language} topic={area} />}
          {area === "dashboard" && <Dashboard language={language} text={text} client={client} state={state} now={now} onChanged={changed} onOpen={choose} />}
          {area === "outputs" && <Outputs language={language} text={text} client={client} me={state.me} onChanged={changed} />}
          {area === "alarms" && (
            <>
              <Alarms {...views} notices={notices} />
              <NoticeChannels language={language} text={text} client={client} me={state.me} />
            </>
          )}
          {area === "analyzer" && <Analyzer language={language} text={text} client={client} me={state.me} />}
          {(area === "pa" || area === "power") && (
            <Equipment key={area} language={language} text={text} client={client} state={state} now={now} trend={trend} title={text[area]}
              groups={area === "pa" ? PA_GROUPS : POWER_GROUPS} />
          )}
          {area === "pa" && <PowerTimetable language={language} text={text} client={client} me={state.me} />}
          {area === "rf" && <Emission language={language} text={text} client={client} state={state} now={now} onChanged={changed} />}
          {area === "fm" && <Fm language={language} text={text} client={client} transmitter={transmitter} />}
          {area === "dab" && <Dab language={language} text={text} client={client} transmitter={transmitter} />}
          {area === "processor" && <AudioProcessor language={language} text={text} client={client} me={state.me} />}
          {/* Stays mounted once opened, so that leaving the area does not lose changes not yet applied. */}
          {settingsOpened && (
            <div hidden={area !== "settings"}>
              <ConfigurationArea language={language} text={text} client={client} me={state.me} onRestarted={() => onRejected("restarted")}>
                <SettingsPanel language={language} text={text} client={client} me={state.me} generation={state.system?.config_generation} onChanged={changed} />
              </ConfigurationArea>
            </div>
          )}
          {area === "validation" && <Validation language={language} text={text} client={client} />}
          {area === "sync" && <Sync language={language} text={text} client={client} state={state} onChanged={changed} />}
          {area === "network" && <Network language={language} text={text} client={client} me={state.me} />}
          {area === "nodes" && (
            <>
              <Nodes text={text} language={language} client={client} me={state.me} />
              <InputModules text={text} language={language} client={client} me={state.me} />
            </>
          )}
          {area === "broadcast" && <BroadcastArea language={language} text={text} client={client} me={state.me} />}
          {programmeOpened && <div hidden={area !== "programme"}><Programme text={text} language={language} client={client} me={state.me} /></div>}
          {gridOpened && <div hidden={area !== "grid"}><Grid text={text} language={language} client={client} me={state.me} /></div>}
          {rdsOpened && has("rds") && <div hidden={area !== "rds"}><Rds text={text} language={language} client={client} me={state.me} /></div>}
          {/* Stays mounted, so that leaving the area does not lose an open transaction. */}
          {!closed && <div hidden={area !== "profiles"}><Configuration {...views} /></div>}
          {area === "maintenance" && (
            <>
              <h1>{text.maintenance}</h1>
              <ClockPanel language={language} text={text} client={client} may={may(state.me, "programme")} />
              {state.me?.role === "administrator" ? (
                <>
                  <SystemPanel language={language} text={text} client={client} onRestarted={() => onRejected("restarted")} />
                  <Updates text={text} client={client} />
                  <SystemPackages language={language} text={text} client={client} />
                  <Backup language={language} text={text} client={client} onRestored={onRestored} />
                </>
              ) : state.me?.role === "service" ? <Updates text={text} client={client} /> : <p>{text.updAdminOnly}</p>}
            </>
          )}
          {area === "security" && <Security text={text} client={client} me={state.me} language={language} />}
          {area === "continuity" && <Continuity language={language} text={text} client={client} me={state.me} onOpen={() => choose("rf")} />}
          {area === "recorder" && <Recorder language={language} text={text} client={client} me={state.me} />}
          {area === "help" && <Help language={language} text={text} client={client} />}
          {area === "about" && (
            <>
              <About language={language} text={text} client={client} />
              <ProfileCard language={language} />
            </>
          )}
        </main>
        <StatusBar language={language} client={client} linked={!state.offline && state.systemAt !== null}>
          {state.me && <span className="user" data-testid="user"><span data-icon="user">{text.user}: </span>{state.me.actor} ({label(text, "role", state.me.role)})</span>}
          <button data-icon="logout" type="button" data-testid="sign-out" onClick={onSignOut}>{text.signOut}</button>
        </StatusBar>
      </div>
    </SimulationScope>
    </ProfileScope>
  );
}

export function App({ initial, connections = {} }: { initial?: Language; connections?: Connections }) {
  const [language, setLanguage] = useState<Language>(() => initial ?? savedLanguage());
  const [client, setClient] = useState<Client | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<FailureCode | null>(null);
  const text = TEXT[language];
  const [reason, setReason] = useState<string | null>(null);
  const [theme, chooseTheme] = useTheme();
  const [ended, setEnded] = useState<SessionEnd | null>(null);
  // A restore ends every session: what it said is shown again on the sign-in page.
  const [restored, setRestored] = useState<BackupRestored | null>(null);
  const started = useRef(false);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const chooseLanguage = (next: Language) => {
    setLanguage(next);
    saveLanguage(next);
  };

  /** A session is accepted only after the server has answered to its token. */
  const signIn = async (session: Session, remember: boolean, saved = false) => {
    setBusy(true);
    setError(null);
    setEnded(null);
    setRestored(null);
    const candidate = new Client(session, connections.base, connections.transport);
    try {
      await candidate.identify();
      await keep(session, remember);
      setClient(candidate);
    } catch (failure) {
      const code = failure instanceof ApiFailure ? failure.code : "INTERNAL_FAULT";
      if (code === "UNAUTHENTICATED") forget();
      if (saved && code === "UNAUTHENTICATED") setEnded("saved");
      else setError(code);
    }
    setBusy(false);
  };

  const signInWithPassword = async ({ user, password, code }: Credentials, remember: boolean) => {
    setBusy(true);
    setError(null);
    setReason(null);
    setEnded(null);
    try {
      const token = await passwordToken(user, password, code, connections.base, connections.transport);
      await signIn({ token }, remember);
    } catch (failure) {
      const known = failure instanceof ApiFailure ? failure : null;
      setError(known?.code ?? "INTERNAL_FAULT");
      setReason(typeof known?.details.reason === "string" ? known.details.reason : null);
      setBusy(false);
    }
  };

  // Once at start: a remembered user signs in again.
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void remembered().then((session) => {
      if (session !== null) void signIn(session, true, true);
    });
  });

  const leave = (reason: FailureCode | null) => {
    forget();
    setClient(null);
    setError(reason);
  };

  const picker = (
    <>
      <ThemePicker text={text} theme={theme} onChange={chooseTheme} />
      <LanguagePicker text={text} language={language} onChange={chooseLanguage} />
    </>
  );

  if (client !== null) {
    return (
      <Workspace client={client} language={language} picker={picker} socket={connections.socket} onRestored={setRestored}
        onSignOut={() => {
          // The server forgets a session; a token of the security file has none.
          if (client.session.token.startsWith("s.")) void client.logout().catch(() => undefined);
          leave(null);
        }} onRejected={(why) => {
          leave(null);
          setEnded(why);
        }} />
    );
  }
  return (
    <div className="welcome">
      <header>{picker}</header>
      <main>
        {ended && <p role="alert" className="problem session-ended" data-testid="session-ended">{SESSION_END_TEXT[language][ended]}</p>}
        {restored && <RestoredNotice language={language} restored={restored} />}
        <Login text={text} language={language} busy={busy} error={error} reason={reason}
          onPassword={(credentials, remember) => void signInWithPassword(credentials, remember)} onSignIn={(session, remember) => void signIn(session, remember)} />
        <ScreenHelp language={language} topic="signin" />
      </main>
    </div>
  );
}
