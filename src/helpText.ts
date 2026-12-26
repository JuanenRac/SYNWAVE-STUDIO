// =============================================================================
// SYNWAVE - src/helpText.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The help of every screen of Studio, in the eight languages. It says what the code does; what is
// simulated or not there yet is said. A screen added to the menu does not compile without its help.
import { AREAS, TEXT, type Area, type Language } from "./i18n";

/** A screen of Studio: every area of the menu, the sign-in page and the header that is always there. */
export type HelpTopic = "signin" | "header" | Area;
export const HELP_TOPICS: readonly HelpTopic[] = ["signin", "header", ...AREAS];

export interface HelpTexts {
  search: string;
  noMatch: string;
  forScreen: string;
  title_signin: string;
  title_header: string;
  /** The paragraphs of each screen. */
  topics: Record<HelpTopic, string[]>;
}

const en: HelpTexts = {
  search: "Search the help",
  noMatch: "No help matches the search.",
  forScreen: "Help for this screen",
  title_signin: "Sign in",
  title_header: "Header",
  topics: {
    signin: [
      "Sign in with your user name and password; the one-time code, or a recovery code, is asked for when two-step verification is on. To use a token of the security file of the server instead, tick “Sign in with a token”. Studio asks the server who you are and offers only what your role may do; the server checks every order again.",
      "“Remember me” keeps the session encrypted in this browser until you sign out. It needs HTTPS or localhost, and anyone who uses the browser is then signed in.",
    ],
    header: [
      "Always visible: the link with the server (live, asking every 2 s or no answer), the state of the transmitter, the RF condition, the mute request, the number of critical alarms, your user and role, the theme and the language.",
      "Stop is one press without confirmation and only asks to take RF away. “Request RF mute” asks for confirmation. Both are offered to the roles that may use them. Trust the RF condition, not the request.",
      "When something is simulated, a yellow S in the top bar says so; holding or hovering it shows the words.",
    ],
    dashboard: [
      "The state of the transmitter, the RF condition, the mute request, the telemetry and the first active alarms, which can be acknowledged here; then subsystem health, configuration generation, transmit conditions not met and the table of readings.",
      "Time reference and “local only” lock appear when the server sends them. Without the reference, a role that may arm can renew the time left after a confirmation, for FM only; nothing is armed or transmitted.",
      "A reading that stops arriving is shown as old after a few seconds, and old state is shown as unknown.",
    ],
    outputs: [
      "Every output at once: the 8 FM stations and the 4 DAB multiplexes, whether each one is on, its frequency or block, name and, for a multiplex, the state of its chain service.",
      "A role that may configure switches one on or off after a confirmation; it is the setting of that output, so the server applies its own rules. Nothing is armed or transmitted.",
    ],
    broadcast: [
      "A DAB multiplex editor: ensemble, sub-channels with their protection and bit rate, services and components, the capacity used of 864 units and every problem found. The language of a service is chosen among all the codes of ETSI TS 101 756, searched by name or code.",
      "The draft stays in this browser. You can open and save the JSON document, and save multiplex.conf when there is no problem. A role that may configure can apply it, after a confirmation, to the DAB chain service of the server computer: it is checked there, the outputs stop for a moment and the previous one comes back if it does not run; you can also go back to the previous one. It needs a server set up for it; nothing here starts transmission.",
      "Where the server has streaming stations, the page has two parts: Live stations and Multiplex file. The live part is for the DAB+ streaming stations of the server computer: add, change or remove internet radio streams with their backup, names, logo and bit rate, watch the level of each one, the source in use and the alarms, and listen here or on the audio output of that computer. Changing them needs a role that may configure or administer (engineer or administrator). It needs a server set up for it; there is no radio output and nothing is transmitted. Each station has an HE-AAC (SBR) box, off as shipped. At 48 kbit/s or less DAB+ is always coded with SBR; parametric stereo (HE-AAC v2) is used only when it is chosen as channel mode. Above 48, off leaves the choice to the encoder (HE-AAC from 56 to 80, AAC LC from 88) and on uses SBR instead of AAC LC from 88. It has only been checked with software decoders, and the box is greyed out while the station service does not offer it. Streams are taken from internet addresses only: one from your own network or from the server computer has to be named in private_networks in the configuration of the station service, else the station stays silent with the alarm that the address is not allowed. A station may take its audio from your own encoder (ZeroMQ, TCP or UDP), and under ETI and EDI outputs ZeroMQ, live changes and further EDI destinations are set and applied. Where the station service offers it, the general loudness leveller (SYNWAVE or FFmpeg loudnorm) is chosen above the stations, each station may name its own, and under ETI and EDI outputs writing them to files is turned on or off (off as shipped).",
      "Live stations is split into Services, Sub-channels, Outputs and Functions. A capacity bar shows the share of each sub-channel and refuses a multiplex that does not fit, saying by how much. The channel mode offers only what the codec and the server take; the rest is greyed out. Changing the ensemble, the order or restarting a running output is confirmed first. Under Functions every part of the editor can be switched off.",
      "In the multiplex file, “Network inputs and outputs” writes the chain.conf lines for ZeroMQ encoder inputs, up to 16 further EDI destinations and live changes of the multiplex. All are off until chosen; apply them from there after a confirmation, or copy the lines by hand.",
    ],
    fm: [
      "For each channel, as the server reports it: frequency, input levels and peaks, processing, MPX spectrum, pilot, deviation and RDS data. It only reads.",
      "A missing value is a dash, never zero; figures that stop arriving are shown as old. It needs a server with these routes.",
    ],
    dab: [
      "For each channel, as the server reports it: ensemble, services, sub-channels, capacity in CU, ETI, EDI, time stamps and error counters. It only reads.",
      "The DAB chain card (software encoder and multiplexer of the server computer) appears only when the server is set to read it; nothing of it is on air. A missing value is a dash.",
      "Where the chain reports them, the card also shows the levels of a ZeroMQ encoder, the further EDI destinations with their counters and the changes taken without stopping.",
    ],
    grid: [
      "One weekly calendar with holidays and dated events for names, texts, audio source, RDS and output level. It is off as shipped; while it is on, what it sets goes before the earlier timetables.",
      "Choose a block to change it, or the plus of a day to add one. Nothing changes until you save and confirm; only a role that may configure can do it.",
    ],
    programme: [
      "What is in force and where each field comes from (service names, texts, audio source and announcements), the next changes, the weekly grid and one-off events.",
      "A role that may change the programme can override it for a time or until released; a role that may configure edits the timetable, and the server lists the conflicts it finds. It never starts transmission. The server does not send the programme to an encoder yet.",
    ],
    processor: [
      "The audio processor of each programme, FM and DAB apart, one unit for each channel: switch, bypass, presets, input and output meters, loudness, gain of each stage, spectrum, and deviation and MPX power in FM.",
      "Listen and meters shows the levels at the stream, encoder and processor points, input and output together or apart, and plays one point at a time in this browser when listening is switched on (off as shipped). A warning mark says a point is not measured from real sound.",
      "Every unit is off as shipped. A change needs the permission of the programme. Simulation: the settings are not sent to synwave-fm nor to the multiplexer yet.",
    ],
    rds: [
      "The values the encoder would take, traffic announcements with a time limit and the RDS settings in five profiles (basic, intermediate, advanced, complete, RDS2) that you choose for yourself, with help by each field and an animated receiver preview.",
      "What you may save depends on your role; a lower profile deletes nothing. Name modes, radio texts in turns, presets, a timetable and data sources can be switched off. The server does not send these settings to an encoder and they have not been checked on any receiver.",
      "Emergency warning (EWS): off as shipped, both on the server and in this browser. Switching it on here sets a technician code; launching asks for that code and a confirmation. The role needs the permission “programme”, which an administrator does not have by default.",
      "RDS2 extra carriers (RDS2 profile) and the TCP data source: both off as shipped. No encoder takes the RDS2 plan.",
    ],
    profiles: [
      "A configuration change in steps: create, stage, validate, prepare and commit, or abort. Committing asks for confirmation, shows what blocks it and expires after a while.",
      "It changes parameters only; it never arms or transmits. Named profiles are not implemented yet.",
    ],
    validation: ["The check before putting the unit to work: each condition of the transmitter and of the server with its result. It only reads; it arms nothing."],
    rf: [
      "Ask to arm (towards the dummy load unless you choose the antenna), read the arming summary and its time limit, then confirm the activation.",
      "Every order is shown as requested, confirmed by a reading, not confirmed or refused. It needs a role that may arm or transmit and a server with arming switched on, which is off by default. Stop is in the header.",
      "Ceiling of the output level: the card shows the one in force and changes it after a confirmation, only with the RF off and disarmed. Changing it needs the permission level_ceiling (administrator by default), and arming needs one to be set unless the server is told otherwise. With the supervisor link it is the one the supervisor holds. No level is measured or limited.",
    ],
    analyzer: [
      "What the RF analyzer received, as the server passes it on: link, DAB mask alarm, channel figures, spectrum and waterfall, and FM and DAB figures. It also lists the signals found and draws max hold, average and, for DAB, the constellation and the echoes.",
      "Levels are relative to the full scale of the receiver and uncalibrated: they are not transmitted power. A synthetic or unknown origin is marked, a missing value is a dash and old data is marked. The analyzer is configured on the server.",
      "Live spectrum: the newest block and the waterfall follow the analyzer. Zoom (buttons, wheel or two fingers) and drag; click to set two markers and read their difference; pause; max hold and average restarted when you ask; FM band and DAB block names; export to PNG or CSV. Tuner: the engineer, the administrator or the maintenance account changes the frequency, the width seen and the gain of the receiver; it is reception only.",
      "Masks, transmitters and limits: the DAB and FM spectra are drawn against their masks, the transmitters heard (TII) are listed with level and delay, and each limit (mask, MER, echo, deviation, pilot, frequency, expected transmitters) has its own switch and raises a warning. With a synthetic signal you can choose a test fault to try them. None of this transmits or changes the transmitter.",
    ],
    pa: [
      "Power amplifier readings (forward and reflected power, standing wave ratio, temperatures and fans) as cards with their quality, a meter against the limits and a graph of what arrived since the page was opened.",
      "The history kept by the server can be drawn and exported as CSV (1 hour to 7 days). The limits are provisional and protect nothing: the hardware protection is independent.",
    ],
    sync: ["The time reference, how long the unit may work without it and the alarms about it. Renewing that time is confirmed and needs permission."],
    power: [
      "Supply voltages, currents and consumption as cards with their quality, meters and graphs, with the history and CSV export of the server.",
      "With a server linked to the supervisor it also shows the service USB, front LEDs, fan test, fan hours and notices; what the supervisor does not say is shown as unknown.",
    ],
    network: ["Discovery and pairing of phones by QR (administrator), the station service, EDI destinations, output files, MQTT and the EDI reception with its switches."],
    nodes: [
      "The modules of the unit: which answer, which are enrolled and how each one is. An administrator enrols the exact unit shown, or removes it, each time with a confirmation.",
      "Below, the network input modules: authorizing one (with a role that may administer) lets its streams be used; revoking stops it. Neither starts transmission.",
    ],
    alarms: [
      "Active and closed alarms. Acknowledging does not clear an alarm; a latched one is cleared only after a confirmation and only when the server finds its cause gone.",
      "Also: browser notices (off by default, only while the page is open, over HTTPS or localhost), the events since this session started and the notice channels of the server. Channels are set on the unit; an administrator can queue a test.",
    ],
    settings: [
      "Every setting of the server catalog and the alarm limits, with search and a channel chooser. Changes are applied together or not at all, on the version they were made on.",
      "A change that is not live asks for confirmation and the last one can be undone. What your role may not change is locked, and so is what needs RF off while that is not confirmed. No setting turns RF on.",
      "An output level above the licensed limit is refused, not cut: the screen says the limit and nothing is applied.",
      "For an administrator the Server tab holds everything the server lets you set, the session duration among it, with where each value comes from and whether it needs a restart. The server can be restarted from here or from Maintenance; Studio waits for it and asks you to sign in again. Of an address that may hold a secret only a part is shown; it is sent only when you write a new one.",
    ],
    about: [
      "Versions of Studio and of the server, the services the server declares, author, license and source code.",
    ],
    maintenance: [
      "For an administrator: server information, log, a diagnostics file without passwords or keys, restart (when the server allows it), updates and an encrypted backup with a passphrase of at least 12 characters. Restoring ends every session. The RF analyzer service of the computer can be switched on or off, with a confirmation. A backup file can be checked without restoring it.",
      "Updates come from GitHub or from a signed package, are confirmed twice, can be scheduled or undone; checking a package installs nothing. A service user sees only the updates.",
    ],
    continuity: [
      "The offers of the supervisor to resume after a mains cut or to stand in for another unit, with their state and reason and what the two units tell each other. Off as shipped on the server.",
      "This screen gives no order: an offer is taken on the emission screen, where you arm, read the summary and activate.",
    ],
    recorder: [
      "The recorder of what goes on the air: its state, the files and marks of a period drawn over time, adding a mark, asking for a copy and downloading files where your role may. Below, the captures of the black box, which can be kept or downloaded.",
      "Both are off as shipped on the server. What is recorded is set on the recorder itself.",
    ],
    security: [
      "An administrator sees what each role may do in a grid of actions and roles and, where the server has it switched on, changes it after a confirmation; some permissions are locked.",
      "Your password (at least 10 characters) and two-step verification with a QR code and recovery codes; a token of the security file has no password here.",
      "An administrator manages users and reads the audit; the auditor role reads only the audit. “Check the chain” asks the server whether the audit is intact: it detects changes, it stops nothing.",
    ],
    help: [
      "This help, screen by screen, with search; each screen also has a “Help for this screen” button. At the end, the versions of Studio and server.",
    ],
  },
};

const es: HelpTexts = {
  search: "Buscar en la ayuda",
  noMatch: "Ninguna ayuda coincide con la búsqueda.",
  forScreen: "Ayuda de esta pantalla",
  title_signin: "Inicio de sesión",
  title_header: "Cabecera",
  topics: {
    signin: [
      "Entre con su usuario y contraseña; el código de un solo uso, o un código de recuperación, se pide cuando la verificación en dos pasos está activada. Para usar en su lugar un token del fichero de seguridad del servidor, marque «Entrar con un token». Studio pregunta al servidor quién es usted y ofrece solo lo que su perfil puede hacer; el servidor vuelve a comprobar cada orden.",
      "«Recordarme» guarda la sesión cifrada en este navegador hasta que cierre la sesión. Necesita HTTPS o localhost, y quien use el navegador entrará sin más.",
    ],
    header: [
      "Siempre visible: el enlace con el servidor (en directo, preguntando cada 2 s o sin respuesta), el estado del transmisor, la condición de RF, la petición de silencio, el número de alarmas críticas, su usuario y perfil, el tema y el idioma.",
      "Parar es una sola pulsación sin confirmación y solo pide quitar la RF. «Solicitar silencio de RF» pide confirmación. Ambos se ofrecen a los perfiles que pueden usarlos. Fíese de la condición de RF, no de la petición.",
      "Cuando algo es simulado, una S amarilla en la barra superior lo dice; al mantener el dedo o pasar el puntero salen las palabras.",
    ],
    dashboard: [
      "El estado del transmisor, la condición de RF, la petición de silencio, la telemetría y las primeras alarmas activas, que se pueden reconocer aquí; después la salud de los subsistemas, la generación de configuración, las condiciones de emisión sin cumplir y la tabla de lecturas.",
      "La referencia de tiempo y el bloqueo «solo local» aparecen cuando el servidor los envía. Sin referencia, un perfil que puede armar puede renovar el tiempo restante tras confirmarlo, solo para FM; no arma ni emite nada.",
      "Una lectura que deja de llegar se muestra como antigua a los pocos segundos, y un estado antiguo como desconocido.",
    ],
    outputs: [
      "Todas las salidas a la vez: las 8 emisoras FM y los 4 múltiplex DAB, si cada una está activa, su frecuencia o bloque, el nombre y, en un múltiplex, el estado de su servicio de cadena.",
      "Un rol que puede configurar activa o desactiva una tras confirmar; es el ajuste de esa salida, así que el servidor aplica sus reglas. No se arma ni se emite nada.",
    ],
    broadcast: [
      "Un editor de multiplex DAB: ensemble, subcanales con su protección y tasa binaria, servicios y componentes, la capacidad usada de 864 unidades y todos los problemas encontrados. El idioma de un servicio se elige entre todos los códigos de ETSI TS 101 756, buscando por nombre o código.",
      "El borrador queda en este navegador. Puede abrir y guardar el documento JSON, y guardar multiplex.conf cuando no hay problemas. Un rol que puede configurar puede aplicarlo, tras una confirmación, al servicio de la cadena DAB del equipo del servidor: allí se comprueba, las salidas se paran un momento y vuelve el anterior si no funciona; también se puede volver al anterior. Requiere un servidor configurado para ello; nada de aquí inicia la emisión.",
      "Si el servidor tiene emisoras de streaming, la página tiene dos partes: Emisoras en directo y Fichero de múltiplex. La parte en directo es la de las emisoras de streaming DAB+ del equipo del servidor: añadir, cambiar o quitar radios por internet con su reserva, nombres, logo y tasa binaria, ver el nivel de cada una, la fuente en uso y las alarmas, y escuchar aquí o por la salida de audio de ese equipo. Cambiarlas requiere un rol que pueda configurar o administrar (ingeniero o administrador). Necesita un servidor configurado para ello; no hay salida de radio y no se emite nada. Cada emisora tiene una casilla HE-AAC (SBR), apagada de fábrica. A 48 kbit/s o menos DAB+ se codifica siempre con SBR; el estéreo paramétrico (HE-AAC v2) solo se usa si se elige como modo de canal. Por encima de 48, apagada elige el codificador (HE-AAC de 56 a 80, AAC LC desde 88) y marcada usa SBR en vez de AAC LC desde 88. Solo se ha comprobado con decodificadores por software, y la casilla aparece desactivada mientras el servicio de emisoras no la ofrezca. Solo se admiten direcciones de internet: un origen de su propia red o del equipo del servidor hay que anotarlo en private_networks en la configuración del servicio de emisoras; si no, la emisora queda en silencio con la alarma de dirección no permitida. Una emisora puede tomar el audio de su propio codificador (ZeroMQ, TCP o UDP), y en Salidas ETI y EDI se ajustan y aplican ZeroMQ, los cambios en caliente y más destinos EDI. Si el servicio de emisoras lo ofrece, encima de las emisoras se elige el nivelador de sonoridad general (SYNWAVE o loudnorm de FFmpeg), cada emisora puede elegir el suyo y en las salidas ETI y EDI se activa o desactiva escribirlas en ficheros (apagado de serie).",
      "Las emisoras en vivo se dividen en Servicios, Subcanales, Salidas y Funciones. Una barra de capacidad muestra la parte de cada subcanal y rechaza un múltiplex que no cabe, diciendo cuánto sobra. El modo de canal solo ofrece lo que admiten el códec y el servidor; lo demás sale desactivado. Cambiar el conjunto, el orden o reiniciar una salida en marcha se confirma antes. En Funciones se puede apagar cada parte del editor.",
      "En el fichero de múltiplex, «Entradas y salidas de red» escribe las líneas de chain.conf para entradas de codificador ZeroMQ, hasta 16 destinos EDI más y cambios del múltiplex en caliente. Todo está apagado hasta que se elija; se aplica desde ahí tras confirmar, o se copian las líneas a mano.",
    ],
    fm: [
      "Por canal, tal como lo informa el servidor: frecuencia, niveles y picos de entrada, procesado, espectro MPX, piloto, desviación y datos RDS. Solo lee.",
      "Un valor que falta es un guion, nunca un cero; las cifras que dejan de llegar se muestran como antiguas. Necesita un servidor con estas rutas.",
    ],
    dab: [
      "Por canal, tal como lo informa el servidor: ensemble, servicios, subcanales, capacidad en CU, ETI, EDI, marcas de tiempo y contadores de errores. Solo lee.",
      "La ficha de la cadena DAB (codificador y multiplexor por software del equipo del servidor) aparece solo si el servidor está configurado para leerla; nada de ella está en antena. Un valor que falta es un guion.",
      "Cuando la cadena los comunica, la ficha muestra además los niveles de un codificador ZeroMQ, los destinos EDI añadidos con sus contadores y los cambios aceptados sin parar.",
    ],
    grid: [
      "Un solo calendario semanal con festivos y eventos con fecha para nombres, textos, fuente de audio, RDS y nivel de salida. Viene apagado de fábrica; encendido, lo que fija va por delante de los horarios anteriores.",
      "Elija un bloque para cambiarlo, o el más de un día para añadir uno. Nada cambia hasta que guarde y confirme; solo puede hacerlo un perfil con permiso para configurar.",
    ],
    programme: [
      "Lo que está en vigor y de dónde viene cada campo (nombres de servicio, textos, fuente de audio y avisos), los próximos cambios, la parrilla semanal y los eventos puntuales.",
      "Un perfil que puede cambiar la programación puede anularla durante un tiempo o hasta liberarla; un perfil que puede configurar edita la parrilla, y el servidor enumera los conflictos que encuentra. Nunca inicia la emisión. El servidor aún no envía la programación a un codificador.",
    ],
    processor: [
      "El procesador de audio de cada programa, FM y DAB por separado, una unidad por canal: encendido, puente, preajustes, vúmetros de entrada y salida, sonoridad, ganancia de cada etapa, espectro y, en FM, desviación y potencia MPX.",
      "Escucha y vúmetros enseña los niveles en los puntos de streaming, codificador y procesador, entrada y salida juntas o por separado, y reproduce un punto cada vez en este navegador si la escucha está encendida (apagada de fábrica). Una señal de aviso indica que un punto no se mide de sonido real.",
      "Todas las unidades vienen apagadas. Cambiar pide el permiso de programación. Simulación: los ajustes todavía no se envían a synwave-fm ni al multiplexor.",
    ],
    rds: [
      "Los valores que tomaría el codificador, los avisos de tráfico con límite de tiempo y los ajustes RDS en cinco perfiles (básico, intermedio, avanzado, completo, RDS2) que elige cada usuario, con ayuda en cada campo y vista animada del receptor.",
      "Lo que puede guardar depende de su permiso; bajar de perfil no borra nada. Los modos del nombre, los RadioText en turnos, los preajustes, el horario y las fuentes de datos se pueden desactivar. El servidor no envía estos ajustes a un codificador y no se han comprobado en ningún receptor.",
      "Aviso de emergencia (EWS): apagado de fábrica, en el servidor y en este navegador. Activarlo aquí fija un código técnico; lanzarlo pide ese código y una confirmación. El rol necesita el permiso «programme», que el administrador no tiene por defecto.",
      "Portadoras adicionales RDS2 (perfil RDS2) y fuente de datos TCP: ambas apagadas de fábrica. Ningún codificador acepta el plan RDS2.",
    ],
    profiles: [
      "Un cambio de configuración por pasos: crear, cargar, validar, preparar y aplicar, o cancelar. Aplicar pide confirmación, muestra lo que lo bloquea y caduca al cabo de un tiempo.",
      "Solo cambia parámetros; nunca arma ni emite. Los perfiles con nombre aún no están implementados.",
    ],
    validation: ["La comprobación antes de poner el equipo a trabajar: cada condición del transmisor y del servidor con su resultado. Solo lee; no arma nada."],
    rf: [
      "Pida el armado (hacia la carga artificial salvo que elija la antena), lea el resumen del armado y su plazo, y confirme la activación.",
      "Cada orden se muestra como solicitada, confirmada por una lectura, sin confirmar o rechazada. Requiere un perfil que pueda armar o emitir y un servidor con el armado activado, apagado por defecto. Parar está en la cabecera.",
      "Tope del nivel de salida: la ficha muestra el que está en vigor y lo cambia tras una confirmación, solo con la RF apagada y desarmado. Cambiarlo requiere el permiso level_ceiling (administrador por defecto), y para armar hace falta que haya uno, salvo que el servidor se configure de otro modo. Con el enlace al supervisor es el que guarda el supervisor. No se mide ni se limita ningún nivel.",
    ],
    analyzer: [
      "Lo que recibió el analizador de RF, tal como lo pasa el servidor: enlace, alarma de máscara DAB, cifras del canal, espectro y cascada, y cifras de FM y DAB. También lista las señales encontradas y dibuja el máximo retenido, la media y, para DAB, la constelación y los ecos.",
      "Los niveles son relativos al fondo de escala del receptor y sin calibrar: no son potencia emitida. Un origen sintético o desconocido se marca, un valor que falta es un guion y los datos antiguos se marcan. El analizador se configura en el servidor.",
      "Espectro en directo: el último bloque y la cascada siguen al analizador. Acerque (botones, rueda o dos dedos) y arrastre; pulse para poner dos marcadores y leer su diferencia; pausa; máximo y media que se reinician cuando usted lo pide; nombres de la banda FM y de los bloques DAB; exportación a PNG o CSV. Sintonizador: el ingeniero, el administrador o la cuenta de mantenimiento cambia la frecuencia, la anchura visible y la ganancia del receptor; es solo recepción.",
      "Máscaras, transmisores y límites: los espectros DAB y FM se dibujan frente a sus máscaras, los transmisores oídos (TII) salen con nivel y retardo, y cada límite (máscara, MER, eco, desviación, piloto, frecuencia, transmisores esperados) tiene su interruptor y da un aviso. Con señal sintética se puede elegir un fallo de prueba para probarlos. Nada de esto emite ni cambia el transmisor.",
    ],
    pa: [
      "Lecturas del amplificador de potencia (potencia directa y reflejada, relación de onda estacionaria, temperaturas y ventiladores) en fichas con su calidad, un medidor frente a los límites y una gráfica de lo recibido desde que se abrió la página.",
      "El histórico del servidor se puede dibujar y exportar en CSV (de 1 hora a 7 días). Los límites son provisionales y no protegen nada: la protección de hardware es independiente.",
    ],
    sync: ["La referencia de tiempo, cuánto puede trabajar el equipo sin ella y sus alarmas. Renovar ese tiempo se confirma y necesita permiso."],
    power: [
      "Tensiones de alimentación, corrientes y consumos en fichas con su calidad, medidores y gráficas, con el histórico y la exportación CSV del servidor.",
      "Con un servidor conectado al supervisor muestra además el USB de servicio, los LED frontales, la prueba de ventiladores, sus horas y los avisos; lo que el supervisor no dice se muestra como desconocido.",
    ],
    network: ["Visibilidad en la red y emparejado de móviles con QR (administrador), servicio de emisoras, destinos EDI, ficheros de salida, MQTT y la recepción EDI con sus interruptores."],
    nodes: [
      "Los módulos del equipo: cuáles responden, cuáles están dados de alta y cómo está cada uno. Un administrador da de alta exactamente la unidad mostrada, o la da de baja, siempre con confirmación.",
      "Debajo, los módulos de entrada de red: autorizar uno (con un perfil que puede administrar) permite usar sus flujos; revocarlo lo detiene. Ninguna de las dos cosas inicia la emisión.",
    ],
    alarms: [
      "Alarmas activas y cerradas. Reconocer no borra una alarma; una enclavada solo se borra tras confirmarlo y cuando el servidor comprueba que su causa ha desaparecido.",
      "También: avisos del navegador (apagados por defecto, solo con la página abierta, por HTTPS o localhost), los eventos desde que empezó esta sesión y los canales de aviso del servidor. Los canales se configuran en el equipo; un administrador puede enviar una prueba.",
    ],
    settings: [
      "Todos los ajustes del catálogo del servidor y los límites de alarma, con búsqueda y selector de canal. Los cambios se aplican juntos o no se aplican, sobre la versión en la que se hicieron.",
      "Un cambio que no es en caliente pide confirmación y el último se puede deshacer. Lo que su perfil no puede cambiar está bloqueado, igual que lo que exige la RF apagada mientras no esté confirmado. Ningún ajuste enciende la RF.",
      "Un nivel de salida por encima del límite de la licencia se rechaza, no se recorta: la pantalla dice el límite y no se aplica nada.",
      "Para un administrador, la pestaña Servidor reúne todo lo que el servidor permite ajustar, incluida la duración de la sesión, con el origen de cada valor y si necesita reiniciar. El servidor se puede reiniciar desde aquí o desde Mantenimiento; Studio espera a que vuelva y pide entrar de nuevo. De una dirección que puede llevar un secreto solo se ve una parte; solo se envía si escribe una nueva.",
    ],
    about: [
      "Versiones de Studio y del servidor, los servicios que declara el servidor, autor, licencia y código fuente.",
    ],
    maintenance: [
      "Para un administrador: información del servidor, registro, un fichero de diagnóstico sin contraseñas ni claves, reinicio (si el servidor lo permite), actualizaciones y una copia cifrada con una frase de al menos 12 caracteres. Restaurar cierra todas las sesiones. El servicio del analizador de RF del equipo se puede encender o apagar, con confirmación. Una copia se puede comprobar sin restaurarla.",
      "Las actualizaciones vienen de GitHub o de un paquete firmado, se confirman dos veces y se pueden programar o deshacer; comprobar un paquete no instala nada. Un usuario de servicio solo ve las actualizaciones.",
    ],
    continuity: [
      "Las ofertas del supervisor para reanudar tras un corte de luz o relevar a otro equipo, con su estado y su motivo y lo que se dicen los dos equipos. Desactivado de fábrica en el servidor.",
      "Esta pantalla no da ninguna orden: la oferta se acepta en la pantalla de emisión, donde se arma, se lee el resumen y se activa.",
    ],
    recorder: [
      "El grabador de lo que sale al aire: su estado, los ficheros y marcas de un periodo dibujados en el tiempo, añadir una marca, pedir una copia y descargar ficheros si tu rol puede. Debajo, las capturas de la caja negra, que se pueden conservar o descargar.",
      "Ambos vienen desactivados en el servidor. Lo que se graba se ajusta en el propio grabador.",
    ],
    security: [
      "Un administrador ve lo que puede hacer cada rol en una rejilla de acciones y roles y, si el servidor lo tiene activado, lo cambia tras confirmarlo; algunos permisos están bloqueados.",
      "Su contraseña (10 caracteres como mínimo) y la verificación en dos pasos con código QR y códigos de recuperación; un token del fichero de seguridad no tiene contraseña aquí.",
      "Un administrador gestiona usuarios y lee la auditoría; el perfil auditor solo lee la auditoría. «Comprobar la cadena» pregunta al servidor si la auditoría está íntegra: detecta cambios, no detiene nada.",
    ],
    help: [
      "Esta ayuda, pantalla por pantalla y con búsqueda; cada pantalla tiene además el botón «Ayuda de esta pantalla». Al final, las versiones de Studio y del servidor.",
    ],
  },
};

const de: HelpTexts = {
  search: "Hilfe durchsuchen",
  noMatch: "Kein Hilfetext passt zur Suche.",
  forScreen: "Hilfe zu dieser Ansicht",
  title_signin: "Anmeldung",
  title_header: "Kopfzeile",
  topics: {
    signin: [
      "Melden Sie sich mit Benutzername und Passwort an; der Einmalcode oder ein Wiederherstellungscode wird bei aktiver Bestätigung in zwei Schritten verlangt. Um stattdessen ein Token aus der Sicherheitsdatei des Servers zu verwenden, haken Sie „Mit einem Token anmelden“ an. Studio fragt den Server, wer Sie sind, und bietet nur an, was Ihre Rolle darf; der Server prüft jeden Befehl erneut.",
      "„Angemeldet bleiben“ speichert die Sitzung verschlüsselt in diesem Browser bis zur Abmeldung. Dafür braucht es HTTPS oder localhost, und wer den Browser benutzt, ist dann angemeldet.",
    ],
    header: [
      "Immer sichtbar: die Verbindung zum Server (live, Abfrage alle 2 s oder keine Antwort), der Zustand des Senders, der HF-Zustand, die Stummschaltanforderung, die Zahl der kritischen Alarme, Benutzer und Rolle, Farbschema und Sprache.",
      "„Stopp“ wirkt mit einem Druck ohne Rückfrage und verlangt nur, die HF wegzunehmen. „HF-Stummschaltung anfordern“ fragt nach. Beides wird Rollen angeboten, die es dürfen. Verlassen Sie sich auf den HF-Zustand, nicht auf die Anforderung.",
      "Ist etwas simuliert, zeigt ein gelbes S in der oberen Leiste das an; Gedrückthalten oder Darüberfahren zeigt die Worte.",
    ],
    dashboard: [
      "Zustand des Senders, HF-Zustand, Stummschaltanforderung, Telemetrie und die ersten aktiven Alarme, die hier quittiert werden können; dann Zustand der Teilsysteme, Konfigurationsstand, nicht erfüllte Sendebedingungen und die Messwerttabelle.",
      "Zeitreferenz und Sperre „nur lokal“ erscheinen, wenn der Server sie sendet. Ohne Referenz kann eine Rolle, die scharfschalten darf, nach Bestätigung die Restzeit erneuern, nur für FM; nichts wird scharfgeschaltet oder gesendet.",
      "Ein Messwert, der ausbleibt, wird nach wenigen Sekunden als veraltet gezeigt, ein veralteter Zustand als unbekannt.",
    ],
    outputs: [
      "Alle Ausgänge auf einmal: die 8 UKW-Sender und die 4 DAB-Multiplexe, ob sie eingeschaltet sind, Frequenz oder Block, Name und bei einem Multiplex der Zustand seines Kettendienstes.",
      "Eine Rolle mit Konfigurationsrecht schaltet einen nach Bestätigung ein oder aus; das ist die Einstellung dieses Ausgangs, der Server wendet seine Regeln an. Nichts wird scharfgeschaltet oder gesendet.",
    ],
    broadcast: [
      "Ein Editor für DAB-Multiplexe: Ensemble, Unterkanäle mit Schutz und Bitrate, Dienste und Komponenten, die belegte Kapazität von 864 Einheiten und alle gefundenen Probleme. Die Sprache eines Dienstes wird aus allen Codes von ETSI TS 101 756 gewählt, mit Suche nach Name oder Code.",
      "Der Entwurf bleibt in diesem Browser. Sie können das JSON-Dokument öffnen und speichern und multiplex.conf speichern, wenn kein Problem vorliegt. Eine Rolle mit Konfigurationsrecht kann ihn nach einer Bestätigung auf den DAB-Kettendienst des Serverrechners anwenden: dort wird er geprüft, die Ausgänge halten kurz an, und läuft er nicht, kommt der vorige zurück; auch von Hand kann man zum vorigen zurück. Dafür muss der Server eingerichtet sein; nichts hier startet die Aussendung.",
      "Hat der Server Streaming-Sender, besteht die Seite aus zwei Teilen: Sender live und Multiplex-Datei. Der Live-Teil gehört den DAB+-Streaming-Sendern des Serverrechners: Internetradios mit Ersatz, Namen, Logo und Bitrate hinzufügen, ändern oder entfernen, Pegel, aktive Quelle und Alarme jedes Senders sehen und hier oder über den Tonausgang jenes Rechners anhören. Ändern erfordert eine Rolle mit Konfigurations- oder Verwaltungsrecht (Ingenieur oder Administrator). Der Server muss dafür eingerichtet sein; es gibt keinen Funkausgang und nichts wird gesendet. Jeder Sender hat ein Kästchen HE-AAC (SBR), ab Werk aus. Bis 48 kbit/s wird DAB+ immer mit SBR codiert; parametrisches Stereo (HE-AAC v2) wird nur genutzt, wenn es als Kanalmodus gewählt ist. Über 48 wählt bei Aus der Encoder (HE-AAC von 56 bis 80, AAC LC ab 88), bei Ein wird ab 88 SBR statt AAC LC genutzt. Geprüft ist es nur mit Software-Decodern, und das Kästchen ist ausgegraut, solange der Senderdienst es nicht anbietet. Angenommen werden nur Internetadressen: Eine Quelle aus dem eigenen Netz oder vom Serverrechner muss in der Konfiguration des Senderdienstes unter private_networks eingetragen sein, sonst bleibt der Sender stumm und meldet, dass die Adresse nicht erlaubt ist. Ein Sender kann seinen Ton vom eigenen Encoder nehmen (ZeroMQ, TCP oder UDP), und unter ETI- und EDI-Ausgänge werden ZeroMQ, Änderungen im Betrieb und weitere EDI-Ziele eingestellt und angewendet. Wenn der Senderdienst es anbietet, wird über den Sendern der allgemeine Lautheitsregler (SYNWAVE oder FFmpeg loudnorm) gewählt, jeder Sender kann seinen eigenen nennen, und bei den ETI- und EDI-Ausgängen wird das Schreiben in Dateien ein- oder ausgeschaltet (ab Werk aus).",
      "Die Live-Sender sind in Dienste, Unterkanäle, Ausgänge und Funktionen gegliedert. Ein Kapazitätsbalken zeigt den Anteil jedes Unterkanals und weist einen zu großen Multiplex mit der Überschreitung ab. Der Kanalmodus bietet nur, was Codec und Server annehmen; der Rest ist ausgegraut. Änderungen an Ensemble oder Reihenfolge und der Neustart eines laufenden Ausgangs werden erst bestätigt. Unter Funktionen lässt sich jeder Teil des Editors abschalten.",
      "In der Multiplexdatei schreibt „Netzeingänge und -ausgänge“ die chain.conf-Zeilen für ZeroMQ-Encoder-Eingänge, bis zu 16 weitere EDI-Ziele und Änderungen im Betrieb. Alles ist aus, bis es gewählt wird; dort nach Bestätigung anwenden oder die Zeilen von Hand übernehmen.",
    ],
    fm: [
      "Je Kanal, wie vom Server gemeldet: Frequenz, Eingangspegel und Spitzen, Verarbeitung, MPX-Spektrum, Pilot, Hub und RDS-Daten. Nur Anzeige.",
      "Ein fehlender Wert ist ein Strich, nie null; ausbleibende Werte werden als veraltet gezeigt. Dafür braucht es einen Server mit diesen Routen.",
    ],
    dab: [
      "Je Kanal, wie vom Server gemeldet: Ensemble, Dienste, Unterkanäle, Kapazität in CU, ETI, EDI, Zeitstempel und Fehlerzähler. Nur Anzeige.",
      "Die Karte der DAB-Kette (Software-Encoder und -Multiplexer des Serverrechners) erscheint nur, wenn der Server sie auslesen soll; davon ist nichts auf Sendung. Ein fehlender Wert ist ein Strich.",
      "Meldet die Kette sie, zeigt die Karte auch die Pegel eines ZeroMQ-Encoders, die weiteren EDI-Ziele mit ihren Zählern und die ohne Anhalten übernommenen Änderungen.",
    ],
    grid: [
      "Ein Wochenkalender mit Feiertagen und Terminen für Namen, Texte, Tonquelle, RDS und Ausgangspegel. Ab Werk ist er aus; eingeschaltet geht er den früheren Zeitplänen vor.",
      "Wählen Sie einen Block, um ihn zu ändern, oder das Plus eines Tages, um einen anzulegen. Erst Speichern und Bestätigen ändert etwas; das darf nur eine Rolle, die konfigurieren darf.",
    ],
    programme: [
      "Was gerade gilt und woher jedes Feld kommt (Dienstnamen, Texte, Audioquelle und Durchsagen), die nächsten Änderungen, das Wochenraster und die einmaligen Ereignisse.",
      "Eine Rolle, die das Programm ändern darf, kann es befristet oder bis zur Freigabe übersteuern; eine Rolle mit Konfigurationsrecht bearbeitet den Zeitplan, und der Server nennt die gefundenen Konflikte. Er startet nie die Aussendung. Der Server sendet das Programm noch an keinen Encoder.",
    ],
    processor: [
      "Der Audioprozessor jedes Programms, FM und DAB getrennt, eine Einheit je Kanal: Ein/Aus, Bypass, Voreinstellungen, Ein- und Ausgangsanzeigen, Lautheit, Verstärkung je Stufe, Spektrum sowie Hub und MPX-Leistung bei FM.",
      "Mithören und Pegel zeigt die Pegel an den Punkten Stream, Encoder und Prozessor, Eingang und Ausgang zusammen oder getrennt, und gibt jeweils einen Punkt in diesem Browser wieder, wenn das Mithören eingeschaltet ist (ab Werk aus). Ein Warnzeichen bedeutet, dass ein Punkt nicht an echtem Ton gemessen wird.",
      "Jede Einheit ist ab Werk ausgeschaltet. Änderungen brauchen das Recht für das Programm. Simulation: Die Einstellungen werden noch nicht an synwave-fm oder den Multiplexer gesendet.",
    ],
    rds: [
      "Die Werte, die der Encoder übernehmen würde, befristete Verkehrsdurchsagen und die RDS-Einstellungen in fünf Profilen (Basis, Mittel, Erweitert, Vollständig, RDS2), die jeder selbst wählt, mit Hilfe an jedem Feld und bewegter Empfängervorschau.",
      "Was Sie speichern dürfen, hängt von Ihrer Rolle ab; ein kleineres Profil löscht nichts. Namensmodi, wechselnde RadioTexte, Voreinstellungen, Zeitplan und Datenquellen sind abschaltbar. Der Server sendet diese Einstellungen an keinen Encoder, und sie wurden an keinem Empfänger geprüft.",
      "Notfallwarnung (EWS): ab Werk aus, auf dem Server und in diesem Browser. Beim Einschalten hier wird ein Technikercode festgelegt; das Auslösen verlangt den Code und eine Bestätigung. Die Rolle braucht das Recht „programme“, das ein Administrator standardmäßig nicht hat.",
      "Zusätzliche RDS2-Träger (Profil RDS2) und die TCP-Datenquelle: beide ab Werk aus. Kein Encoder übernimmt den RDS2-Plan.",
    ],
    profiles: [
      "Eine Konfigurationsänderung in Schritten: anlegen, laden, prüfen, vorbereiten und übernehmen oder abbrechen. Das Übernehmen fragt nach, zeigt, was es blockiert, und läuft nach einer Weile ab.",
      "Sie ändert nur Parameter und schaltet nie scharf und sendet nie. Benannte Profile sind noch nicht umgesetzt.",
    ],
    validation: ["Die Prüfung vor dem Betrieb: jede Bedingung von Sender und Server mit Ergebnis. Nur lesend; nichts wird scharfgeschaltet."],
    rf: [
      "Scharfschalten anfordern (auf die künstliche Antenne, sofern Sie nicht die Antenne wählen), Zusammenfassung und Frist lesen und die Aktivierung bestätigen.",
      "Jeder Befehl wird als angefordert, durch eine Messung bestätigt, nicht bestätigt oder abgelehnt angezeigt. Nötig sind eine Rolle, die scharfschalten oder senden darf, und ein Server mit eingeschaltetem Scharfschalten (standardmäßig aus). „Stopp“ steht in der Kopfzeile.",
      "Obergrenze des Ausgangspegels: Die Karte zeigt die gültige und ändert sie nach einer Bestätigung, nur bei ausgeschalteter HF und entschärft. Ändern braucht die Berechtigung level_ceiling (standardmäßig Administrator), und zum Scharfschalten muss eine gesetzt sein, sofern der Server nicht anders eingestellt ist. Mit Verbindung zum Supervisor gilt die des Supervisors. Es wird kein Pegel gemessen oder begrenzt.",
    ],
    analyzer: [
      "Was der HF-Analysator empfangen hat, wie der Server es weitergibt: Verbindung, DAB-Maskenalarm, Kanalwerte, Spektrum und Wasserfall sowie FM- und DAB-Werte. Er listet auch die gefundenen Signale auf und zeichnet Maximalwert, Mittelwert und bei DAB Konstellation und Echos.",
      "Pegel sind auf den Vollausschlag des Empfängers bezogen und unkalibriert: Sie sind keine Sendeleistung. Synthetische oder unbekannte Herkunft ist markiert, ein fehlender Wert ist ein Strich, alte Daten sind markiert. Der Analysator wird auf dem Server konfiguriert.",
      "Live-Spektrum: Der neueste Block und der Wasserfall folgen dem Analysator. Vergrößern (Tasten, Mausrad oder zwei Finger) und ziehen; Klicken setzt zwei Marker und zeigt ihre Differenz; Anhalten; Maximal- und Mittelwert beginnen auf Wunsch neu; Namen des UKW-Bands und der DAB-Blöcke; Export als PNG oder CSV. Abstimmung: Ingenieur, Administrator oder Wartungskonto ändern Frequenz, sichtbare Breite und Verstärkung des Empfängers; es ist nur Empfang.",
      "Masken, Sender und Grenzen: DAB- und FM-Spektrum werden mit ihren Masken gezeichnet, die empfangenen Sender (TII) mit Pegel und Verzögerung aufgelistet, und jede Grenze (Maske, MER, Echo, Frequenzhub, Pilot, Frequenz, erwartete Sender) hat ihren Schalter und löst eine Warnung aus. Bei synthetischem Signal lässt sich ein Testfehler zum Ausprobieren wählen. Nichts davon sendet oder verändert den Sender.",
    ],
    pa: [
      "Messwerte der Endstufe (Vorlauf- und Rücklaufleistung, Stehwellenverhältnis, Temperaturen und Lüfter) als Karten mit Qualität, einem Zeiger gegen die Grenzwerte und einer Kurve der seit dem Öffnen empfangenen Werte.",
      "Der Verlauf des Servers lässt sich zeichnen und als CSV exportieren (1 Stunde bis 7 Tage). Die Grenzwerte sind vorläufig und schützen nichts: Der Hardwareschutz ist unabhängig.",
    ],
    sync: ["Die Zeitreferenz, wie lange das Gerät ohne sie arbeiten darf und die Alarme dazu. Das Erneuern wird bestätigt und braucht Berechtigung."],
    power: [
      "Versorgungsspannungen, Ströme und Verbrauch als Karten mit Qualität, Zeigern und Kurven, mit Verlauf und CSV-Export des Servers.",
      "Mit einem an die Überwachung angeschlossenen Server werden zusätzlich Service-USB, Front-LEDs, Lüftertest, Lüfterstunden und Hinweise angezeigt; was die Überwachung nicht meldet, gilt als unbekannt.",
    ],
    network: ["Auffindbarkeit und Kopplung von Handys per QR (Administrator), Senderdienst, EDI-Ziele, Ausgabedateien, MQTT und der EDI-Empfang mit seinen Schaltern."],
    nodes: [
      "Die Module des Geräts: welche antworten, welche angemeldet sind und wie es jedem geht. Ein Administrator meldet genau das angezeigte Gerät an oder entfernt es, jeweils mit Bestätigung.",
      "Darunter die Netzwerk-Eingangsmodule: Das Zulassen (mit einer Rolle, die verwalten darf) erlaubt die Nutzung ihrer Datenströme, das Widerrufen beendet sie. Beides startet keine Aussendung.",
    ],
    alarms: [
      "Aktive und geschlossene Alarme. Quittieren löscht keinen Alarm; ein verriegelter wird nur nach Bestätigung gelöscht und nur, wenn der Server die Ursache als beseitigt erkennt.",
      "Außerdem: Browser-Benachrichtigungen (standardmäßig aus, nur bei geöffneter Seite, über HTTPS oder localhost), die Ereignisse seit Sitzungsbeginn und die Benachrichtigungskanäle des Servers. Die Kanäle werden am Gerät eingerichtet; ein Administrator kann einen Test senden.",
    ],
    settings: [
      "Alle Einstellungen aus dem Katalog des Servers und die Alarmgrenzen, mit Suche und Kanalwahl. Änderungen werden gemeinsam oder gar nicht übernommen, auf dem Stand, auf dem sie gemacht wurden.",
      "Eine Änderung, die nicht im laufenden Betrieb wirkt, verlangt eine Bestätigung, und die letzte lässt sich rückgängig machen. Was Ihre Rolle nicht ändern darf, ist gesperrt, ebenso was HF aus verlangt, solange das nicht bestätigt ist. Keine Einstellung schaltet HF ein.",
      "Ein Ausgangspegel über der lizenzierten Grenze wird abgewiesen, nicht gekappt: Die Ansicht nennt die Grenze und nichts wird angewendet.",
      "Für Administratoren enthält der Reiter Server alles, was der Server einstellen lässt, auch die Sitzungsdauer, mit Herkunft jedes Werts und ob ein Neustart nötig ist. Der Server lässt sich von hier oder aus der Wartung neu starten; Studio wartet, bis er wieder da ist, und bittet um erneute Anmeldung. Von einer Adresse, die ein Geheimnis enthalten kann, ist nur ein Teil zu sehen; sie wird nur gesendet, wenn Sie eine neue eingeben.",
    ],
    about: [
      "Versionen von Studio und Server, die vom Server gemeldeten Dienste, Autor, Lizenz und Quellcode.",
    ],
    maintenance: [
      "Für Administratoren: Serverinformationen, Protokoll, eine Diagnosedatei ohne Passwörter oder Schlüssel, Neustart (wenn der Server es erlaubt), Aktualisierungen und eine verschlüsselte Sicherung mit einer Kennwortphrase von mindestens 12 Zeichen. Eine Wiederherstellung beendet alle Sitzungen. Der Dienst des HF-Analysators des Rechners lässt sich nach Bestätigung ein- oder ausschalten. Eine Sicherungsdatei lässt sich prüfen, ohne sie wiederherzustellen.",
      "Aktualisierungen kommen von GitHub oder aus einem signierten Paket, werden zweimal bestätigt und lassen sich planen oder zurücknehmen; das Prüfen eines Pakets installiert nichts. Ein Servicebenutzer sieht nur die Aktualisierungen.",
    ],
    continuity: [
      "Die Angebote des Supervisors, nach einem Stromausfall fortzusetzen oder für ein anderes Gerät einzuspringen, mit Zustand, Grund und den Meldungen der beiden Geräte. Auf dem Server ab Werk ausgeschaltet.",
      "Dieser Bildschirm gibt keinen Befehl: Ein Angebot wird auf dem Sendebildschirm angenommen, wo man scharf schaltet, die Zusammenfassung liest und aktiviert.",
    ],
    recorder: [
      "Der Rekorder dessen, was auf Sendung geht: sein Zustand, Dateien und Marken eines Zeitraums im Zeitverlauf, eine Marke setzen, eine Kopie anfordern und, wenn die Rolle es erlaubt, Dateien herunterladen. Darunter die Aufzeichnungen des Flugschreibers, die man behalten oder herunterladen kann.",
      "Beides ist auf dem Server ab Werk ausgeschaltet. Was aufgezeichnet wird, stellt man am Rekorder selbst ein.",
    ],
    security: [
      "Ein Administrator sieht in einem Raster aus Aktionen und Rollen, was jede Rolle darf, und ändert es nach Bestätigung, wenn der Server das eingeschaltet hat; manche Rechte sind gesperrt.",
      "Ihr Passwort (mindestens 10 Zeichen) und die Bestätigung in zwei Schritten mit QR-Code und Wiederherstellungscodes; ein Token aus der Sicherheitsdatei hat hier kein Passwort.",
      "Ein Administrator verwaltet Benutzer und liest das Audit; die Rolle Auditor liest nur das Audit. „Kette prüfen“ fragt den Server, ob das Audit unversehrt ist: Es erkennt Änderungen, es verhindert nichts.",
    ],
    help: [
      "Diese Hilfe, Ansicht für Ansicht und mit Suche; jede Ansicht hat außerdem die Schaltfläche „Hilfe zu dieser Ansicht“. Am Ende stehen die Versionen von Studio und Server.",
    ],
  },
};

const fr: HelpTexts = {
  search: "Rechercher dans l'aide",
  noMatch: "Aucune aide ne correspond à la recherche.",
  forScreen: "Aide de cet écran",
  title_signin: "Connexion",
  title_header: "En-tête",
  topics: {
    signin: [
      "Connectez-vous avec votre nom d'utilisateur et votre mot de passe ; le code à usage unique, ou un code de récupération, est demandé quand la vérification en deux étapes est activée. Pour utiliser plutôt un jeton du fichier de sécurité du serveur, cochez « Se connecter avec un jeton ». Studio demande au serveur qui vous êtes et ne propose que ce que votre rôle permet ; le serveur vérifie de nouveau chaque ordre.",
      "« Se souvenir de moi » garde la session chiffrée dans ce navigateur jusqu'à la déconnexion. Il faut HTTPS ou localhost, et quiconque utilise le navigateur est alors connecté.",
    ],
    header: [
      "Toujours visibles : la liaison avec le serveur (en direct, interrogation toutes les 2 s ou pas de réponse), l'état de l'émetteur, la condition RF, la demande de coupure, le nombre d'alarmes critiques, votre utilisateur et rôle, le thème et la langue.",
      "« Arrêter » agit d'une seule pression sans confirmation et demande seulement de retirer la RF. « Demander la coupure RF » demande confirmation. Les deux sont proposés aux rôles autorisés. Fiez-vous à la condition RF, pas à la demande.",
      "Quand quelque chose est simulé, un S jaune dans la barre du haut le signale ; un appui prolongé ou le survol affiche les mots.",
    ],
    dashboard: [
      "L'état de l'émetteur, la condition RF, la demande de coupure, la télémesure et les premières alarmes actives, que l'on peut acquitter ici ; puis la santé des sous-systèmes, la génération de configuration, les conditions d'émission non remplies et le tableau des mesures.",
      "La référence de temps et le verrou « local seulement » apparaissent quand le serveur les envoie. Sans référence, un rôle qui peut armer peut renouveler le temps restant après confirmation, en FM seulement ; rien n'est armé ni émis.",
      "Une mesure qui cesse d'arriver est montrée comme ancienne après quelques secondes, et un état ancien comme inconnu.",
    ],
    outputs: [
      "Toutes les sorties à la fois : les 8 stations FM et les 4 multiplex DAB, si chacune est activée, sa fréquence ou son bloc, son nom et, pour un multiplex, l'état de son service de chaîne.",
      "Un rôle autorisé à configurer en active ou désactive une après confirmation ; c'est le réglage de cette sortie, le serveur applique donc ses règles. Rien n'est armé ni émis.",
    ],
    broadcast: [
      "Un éditeur de multiplex DAB : ensemble, sous-canaux avec leur protection et leur débit, services et composantes, la capacité utilisée sur 864 unités et tous les problèmes trouvés. La langue d'un service se choisit parmi tous les codes d'ETSI TS 101 756, avec recherche par nom ou code.",
      "Le brouillon reste dans ce navigateur. Vous pouvez ouvrir et enregistrer le document JSON, et enregistrer multiplex.conf quand il n'y a aucun problème. Un rôle autorisé à configurer peut l'appliquer, après confirmation, au service de la chaîne DAB de l'ordinateur du serveur : il y est vérifié, les sorties s'arrêtent un instant et le précédent revient s'il ne fonctionne pas ; on peut aussi revenir au précédent. Il faut un serveur réglé pour cela ; rien ici ne démarre l'émission.",
      "Si le serveur a des stations en streaming, la page a deux parties : Stations en direct et Fichier de multiplex. La partie en direct est celle des stations en streaming DAB+ de l'ordinateur du serveur : ajouter, modifier ou retirer des radios internet avec leur secours, leurs noms, leur logo et leur débit, voir le niveau de chacune, la source utilisée et les alarmes, et écouter ici ou par la sortie audio de cet ordinateur. Les modifier demande un rôle autorisé à configurer ou à administrer (ingénieur ou administrateur). Il faut un serveur réglé pour cela ; il n'y a aucune sortie radio et rien n'est émis. Chaque station a une case HE-AAC (SBR), décochée d'origine. À 48 kbit/s ou moins, le DAB+ est toujours codé avec SBR ; la stéréo paramétrique (HE-AAC v2) n'est utilisée que si elle est choisie comme mode des canaux. Au-dessus de 48, décochée laisse l'encodeur choisir (HE-AAC de 56 à 80, AAC LC à partir de 88) et cochée utilise le SBR au lieu de l'AAC LC à partir de 88. Il n'a été vérifié qu'avec des décodeurs logiciels, et la case est grisée tant que le service des stations ne la propose pas. Seules les adresses internet sont acceptées : une source de votre réseau ou de l'ordinateur du serveur doit être inscrite dans private_networks, dans la configuration du service des stations, sinon la station reste muette avec l'alarme d'adresse non autorisée. Une station peut prendre le son de votre propre encodeur (ZeroMQ, TCP ou UDP), et dans Sorties ETI et EDI on règle et applique ZeroMQ, les changements à chaud et d'autres destinations EDI. Si le service des stations le propose, l'égaliseur de sonie général (SYNWAVE ou loudnorm de FFmpeg) se choisit au-dessus des stations, chaque station peut avoir le sien, et dans les sorties ETI et EDI leur écriture dans des fichiers s'active ou se désactive (désactivée d'origine).",
      "Les stations en direct sont réparties en Services, Sous-canaux, Sorties et Fonctions. Une barre de capacité montre la part de chaque sous-canal et refuse un multiplex qui ne tient pas, en disant de combien. Le mode de canal ne propose que ce que le codec et le serveur acceptent ; le reste est grisé. Changer l'ensemble, l'ordre ou redémarrer une sortie en marche se confirme d'abord. Sous Fonctions, chaque partie de l'éditeur peut être désactivée.",
      "Dans le fichier de multiplex, « Entrées et sorties réseau » écrit les lignes de chain.conf pour les entrées d'encodeur ZeroMQ, jusqu'à 16 autres destinations EDI et les changements à chaud. Tout est désactivé tant qu'on ne le choisit pas ; on l'applique de là après confirmation, ou on copie les lignes à la main.",
    ],
    fm: [
      "Pour chaque canal, tel que le serveur le signale : fréquence, niveaux et crêtes d'entrée, traitement, spectre MPX, pilote, déviation et données RDS. Lecture seule.",
      "Une valeur absente est un tiret, jamais zéro ; et les valeurs qui cessent d'arriver sont montrées comme anciennes. Il faut un serveur disposant de ces routes.",
    ],
    dab: [
      "Pour chaque canal, tel que le serveur le signale : ensemble, services, sous-canaux, capacité en CU, ETI, EDI, horodatages et compteurs d'erreurs. Lecture seule.",
      "La fiche de la chaîne DAB (codeur et multiplexeur logiciels de l'ordinateur du serveur) n'apparaît que si le serveur est réglé pour la lire ; rien n'en est à l'antenne. Une valeur absente est un tiret.",
      "Quand la chaîne les signale, la carte montre aussi les niveaux d'un encodeur ZeroMQ, les autres destinations EDI avec leurs compteurs et les changements pris sans arrêt.",
    ],
    grid: [
      "Un seul calendrier hebdomadaire avec jours fériés et événements datés pour les noms, les textes, la source audio, le RDS et le niveau de sortie. Il est désactivé d'usine ; actif, il passe avant les anciens horaires.",
      "Choisissez une tranche pour la modifier, ou le plus d'un jour pour en ajouter une. Rien ne change avant l'enregistrement confirmé ; seul un rôle autorisé à configurer le peut.",
    ],
    programme: [
      "Ce qui est en vigueur et d'où vient chaque champ (noms de service, textes, source audio et annonces), les prochains changements, la grille hebdomadaire et les événements ponctuels.",
      "Un rôle qui peut modifier la programmation peut la forcer pour une durée ou jusqu'à libération ; un rôle qui peut configurer modifie la grille, et le serveur liste les conflits trouvés. Elle ne démarre jamais l'émission. Le serveur n'envoie pas encore la programmation à un codeur.",
    ],
    processor: [
      "Le processeur audio de chaque programme, FM et DAB séparément, une unité par canal : marche, contournement, préréglages, vumètres d'entrée et de sortie, sonie, gain de chaque étage, spectre et, en FM, excursion et puissance MPX.",
      "Écoute et niveaux montre les niveaux aux points flux, encodeur et processeur, entrée et sortie ensemble ou séparément, et lit un point à la fois dans ce navigateur quand l'écoute est activée (désactivée d'origine). Un signe d'avertissement indique qu'un point n'est pas mesuré sur un son réel.",
      "Chaque unité est à l'arrêt en sortie d'usine. Modifier demande le droit sur le programme. Simulation : les réglages ne sont pas encore envoyés à synwave-fm ni au multiplexeur.",
    ],
    rds: [
      "Les valeurs que le codeur prendrait, les annonces de circulation à durée limitée et les réglages RDS en cinq profils (basique, intermédiaire, avancé, complet, RDS2) choisis par chacun, avec une aide à chaque champ et un aperçu animé du récepteur.",
      "Ce que vous pouvez enregistrer dépend de votre rôle ; un profil plus bas n'efface rien. Modes du nom, RadioText en alternance, préréglages, grille horaire et sources de données peuvent être désactivés. Le serveur n'envoie pas ces réglages à un codeur et ils n'ont été vérifiés sur aucun récepteur.",
      "Alerte d'urgence (EWS) : désactivée d'origine, sur le serveur et dans ce navigateur. L'activer ici définit un code technicien ; la lancer demande ce code et une confirmation. Le rôle a besoin de la permission « programme », qu'un administrateur n'a pas par défaut.",
      "Porteuses RDS2 supplémentaires (profil RDS2) et source de données TCP : désactivées d'origine. Aucun codeur ne prend le plan RDS2.",
    ],
    profiles: [
      "Un changement de configuration par étapes : créer, charger, valider, préparer et appliquer, ou abandonner. L'application demande confirmation, montre ce qui la bloque et expire au bout d'un moment.",
      "Il ne change que des paramètres ; il n'arme ni n'émet jamais. Les profils nommés ne sont pas encore réalisés.",
    ],
    validation: ["Le contrôle avant la mise en service : chaque condition de l'émetteur et du serveur avec son résultat. Lecture seule ; rien n'est armé."],
    rf: [
      "Demandez l'armement (vers la charge fictive sauf si vous choisissez l'antenne), lisez le résumé et son délai, puis confirmez l'activation.",
      "Chaque ordre est montré comme demandé, confirmé par une mesure, non confirmé ou refusé. Il faut un rôle qui peut armer ou émettre et un serveur dont l'armement est activé (désactivé par défaut). « Arrêter » est dans l'en-tête.",
      "Plafond du niveau de sortie : la carte montre celui en vigueur et le change après une confirmation, seulement avec la RF coupée et désarmé. Le changer demande la permission level_ceiling (administrateur par défaut), et l'armement en demande un, sauf si le serveur est réglé autrement. Avec la liaison au superviseur, c'est celui du superviseur. Aucun niveau n'est mesuré ni limité.",
    ],
    analyzer: [
      "Ce que l'analyseur RF a reçu, tel que le serveur le transmet : liaison, alarme de gabarit DAB, valeurs du canal, spectre et cascade, et valeurs FM et DAB. Il liste aussi les signaux trouvés et trace le maintien du maximum, la moyenne et, pour le DAB, la constellation et les échos.",
      "Les niveaux sont relatifs à la pleine échelle du récepteur et non étalonnés : ce n'est pas la puissance émise. Une origine synthétique ou inconnue est marquée, une valeur absente est un tiret et les données anciennes sont marquées. L'analyseur se configure sur le serveur.",
      "Spectre en direct : le dernier bloc et la cascade suivent l'analyseur. Zoomez (boutons, molette ou deux doigts) et faites glisser ; cliquez pour placer deux marqueurs et lire leur écart ; pause ; maximum et moyenne relancés à la demande ; noms de la bande FM et des blocs DAB ; export en PNG ou CSV. Accord : l'ingénieur, l'administrateur ou le compte de maintenance change la fréquence, la largeur vue et le gain du récepteur ; c'est de la réception seule.",
      "Gabarits, émetteurs et limites : les spectres DAB et FM sont tracés face à leurs gabarits, les émetteurs reçus (TII) sont listés avec niveau et retard, et chaque limite (gabarit, MER, écho, excursion, pilote, fréquence, émetteurs attendus) a son interrupteur et déclenche un avertissement. Avec un signal synthétique, un défaut d'essai permet de les essayer. Rien de cela n'émet ni ne modifie l'émetteur.",
    ],
    pa: [
      "Les mesures de l'amplificateur de puissance (puissance directe et réfléchie, rapport d'ondes stationnaires, températures et ventilateurs) en fiches avec leur qualité, un indicateur face aux limites et une courbe des valeurs reçues depuis l'ouverture de la page.",
      "L'historique conservé par le serveur peut être tracé et exporté en CSV (de 1 heure à 7 jours). Les limites sont provisoires et ne protègent rien : la protection matérielle est indépendante.",
    ],
    sync: ["La référence de temps, la durée de fonctionnement permise sans elle et ses alarmes. Renouveler cette durée se confirme et demande un droit."],
    power: [
      "Les tensions d'alimentation, courants et consommations en fiches avec leur qualité, indicateurs et courbes, avec l'historique et l'export CSV du serveur.",
      "Avec un serveur relié au superviseur s'affichent aussi l'USB de service, les voyants de façade, le test des ventilateurs, leurs heures et les avis ; ce que le superviseur ne dit pas est montré comme inconnu.",
    ],
    network: ["Découverte et appairage des téléphones par QR (administrateur), service des stations, destinations EDI, fichiers de sortie, MQTT et la réception EDI avec ses réglages."],
    nodes: [
      "Les modules de l'appareil : lesquels répondent, lesquels sont inscrits et comment va chacun. Un administrateur inscrit exactement l'unité montrée, ou la retire, avec confirmation à chaque fois.",
      "En dessous, les modules d'entrée réseau : en autoriser un (avec un rôle qui peut administrer) permet d'utiliser ses flux ; le révoquer l'arrête. Aucune des deux actions ne démarre l'émission.",
    ],
    alarms: [
      "Alarmes actives et closes. Acquitter n'efface pas une alarme ; une alarme verrouillée n'est effacée qu'après confirmation et seulement si le serveur constate que sa cause a disparu.",
      "Aussi : notifications du navigateur (désactivées par défaut, seulement page ouverte, en HTTPS ou localhost), les événements depuis le début de la session et les canaux d'avis du serveur. Les canaux se règlent sur l'appareil ; un administrateur peut envoyer un essai.",
    ],
    settings: [
      "Tous les réglages du catalogue du serveur et les limites d'alarme, avec recherche et choix du canal. Les changements s'appliquent ensemble ou pas du tout, sur la version sur laquelle ils ont été faits.",
      "Un changement qui ne se fait pas à chaud demande confirmation et le dernier peut être annulé. Ce que votre rôle ne peut pas modifier est verrouillé, comme ce qui exige la RF coupée tant que ce n'est pas confirmé. Aucun réglage n'allume la RF.",
      "Un niveau de sortie au-dessus de la limite autorisée est refusé, pas écrêté : l'écran indique la limite et rien n'est appliqué.",
      "Pour un administrateur, l'onglet Serveur réunit tout ce que le serveur permet de régler, dont la durée de la session, avec l'origine de chaque valeur et le besoin de redémarrer. Le serveur peut être redémarré d'ici ou depuis Maintenance ; Studio attend son retour et demande de se reconnecter. D'une adresse pouvant contenir un secret, seule une partie s'affiche ; elle n'est envoyée que si vous en saisissez une nouvelle.",
    ],
    about: [
      "Versions de Studio et du serveur, services déclarés par le serveur, auteur, licence et code source.",
    ],
    maintenance: [
      "Pour un administrateur : informations du serveur, journal, un fichier de diagnostic sans mots de passe ni clés, redémarrage (si le serveur le permet), mises à jour et sauvegarde chiffrée avec une phrase secrète d'au moins 12 caractères. Restaurer met fin à toutes les sessions. Le service de l'analyseur RF de la machine peut être mis en marche ou arrêté, avec confirmation. Une sauvegarde peut être vérifiée sans la restaurer.",
      "Les mises à jour viennent de GitHub ou d'un paquet signé, sont confirmées deux fois et peuvent être programmées ou annulées ; vérifier un paquet n'installe rien. Un utilisateur de service ne voit que les mises à jour.",
    ],
    continuity: [
      "Les offres du superviseur pour reprendre après une coupure de courant ou relayer un autre appareil, avec leur état, leur raison et ce que les deux appareils se disent. Désactivé par défaut sur le serveur.",
      "Cet écran ne donne aucun ordre : une offre s'accepte sur l'écran d'émission, où l'on arme, lit le résumé et active.",
    ],
    recorder: [
      "L'enregistreur de ce qui passe à l'antenne : son état, les fichiers et repères d'une période dessinés dans le temps, l'ajout d'un repère, la demande d'une copie et le téléchargement des fichiers si le rôle le permet. En dessous, les captures de la boîte noire, à conserver ou télécharger.",
      "Les deux sont désactivés par défaut sur le serveur. Ce qui est enregistré se règle sur l'enregistreur lui-même.",
    ],
    security: [
      "Un administrateur voit ce que chaque rôle peut faire dans une grille d'actions et de rôles et, si le serveur l'autorise, le modifie après confirmation ; certains droits sont verrouillés.",
      "Votre mot de passe (10 caractères au minimum) et la vérification en deux étapes avec code QR et codes de récupération ; un jeton du fichier de sécurité n'a pas de mot de passe ici.",
      "Un administrateur gère les utilisateurs et lit l'audit ; le rôle auditeur ne lit que l'audit. « Vérifier la chaîne » demande au serveur si l'audit est intact : cela détecte les changements, cela n'empêche rien.",
    ],
    help: [
      "Cette aide, écran par écran et avec recherche ; chaque écran a aussi le bouton « Aide de cet écran ». À la fin, les versions de Studio et du serveur.",
    ],
  },
};

const it: HelpTexts = {
  search: "Cerca nella guida",
  noMatch: "Nessuna guida corrisponde alla ricerca.",
  forScreen: "Guida di questa schermata",
  title_signin: "Accesso",
  title_header: "Intestazione",
  topics: {
    signin: [
      "Accedere con nome utente e password; il codice monouso, o un codice di recupero, viene chiesto quando la verifica in due passaggi è attiva. Per usare invece un token del file di sicurezza del server, selezionare «Accedi con un token». Studio chiede al server chi è l'utente e offre solo ciò che il suo ruolo può fare; il server ricontrolla ogni ordine.",
      "«Ricordami» conserva la sessione cifrata in questo browser fino all'uscita. Richiede HTTPS o localhost, e chiunque usi il browser risulta poi collegato.",
    ],
    header: [
      "Sempre visibili: il collegamento con il server (in diretta, richiesta ogni 2 s o nessuna risposta), lo stato del trasmettitore, la condizione RF, la richiesta di silenziamento, il numero di allarmi critici, utente e ruolo, il tema e la lingua.",
      "«Ferma» agisce con un solo tocco senza conferma e chiede solo di togliere la RF. «Richiedi silenziamento RF» chiede conferma. Entrambi sono offerti ai ruoli che possono usarli. Fidarsi della condizione RF, non della richiesta.",
      "Quando qualcosa è simulato, una S gialla nella barra in alto lo segnala; tenendo premuto o passando il puntatore compaiono le parole.",
    ],
    dashboard: [
      "Stato del trasmettitore, condizione RF, richiesta di silenziamento, telemetria e i primi allarmi attivi, di cui si può prendere visione qui; poi salute dei sottosistemi, generazione della configurazione, condizioni di trasmissione non soddisfatte e la tabella delle letture.",
      "Il riferimento di tempo e il blocco «solo locale» compaiono quando il server li invia. Senza riferimento, un ruolo che può armare può rinnovare il tempo residuo dopo conferma, solo per FM; non arma né trasmette nulla.",
      "Una lettura che smette di arrivare è mostrata come vecchia dopo pochi secondi, e uno stato vecchio come sconosciuto.",
    ],
    outputs: [
      "Tutte le uscite insieme: le 8 stazioni FM e i 4 multiplex DAB, se ciascuna è attiva, frequenza o blocco, nome e, per un multiplex, lo stato del suo servizio di catena.",
      "Un ruolo che può configurare ne attiva o disattiva una dopo conferma; è l'impostazione di quell'uscita, quindi il server applica le sue regole. Nulla viene armato o trasmesso.",
    ],
    broadcast: [
      "Un editor di multiplex DAB: ensemble, sottocanali con protezione e bit rate, servizi e componenti, la capacità usata su 864 unità e tutti i problemi trovati. La lingua di un servizio si sceglie tra tutti i codici di ETSI TS 101 756, con ricerca per nome o codice.",
      "La bozza resta in questo browser. Si può aprire e salvare il documento JSON, e salvare multiplex.conf quando non ci sono problemi. Un ruolo che può configurare può applicarlo, dopo una conferma, al servizio della catena DAB del computer del server: lì viene controllato, le uscite si fermano un momento e torna il precedente se non funziona; si può anche tornare al precedente. Serve un server predisposto; qui nulla avvia la trasmissione.",
      "Se il server ha stazioni in streaming, la pagina ha due parti: Stazioni in diretta e File di multiplex. La parte in diretta è quella delle stazioni in streaming DAB+ del computer del server: aggiungere, cambiare o togliere radio via internet con riserva, nomi, logo e bit rate, vedere il livello di ciascuna, la fonte in uso e gli allarmi, e ascoltare qui o dall'uscita audio di quel computer. Cambiarle richiede un ruolo che possa configurare o amministrare (ingegnere o amministratore). Serve un server configurato; non c'è uscita radio e non si trasmette nulla. Ogni stazione ha una casella HE-AAC (SBR), spenta di fabbrica. A 48 kbit/s o meno DAB+ è sempre codificato con SBR; lo stereo parametrico (HE-AAC v2) si usa solo se scelto come modo dei canali. Sopra 48, spenta sceglie il codificatore (HE-AAC da 56 a 80, AAC LC da 88) e accesa usa l'SBR invece dell'AAC LC da 88. È stato verificato solo con decodificatori software, e la casella è disattivata finché il servizio delle stazioni non la offre. Si accettano solo indirizzi internet: una sorgente della propria rete o del computer del server va indicata in private_networks nella configurazione del servizio delle stazioni, altrimenti la stazione resta muta con l'allarme di indirizzo non consentito. Una stazione può prendere l'audio dal proprio codificatore (ZeroMQ, TCP o UDP), e in Uscite ETI ed EDI si impostano e applicano ZeroMQ, le modifiche a caldo e altre destinazioni EDI. Se il servizio delle stazioni lo offre, sopra le stazioni si sceglie il livellatore generale (SYNWAVE o loudnorm di FFmpeg), ogni stazione può sceglierne uno proprio e nelle uscite ETI ed EDI si attiva o disattiva la scrittura su file (spenta di fabbrica).",
      "Le emittenti dal vivo sono divise in Servizi, Sottocanali, Uscite e Funzioni. Una barra di capacità mostra la parte di ogni sottocanale e rifiuta un multiplex che non ci sta, dicendo di quanto. Il modo di canale offre solo ciò che codec e server accettano; il resto è disattivato. Cambiare l'insieme, l'ordine o riavviare un'uscita attiva si conferma prima. In Funzioni si può spegnere ogni parte dell'editor.",
      "Nel file del multiplex, «Ingressi e uscite di rete» scrive le righe di chain.conf per ingressi di codificatore ZeroMQ, fino a 16 altre destinazioni EDI e modifiche a caldo. È tutto spento finché non lo si sceglie; si applica da lì dopo conferma, oppure si copiano le righe a mano.",
    ],
    fm: [
      "Per ogni canale, come lo riferisce il server: frequenza, livelli e picchi d'ingresso, elaborazione, spettro MPX, pilota, deviazione e dati RDS. Sola lettura.",
      "Un valore mancante è un trattino, mai zero; le cifre che smettono di arrivare sono mostrate come vecchie. Serve un server con queste rotte.",
    ],
    dab: [
      "Per ogni canale, come lo riferisce il server: ensemble, servizi, sottocanali, capacità in CU, ETI, EDI, marche temporali e contatori di errori. Sola lettura.",
      "La scheda della catena DAB (codificatore e multiplatore software del computer del server) compare solo se il server è impostato per leggerla; nulla di essa è in onda. Un valore mancante è un trattino.",
      "Quando la catena li comunica, la scheda mostra anche i livelli di un codificatore ZeroMQ, le altre destinazioni EDI con i contatori e le modifiche accettate senza fermare.",
    ],
    grid: [
      "Un solo calendario settimanale con festivi ed eventi con data per nomi, testi, sorgente audio, RDS e livello di uscita. Di fabbrica è spento; acceso, precede gli orari di prima.",
      "Scelga un blocco per modificarlo, o il più di un giorno per aggiungerne uno. Nulla cambia finché non salva e conferma; può farlo solo un ruolo che può configurare.",
    ],
    programme: [
      "Ciò che è in vigore e da dove viene ogni campo (nomi del servizio, testi, sorgente audio e annunci), i prossimi cambi, la griglia settimanale e gli eventi singoli.",
      "Un ruolo che può cambiare il palinsesto può forzarlo per un tempo o fino al rilascio; un ruolo che può configurare modifica l'orario, e il server elenca i conflitti trovati. Non avvia mai la trasmissione. Il server non invia ancora il palinsesto a un codificatore.",
    ],
    processor: [
      "Il processore audio di ogni programma, FM e DAB separati, un'unità per canale: accensione, bypass, preimpostazioni, indicatori di ingresso e uscita, sonorità, guadagno di ogni stadio, spettro e, in FM, deviazione e potenza MPX.",
      "Ascolto e indicatori mostra i livelli nei punti flusso, codificatore e processore, ingresso e uscita insieme o separati, e riproduce un punto alla volta in questo browser quando l'ascolto è acceso (spento in fabbrica). Un segnale di avviso indica che un punto non è misurato da audio reale.",
      "Ogni unità è spenta di fabbrica. Modificare richiede il permesso sul programma. Simulazione: le impostazioni non vengono ancora inviate a synwave-fm né al multiplexer.",
    ],
    rds: [
      "I valori che il codificatore prenderebbe, gli annunci sul traffico a tempo e le impostazioni RDS in cinque profili (base, intermedio, avanzato, completo, RDS2) scelti da ciascuno, con aiuto a ogni campo e anteprima animata del ricevitore.",
      "Cosa si può salvare dipende dal ruolo; un profilo inferiore non cancella nulla. Modi del nome, RadioText a turni, preset, palinsesto e fonti di dati si possono disattivare. Il server non invia queste impostazioni a un codificatore e non sono state verificate su alcun ricevitore.",
      "Avviso di emergenza (EWS): spento di fabbrica, sul server e in questo browser. Attivandolo qui si imposta un codice tecnico; per lanciarlo servono il codice e una conferma. Il ruolo richiede il permesso «programme», che un amministratore non ha per impostazione predefinita.",
      "Portanti RDS2 aggiuntive (profilo RDS2) e fonte di dati TCP: entrambe spente di fabbrica. Nessun codificatore accetta il piano RDS2.",
    ],
    profiles: [
      "Una modifica della configurazione per passi: creare, caricare, convalidare, preparare e applicare, oppure annullare. L'applicazione chiede conferma, mostra cosa la blocca e scade dopo un po'.",
      "Cambia solo parametri; non arma né trasmette mai. I profili con nome non sono ancora realizzati.",
    ],
    validation: ["Il controllo prima di mettere al lavoro l'apparato: ogni condizione del trasmettitore e del server con l'esito. Solo lettura; non arma nulla."],
    rf: [
      "Richiedere l'armamento (verso il carico fittizio se non si sceglie l'antenna), leggere il riepilogo e la sua scadenza, poi confermare l'attivazione.",
      "Ogni ordine è mostrato come richiesto, confermato da una lettura, non confermato o rifiutato. Serve un ruolo che possa armare o trasmettere e un server con l'armamento attivato (spento in origine). «Ferma» è nell'intestazione.",
      "Limite massimo del livello di uscita: la scheda mostra quello in vigore e lo cambia dopo una conferma, solo con la RF spenta e disarmato. Cambiarlo richiede il permesso level_ceiling (amministratore in origine), e per armare ne serve uno, salvo diversa impostazione del server. Con il collegamento al supervisore è quello del supervisore. Nessun livello viene misurato o limitato.",
    ],
    analyzer: [
      "Quanto ricevuto dall'analizzatore RF, come lo passa il server: collegamento, allarme di maschera DAB, cifre del canale, spettro e cascata, e cifre FM e DAB. Elenca anche i segnali trovati e disegna la tenuta del massimo, la media e, per il DAB, la costellazione e gli echi.",
      "I livelli sono relativi al fondo scala del ricevitore e non calibrati: non sono potenza trasmessa. Un'origine sintetica o sconosciuta è segnata, un valore mancante è un trattino e i dati vecchi sono segnati. L'analizzatore si configura sul server.",
      "Spettro in diretta: l'ultimo blocco e la cascata seguono l'analizzatore. Ingrandisca (pulsanti, rotellina o due dita) e trascini; un clic mette due marcatori e ne mostra la differenza; pausa; massimo e media riavviati a richiesta; nomi della banda FM e dei blocchi DAB; esportazione in PNG o CSV. Sintonia: l'ingegnere, l'amministratore o l'account di manutenzione cambia la frequenza, l'ampiezza visibile e il guadagno del ricevitore; è solo ricezione.",
      "Maschere, trasmettitori e limiti: gli spettri DAB e FM sono disegnati rispetto alle loro maschere, i trasmettitori ricevuti (TII) sono elencati con livello e ritardo, e ogni limite (maschera, MER, eco, deviazione, pilota, frequenza, trasmettitori attesi) ha il suo interruttore e genera un avviso. Con un segnale sintetico si può scegliere un guasto di prova per provarli. Nulla di questo trasmette o modifica il trasmettitore.",
    ],
    pa: [
      "Letture dell'amplificatore di potenza (potenza diretta e riflessa, rapporto d'onda stazionaria, temperature e ventole) in schede con la loro qualità, un indicatore rispetto ai limiti e un grafico di quanto arrivato dall'apertura della pagina.",
      "Lo storico del server si può disegnare ed esportare in CSV (da 1 ora a 7 giorni). I limiti sono provvisori e non proteggono nulla: la protezione hardware è indipendente.",
    ],
    sync: ["Il riferimento di tempo, quanto l'apparato può lavorare senza e i relativi allarmi. Il rinnovo si conferma e richiede il permesso."],
    power: [
      "Tensioni di alimentazione, correnti e consumi in schede con la loro qualità, indicatori e grafici, con lo storico e l'esportazione CSV del server.",
      "Con un server collegato al supervisore mostra anche l'USB di servizio, i LED frontali, la prova delle ventole, le loro ore e gli avvisi; ciò che il supervisore non dice è mostrato come sconosciuto.",
    ],
    network: ["Visibilità e abbinamento dei telefoni con QR (amministratore), servizio stazioni, destinazioni EDI, file di uscita, MQTT e la ricezione EDI con i suoi interruttori."],
    nodes: [
      "I moduli dell'apparato: quali rispondono, quali sono registrati e come sta ciascuno. Un amministratore registra esattamente l'unità mostrata, o la rimuove, sempre con conferma.",
      "Sotto, i moduli di ingresso di rete: autorizzarne uno (con un ruolo che può amministrare) consente di usarne i flussi; revocarlo li ferma. Nessuna delle due azioni avvia la trasmissione.",
    ],
    alarms: [
      "Allarmi attivi e chiusi. La presa visione non cancella un allarme; uno memorizzato si cancella solo dopo conferma e solo se il server constata che la causa è sparita.",
      "Inoltre: notifiche del browser (spente in origine, solo con la pagina aperta, con HTTPS o localhost), gli eventi dall'inizio della sessione e i canali di avviso del server. I canali si impostano sull'apparato; un amministratore può inviare una prova.",
    ],
    settings: [
      "Tutte le impostazioni del catalogo del server e i limiti di allarme, con ricerca e scelta del canale. Le modifiche si applicano insieme o per nulla, sulla versione su cui sono state fatte.",
      "Una modifica non applicabile a caldo chiede conferma e l'ultima si può annullare. Ciò che il ruolo non può cambiare è bloccato, come ciò che richiede la RF spenta finché non è confermato. Nessuna impostazione accende la RF.",
      "Un livello di uscita oltre il limite della licenza viene rifiutato, non tagliato: la schermata indica il limite e non si applica nulla.",
      "Per un amministratore la scheda Server raccoglie tutto ciò che il server consente di impostare, compresa la durata della sessione, con l'origine di ogni valore e se serve un riavvio. Il server si può riavviare da qui o da Manutenzione; Studio attende che torni e chiede di rientrare. Di un indirizzo che può contenere un segreto si vede solo una parte; viene inviato solo se ne scrivi uno nuovo.",
    ],
    about: [
      "Versioni di Studio e del server, servizi dichiarati dal server, autore, licenza e codice sorgente.",
    ],
    maintenance: [
      "Per un amministratore: informazioni del server, registro, un file di diagnostica senza password né chiavi, riavvio (se il server lo consente), aggiornamenti e una copia cifrata con una frase segreta di almeno 12 caratteri. Il ripristino chiude tutte le sessioni. Il servizio dell'analizzatore RF del computer si può accendere o spegnere, con conferma. Una copia si può controllare senza ripristinarla.",
      "Gli aggiornamenti vengono da GitHub o da un pacchetto firmato, si confermano due volte e si possono programmare o annullare; il controllo di un pacchetto non installa nulla. Un utente di servizio vede solo gli aggiornamenti.",
    ],
    continuity: [
      "Le proposte del supervisore di riprendere dopo un'interruzione di corrente o di sostituire un altro apparato, con stato, motivo e ciò che i due apparati si dicono. Disattivato di fabbrica sul server.",
      "Questa schermata non dà ordini: una proposta si accetta nella schermata di emissione, dove si arma, si legge il riepilogo e si attiva.",
    ],
    recorder: [
      "Il registratore di ciò che va in onda: il suo stato, i file e i segni di un periodo disegnati nel tempo, l'aggiunta di un segno, la richiesta di una copia e lo scaricamento dei file se il ruolo lo consente. Sotto, le catture della scatola nera, da conservare o scaricare.",
      "Entrambi sono disattivati di fabbrica sul server. Che cosa registrare si imposta sul registratore stesso.",
    ],
    security: [
      "Un amministratore vede che cosa può fare ogni ruolo in una griglia di azioni e ruoli e, se il server lo ha attivato, lo cambia dopo conferma; alcuni permessi sono bloccati.",
      "La propria password (almeno 10 caratteri) e la verifica in due passaggi con codice QR e codici di recupero; un token del file di sicurezza qui non ha password.",
      "Un amministratore gestisce gli utenti e legge l'audit; il ruolo auditor legge solo l'audit. «Controlla la catena» chiede al server se l'audit è integro: rileva le modifiche, non ferma nulla.",
    ],
    help: [
      "Questa guida, schermata per schermata e con ricerca; ogni schermata ha anche il pulsante «Guida di questa schermata». In fondo, le versioni di Studio e del server.",
    ],
  },
};

const ja: HelpTexts = {
  search: "ヘルプを検索",
  noMatch: "検索に一致するヘルプはありません。",
  forScreen: "この画面のヘルプ",
  title_signin: "サインイン",
  title_header: "ヘッダー",
  topics: {
    signin: [
      "ユーザー名とパスワードでサインインします。二段階認証が有効な場合はワンタイムコードか回復コードを求められます。代わりにサーバーのセキュリティファイルのトークンを使う場合は「トークンでサインイン」にチェックを入れます。Studio はあなたの身元をサーバーに確認し、役割で許される操作だけを提示します。サーバーはすべての命令を改めて確認します。",
      "「ログイン状態を保持」はサインアウトするまでセッションを暗号化してこのブラウザーに保存します。HTTPS か localhost が必要で、このブラウザーを使う人は誰でもサインインした状態になります。",
    ],
    header: [
      "常に表示されるもの：サーバーとの接続（ライブ、2 秒ごとの問い合わせ、応答なし）、送信機の状態、RF の状態、ミュート要求、重大アラームの件数、ユーザーと役割、テーマと言語。",
      "「停止」は確認なしの 1 回の操作で、RF を止めるよう求めるだけです。「RF ミュートを要求」は確認を求めます。どちらも使える役割にだけ表示されます。要求ではなく RF の状態を信頼してください。",
      "シミュレーションがある場合は、上部バーの黄色い S で示されます。長押しするかポインターを重ねると文言が表示されます。",
    ],
    dashboard: [
      "送信機の状態、RF の状態、ミュート要求、テレメトリと、ここで確認できる有効なアラーム。続いて各サブシステムの状態、設定の世代、満たされていない送信条件、測定値の表です。",
      "時刻基準と「ローカル限定」ロックは、サーバーが送る場合に表示されます。基準がない場合、アーム可能な役割は確認のうえ残り時間を更新できます（FM のみ）。アームも送信もされません。",
      "届かなくなった測定値は数秒後に古いと表示され、古い状態は不明になります。",
    ],
    outputs: [
      "すべての出力を一覧します。FM 8 局と DAB マルチプレックス 4 系統のオン/オフ、周波数またはブロック、名前、マルチプレックスはチェーンサービスの状態を表示します。",
      "設定権限のある役割は、確認のうえ出力をオン/オフできます。これはその出力の設定なので、サーバーの規則が適用されます。送信準備も送信もしません。",
    ],
    broadcast: [
      "DAB 多重の編集画面です。アンサンブル、保護とビットレートを持つサブチャンネル、サービスとコンポーネント、864 ユニットに対する使用容量、見つかった問題を表示します。サービスの言語は ETSI TS 101 756 の全コードから、名前またはコードで検索して選びます。",
      "下書きはこのブラウザーに残ります。JSON 文書を開いて保存でき、問題がないときは multiplex.conf も保存できます。設定権限のある役割は、確認のうえサーバー機の DAB チェーンサービスに適用できます。内容はそこで確認され、出力は一時的に止まり、動かなければ前の設定に戻ります。手動で前の設定に戻すこともできます。サーバー側の設定が必要です。ここから送信は始まりません。",
      "サーバーに放送局がある場合、このページは「放送局（ライブ）」と「多重ファイル」の二つに分かれます。ライブ側はサーバーのコンピューターの DAB+ ストリーミング局があります。予備、名前、ロゴ、ビットレートを含むインターネットラジオの追加・変更・削除、各局のレベル、使用中の音源、アラームの確認ができ、ここまたはサーバーの音声出力で試聴できます。変更には設定または管理ができる役割（エンジニアまたは管理者）が必要です。対応するサーバー設定が必要です。無線出力はなく、何も送信されません。局ごとに HE-AAC（SBR）のチェックボックスがあり、初期状態はオフです。48 kbit/s 以下の DAB+ は常に SBR で符号化し、パラメトリックステレオ（HE-AAC v2）はチャンネルモードで選んだ場合にだけ使います。48 を超える場合、オフではエンコーダーが選び（56～80 は HE-AAC、88 以上は AAC LC）、オンでは 88 以上で AAC LC の代わりに SBR を使います。ソフトウェアのデコーダーでのみ確認しており、局サービスが対応していない間はチェックボックスを選べません。受け付けるのはインターネットのアドレスだけです。自分のネットワークやサーバーのコンピューターの音源は、局サービスの設定の private_networks に指定する必要があります。指定がないと、その局は無音のまま「許可されていないアドレス」の警報を出します。局の音声は自前のエンコーダー（ZeroMQ、TCP、UDP）からも取り込めます。「ETI と EDI の出力」では ZeroMQ、稼働中の変更、追加の EDI 送信先を設定して適用します。局サービスが対応している場合、局の一覧の上で全体のラウドネス調整方式（SYNWAVE または FFmpeg loudnorm）を選び、局ごとに別の方式も指定でき、ETI・EDI 出力ではファイルへの書き出しを切り替えられます（初期状態は無効）。",
      "ライブ局の画面はサービス、サブチャンネル、出力、機能に分かれています。容量バーは各サブチャンネルの割合を示し、収まらないマルチプレックスは超過量を示して拒否します。チャンネルモードはコーデックとサーバーが受け付けるものだけを選べ、他はグレー表示です。アンサンブルや順序の変更、稼働中の出力の再起動は先に確認します。「機能」でエディターの各部分を無効にできます。",
      "マルチプレックスファイルの「ネットワーク入出力」は、ZeroMQ エンコーダー入力、最大 16 件の追加 EDI 送信先、稼働中の変更のための chain.conf の行を作成します。選ぶまではすべて無効です。確認のうえそこから適用するか、行を手でコピーしてください。",
    ],
    fm: [
      "チャンネルごとに、サーバーの報告どおり、周波数、入力レベルとピーク、処理、MPX スペクトル、パイロット、偏移、RDS データを表示します。読み取りのみです。",
      "値がない場合は 0 ではなく「—」です。届かなくなった値は古いと表示されます。これらの経路を持つサーバーが必要です。",
    ],
    dab: [
      "チャンネルごとに、サーバーの報告どおり、アンサンブル、サービス、サブチャンネル、CU 単位の容量、ETI、EDI、時刻印、エラー数を表示します。読み取りのみです。",
      "DAB チェーンのカード（サーバー機のソフトウェア符号化器と多重化器）は、サーバーが読み取る設定のときだけ表示されます。いずれも放送されていません。値がない場合は「—」です。",
      "チェーンが通知する場合、ZeroMQ エンコーダーのレベル、追加の EDI 送信先とそのカウンター、停止せずに取り込んだ変更も表示します。",
    ],
    grid: [
      "名称、テキスト、音声ソース、RDS、出力レベルをまとめる、祝日と日付指定の予定を持つ週間カレンダーです。出荷時はオフで、オンの間は以前の時刻表より優先されます。",
      "枠を選ぶと変更でき、曜日のプラスで追加できます。保存して確認するまで何も変わりません。設定権限のある役割だけが操作できます。",
    ],
    programme: [
      "現在有効な内容と各項目の出どころ（サービス名、テキスト、音声ソース、告知）、次の変更、週間の枠、単発イベントを表示します。",
      "番組を変更できる役割は、一定時間または解除するまで上書きできます。設定できる役割は時間表を編集し、サーバーは見つけた競合を一覧表示します。送信を開始することはありません。サーバーはまだ番組を符号化器へ送りません。",
    ],
    processor: [
      "各番組の音声プロセッサー。FM と DAB は別々で、チャンネルごとに 1 台です。オン／オフ、バイパス、プリセット、入出力メーター、ラウドネス、各段の利得、スペクトル、FM では周波数偏移と MPX 電力を表示します。",
      "「試聴とメーター」は、ストリーム、エンコーダー、プロセッサーの各点のレベルを入力と出力まとめて、または別々に表示し、試聴がオンのとき（出荷時はオフ）このブラウザーで一度に一点を再生します。警告の印は、実際の音声から測定していない点を示します。",
      "出荷時はすべてオフです。変更には番組の権限が必要です。シミュレーションであり、設定はまだ synwave-fm やマルチプレクサーに送られません。",
    ],
    rds: [
      "符号化器が受け取る値、時間制限付きの交通情報、そして各自が選ぶ5つのプロファイル（基本・中級・上級・完全・RDS2）のRDS設定です。各項目の説明と動く受信機プレビューがあります。",
      "保存できる内容は役割によります。下のプロファイルにしても何も削除されません。局名の表示方式、交代するラジオテキスト、プリセット、時間割、データソースは無効にできます。サーバーはこれらの設定を符号化器へ送らず、どの受信機でも確認されていません。",
      "緊急警報（EWS）：サーバーでもこのブラウザーでも初期状態はオフです。ここで有効にすると技術者コードを設定し、発令にはそのコードと確認が必要です。ロールには権限「programme」が必要で、管理者には初期状態で付与されていません。",
      "RDS2追加キャリア（RDS2プロファイル）とTCPデータソースは、どちらも出荷時はオフです。RDS2の計画に対応する符号化器はありません。",
    ],
    profiles: [
      "段階を踏んだ設定変更です。作成、読込、検証、準備、適用、または中止します。適用は確認を求め、妨げている条件を表示し、一定時間で期限切れになります。",
      "変わるのはパラメーターだけで、アームも送信もしません。名前付きプロファイルはまだ実装されていません。",
    ],
    validation: ["運用前の確認です。送信機とサーバーの各条件と結果を表示します。読み取りのみで、アームはしません。"],
    rf: [
      "アームを要求し（アンテナを選ばなければ擬似負荷向け）、アームの要約と期限を読んで、起動を確認します。",
      "各命令は、要求中、測定で確認、未確認、拒否のいずれかで表示されます。アームや送信ができる役割と、アームを有効にしたサーバー（初期状態は無効）が必要です。停止はヘッダーにあります。",
      "出力レベルの上限：有効な上限を表示し、確認の後に変更します（RF オフかつ非アーム時のみ）。変更には level_ceiling 権限（初期状態は管理者）が必要です。サーバーで無効にしない限り、アームには上限の設定が必要です。スーパーバイザー接続時は、スーパーバイザーが保持する値です。レベルの測定も制限もしません。",
    ],
    analyzer: [
      "RF アナライザーが受信した内容をサーバーが中継して表示します。接続、DAB マスク警報、チャンネルの値、スペクトルとウォーターフォール、FM と DAB の値です。検出した信号の一覧、最大値ホールド、平均、DAB のコンスタレーションとエコーも表示します。",
      "レベルは受信機のフルスケールに対する相対値で未校正です。送信電力ではありません。合成または出所不明のデータには印が付き、値がない場合は「—」、古いデータには印が付きます。アナライザーはサーバー側で設定します。",
      "ライブスペクトラム：最新ブロックとウォーターフォールがアナライザーに追従します。拡大（ボタン、ホイール、二本指）とドラッグ、クリックで二つのマーカーを置いて差を読み取り、一時停止、指示に応じてやり直せる最大値と平均、FM バンドと DAB ブロックの名前、PNG または CSV への書き出しができます。チューナー: エンジニア、管理者、または保守アカウントは、受信機の周波数、表示幅、ゲインを変更できます。受信のみです。",
      "マスク、送信機、限界値: DABとFMのスペクトルはそれぞれのマスクと重ねて描画され、受信した送信機（TII）はレベルと遅延つきで一覧表示されます。各限界値（マスク、MER、エコー、周波数偏移、パイロット、周波数、想定送信機）には個別のスイッチがあり、警告を出します。合成信号では試験用障害を選んで試せます。これらは送信を行わず、送信機も変更しません。",
    ],
    pa: [
      "電力増幅器の測定値（進行波と反射波の電力、定在波比、温度、ファン）を、品質、限界値に対するメーター、ページを開いてからのグラフとともにカードで表示します。",
      "サーバーが保持する履歴をグラフ表示し、CSV で書き出せます（1 時間から 7 日）。限界値は暫定で何も保護しません。ハードウェア保護は独立しています。",
    ],
    sync: ["時刻基準、基準なしで動作できる残り時間、関連するアラームを表示します。延長には確認と権限が必要です。"],
    power: [
      "電源電圧、電流、消費を、品質、メーター、グラフとともにカードで表示し、サーバーの履歴と CSV 書き出しも使えます。",
      "監視装置に接続したサーバーでは、保守用 USB、前面 LED、ファン試験、ファンの稼働時間、通知も表示します。監視装置が伝えないものは不明になります。",
    ],
    network: ["ネットワーク検出と QR による携帯電話のペアリング（管理者）、局サービス、EDI 送信先、出力ファイル、MQTT、EDI 受信とそのスイッチ。"],
    nodes: [
      "機器のモジュールです。どれが応答し、どれが登録済みで、それぞれの状態がどうかを示します。管理者は表示されているその機体を、確認のうえで登録または削除します。",
      "下にはネットワーク入力モジュールがあります。管理できる役割が認可するとそのストリームを使えるようになり、取り消すと使われなくなります。どちらも送信は始まりません。",
    ],
    alarms: [
      "有効なアラームと終了したアラームです。確認してもアラームは消えません。保持されたアラームは、確認のうえ、サーバーが原因の解消を認めた場合にだけ解除されます。",
      "ほかに、ブラウザー通知（初期状態は無効、ページを開いている間のみ、HTTPS か localhost）、このセッション開始以降のイベント、サーバーの通知経路があります。経路は機器側で設定し、管理者は試験送信できます。",
    ],
    settings: [
      "サーバーのカタログにある全設定とアラーム限界値を、検索とチャンネル選択つきで表示します。変更は、行った時点の版に対してまとめて適用されるか、まったく適用されません。",
      "稼働中に反映できない変更は確認を求め、直前の変更は元に戻せます。役割で変更できない項目はロックされ、RF 停止が必要な項目も停止が確認されるまでロックされます。どの設定も RF を入れません。",
      "免許上の上限を超える出力レベルは、切り下げずに拒否します。画面に上限が表示され、何も適用されません。",
      "管理者には「サーバー」タブがあり、セッションの長さを含むサーバーの全設定と、各値の由来、再起動の要否が表示されます。サーバーはここまたは「保守」から再起動できます。Studio は復帰を待ち、再サインインを求めます。秘密を含む可能性のあるアドレスは一部だけ表示され、新しく入力した場合にのみ送信されます。",
    ],
    about: [
      "Studio とサーバーのバージョン、サーバーが申告するサービス、作者、ライセンス、ソースコードを表示します。",
    ],
    maintenance: [
      "管理者向け：サーバー情報、ログ、パスワードや鍵を含まない診断ファイル、再起動（サーバーが許可する場合）、更新、12 文字以上のパスフレーズによる暗号化バックアップ。復元するとすべてのセッションが終了します。コンピューターの RF アナライザーのサービスは確認のうえで起動・停止できます。バックアップは復元せずに確認できます。",
      "更新は GitHub か署名付きパッケージから行い、2 回確認し、予約や取り消しができます。パッケージの検査では何もインストールされません。保守ユーザーには更新だけが表示されます。",
    ],
    continuity: [
      "停電後の再開や他の装置の代替についてのスーパーバイザーの提案と、その状態と理由、2 台の装置のやり取りを表示します。サーバーでは初期状態で無効です。",
      "この画面は指令を出しません。提案は送信画面で受けます。そこで送信待機し、要約を読んで開始します。",
    ],
    recorder: [
      "放送に出る内容の録音機です。状態、期間内のファイルと目印の時間軸表示、目印の追加、コピーの依頼、役割に応じたファイルのダウンロードができます。下にはブラックボックスの記録があり、保持やダウンロードができます。",
      "どちらもサーバーでは初期状態で無効です。何を録るかは録音機側で設定します。",
    ],
    security: [
      "管理者は操作と役割の表で各役割ができることを確認し、サーバーで有効な場合は確認のうえで変更できます。一部の権限は固定されています。",
      "自分のパスワード（10 文字以上）と、QR コードと回復コードによる二段階認証です。セキュリティファイルのトークンにはここでのパスワードはありません。",
      "管理者はユーザーを管理し監査記録を読みます。監査担当の役割は監査記録だけを読みます。「チェーンを確認」は監査記録が無傷かをサーバーに尋ねます。変更を検出するだけで、何かを止めることはありません。",
    ],
    help: [
      "画面ごとのヘルプで、検索できます。各画面には「この画面のヘルプ」ボタンもあります。末尾に Studio とサーバーのバージョンがあります。",
    ],
  },
};

const zh: HelpTexts = {
  search: "搜索帮助",
  noMatch: "没有与搜索匹配的帮助。",
  forScreen: "本页帮助",
  title_signin: "登录",
  title_header: "页眉",
  topics: {
    signin: [
      "使用用户名和密码登录；启用两步验证时需输入一次性验证码或恢复码。如需改用服务器安全文件中的令牌，请勾选“使用令牌登录”。Studio 向服务器询问您的身份，只提供您的角色允许的操作；服务器会再次检查每条命令。",
      "“记住我”会将会话加密保存在本浏览器中，直到退出登录。需要 HTTPS 或 localhost，使用该浏览器的任何人都将处于登录状态。",
    ],
    header: [
      "始终显示：与服务器的连接（实时、每 2 秒轮询或无应答）、发射机状态、射频状况、静默请求、严重告警数量、您的用户和角色、主题和语言。",
      "“停止”一按即生效，无需确认，且只请求撤除射频。“请求射频静默”需要确认。两者只提供给有权限的角色。请以射频状况为准，而不是请求。",
      "有模拟内容时，顶部栏中的黄色 S 会提示；长按或悬停即可显示文字。",
    ],
    dashboard: [
      "发射机状态、射频状况、静默请求、遥测以及前几条活动告警（可在此确认）；其后为子系统健康、配置代次、未满足的发射条件和读数表。",
      "时间基准和“仅本地”锁定仅在服务器发送时显示。没有基准时，可武装的角色经确认后可续期剩余时间（仅 FM）；不会武装或发射任何内容。",
      "停止到达的读数数秒后显示为过期，过期状态显示为未知。",
    ],
    outputs: [
      "一次查看全部输出：8 个调频电台和 4 个 DAB 复用是否开启、频率或频块、名称，以及复用的链路服务状态。",
      "有配置权限的角色经确认后可开启或关闭某一路；这就是该输出的设置，服务器照常应用其规则。不预备也不发射。",
    ],
    broadcast: [
      "DAB 复用编辑器：复合体、带保护级别和比特率的子信道、业务和组件、864 个容量单元中的已用容量以及发现的所有问题。服务语言可从 ETSI TS 101 756 的全部代码中选择，支持按名称或代码搜索。",
      "草稿保存在本浏览器中。可打开和保存 JSON 文档，无问题时可保存 multiplex.conf。有配置权限的角色在确认后可将其应用到服务器计算机上的 DAB 链服务：在那里先检查，输出短暂停止，若无法运行则退回上一个；也可手动退回上一个。需要服务器已为此设置；此处任何操作都不会开始发射。",
      "当服务器设置了网络流电台时，页面分为两部分：实时电台和复用文件。实时部分是服务器计算机的 DAB+ 网络流电台：添加、修改或移除带备用源、名称、台标和比特率的网络电台，查看每个电台的电平、当前来源和告警，并在此处或通过该计算机的音频输出收听。修改需要具有配置或管理权限的角色（工程师或管理员）。需要相应配置的服务器；没有无线输出，也不发射任何信号。每个电台都有 HE-AAC（SBR）复选框，出厂时关闭。48 kbit/s 及以下的 DAB+ 始终以 SBR 编码；参数立体声（HE-AAC v2）仅在声道模式中选择时使用。高于 48 时，关闭由编码器选择（56 到 80 为 HE-AAC，88 及以上为 AAC LC），开启则在 88 及以上用 SBR 代替 AAC LC。仅用软件解码器验证过，电台服务未提供时该复选框为灰色。只接受互联网地址：来自自己网络或服务器计算机的源，必须写入电台服务配置的 private_networks，否则该电台保持静音并报告“地址不允许”告警。电台也可以使用您自己编码器的音频（ZeroMQ、TCP 或 UDP）；在“ETI 和 EDI 输出”中可设置并应用 ZeroMQ、运行中修改和更多 EDI 目的地。如果电台服务支持，可在电台列表上方选择通用响度均衡器（SYNWAVE 或 FFmpeg loudnorm），每个电台可单独指定；在 ETI 和 EDI 输出中可开启或关闭写入文件（出厂关闭）。",
      "实时电台分为业务、子通道、输出和功能四部分。容量条显示每个子通道所占份额，放不下的复用会被拒绝并说明超出多少。声道模式只提供编解码器和服务器接受的选项，其余显示为灰色。修改集合、顺序或重启运行中的输出前需确认。在“功能”中可关闭编辑器的任一部分。",
      "在复用文件中，“网络输入与输出”生成 chain.conf 的行：ZeroMQ 编码器输入、最多 16 个额外 EDI 目的地以及运行中修改。选择之前全部关闭；确认后可从该处应用，或手工复制各行。",
    ],
    fm: [
      "按服务器报告逐信道显示：频率、输入电平与峰值、处理、MPX 频谱、导频、频偏和 RDS 数据。仅供读取。",
      "缺失的值显示为“—”，绝不显示为零；停止到达的数值显示为过期。需要提供这些接口的服务器。",
    ],
    dab: [
      "按服务器报告逐信道显示：复合体、业务、子信道、以 CU 计的容量、ETI、EDI、时间戳和错误计数。仅供读取。",
      "DAB 链路卡片（服务器计算机上的软件编码器和复用器）仅在服务器配置为读取时显示；其中没有任何内容在播出。缺失的值显示为“—”。",
      "链路上报时，该卡片还显示 ZeroMQ 编码器电平、额外 EDI 目的地及其计数，以及不停机接收的修改。",
    ],
    grid: [
      "一个带节假日和指定日期活动的周历，统一管理名称、文本、音频源、RDS 和输出电平。出厂时关闭；开启期间优先于原有时间表。",
      "选择一个时段即可修改，点某天的加号可新增时段。保存并确认之前不会改变任何内容；只有有配置权限的角色可以操作。",
    ],
    programme: [
      "当前生效内容及各字段来源（业务名称、文本、音频源和通告）、下一次变更、每周节目表和一次性事件。",
      "可更改节目的角色能限时或直到解除地手动覆盖；可配置的角色可编辑时间表，服务器列出发现的冲突。它从不启动发射。服务器尚未将节目发送给编码器。",
    ],
    processor: [
      "每个节目的音频处理器，FM 与 DAB 分开，每个通道一台：开关、旁路、预设、输入输出电平表、响度、各级增益、频谱，FM 还显示频偏和 MPX 功率。",
      "“监听与电平表”显示流、编码器和处理器各点的电平，输入和输出可同时或分别显示；开启监听后（出厂时关闭）在本浏览器中一次播放一个点。警告标记表示该点并非从真实声音测得。",
      "出厂时全部关闭。修改需要节目权限。模拟：设置尚未发送给 synwave-fm 或复用器。",
    ],
    rds: [
      "编码器将采用的值、限时的交通通告，以及由每位用户自选的五种配置档（基础、中级、高级、完整、RDS2）的RDS设置，各字段附说明并有动态接收机预览。",
      "可保存的内容取决于您的角色；切换到较低配置档不会删除任何内容。台名模式、轮换RadioText、预设、时间表和数据源均可关闭。服务器不会将这些设置发送给编码器，也未在任何接收机上验证过。",
      "紧急预警（EWS）：服务器和此浏览器中出厂默认均关闭。在此启用时设置技术员代码；发布需要该代码并确认。角色需要“programme”权限，管理员默认没有该权限。",
      "RDS2附加副载波（RDS2配置档）和TCP数据源出厂默认均关闭。没有编码器接收RDS2方案。",
    ],
    profiles: [
      "分步骤的配置变更：创建、载入、验证、准备、提交，或中止。提交需确认，会显示阻止原因，并在一段时间后过期。",
      "只更改参数，从不武装或发射。命名配置文件尚未实现。",
    ],
    validation: ["投入工作前的检查：发射机和服务器的每个条件及其结果。只读，不会布防。"],
    rf: [
      "请求武装（除非选择天线，否则指向假负载），阅读武装摘要和时限，然后确认启动。",
      "每条命令显示为已请求、已由读数确认、未确认或被拒绝。需要可武装或可发射的角色，以及启用了武装功能的服务器（默认关闭）。“停止”在页眉中。",
      "输出电平上限：卡片显示当前上限，并在确认后更改，仅限射频关闭且未待发时。更改需要 level_ceiling 权限（默认为管理员）；除非服务器另行设置，待发前必须已设置上限。连接监控器时，以监控器保存的值为准。不测量也不限制任何电平。",
    ],
    analyzer: [
      "由服务器转发的射频分析仪接收结果：连接、DAB 模板告警、信道数值、频谱和瀑布图以及 FM 与 DAB 数值。还会列出发现的信号，并绘制最大值保持、平均值，以及 DAB 的星座图和回波。",
      "电平相对于接收机满量程且未经校准：不是发射功率。合成或来源不明的数据带标记，缺失的值显示为“—”，过期数据带标记。分析仪在服务器上配置。",
      "实时频谱：最新数据块和瀑布图跟随分析仪。可缩放（按钮、滚轮或双指）和拖动；点击设置两个标记并读取它们的差值；暂停；按需重新开始最大值和平均值；显示 FM 频段和 DAB 频块名称；导出 PNG 或 CSV。调谐器：工程师、管理员或维护账户可以更改接收机的频率、可见带宽和增益；仅用于接收。",
      "模板、发射机与限值：DAB和FM频谱与各自的模板叠加绘制，收到的发射机（TII）按电平和时延列出，每个限值（模板、MER、回波、频偏、导频、频率、预期发射机）都有独立开关并发出警告。使用合成信号时可选择测试故障进行测试。这些功能既不发射，也不改变发射机。",
    ],
    pa: [
      "功率放大器读数（正向与反射功率、驻波比、温度和风扇）以卡片显示，含质量、相对限值的指示条，以及打开页面以来的曲线。",
      "服务器保存的历史可绘图并导出为 CSV（1 小时至 7 天）。限值为暂定值，不提供任何保护：硬件保护是独立的。",
    ],
    sync: ["时间基准、无基准时可继续工作的时间以及相关告警。续期需要确认和权限。"],
    power: [
      "供电电压、电流和功耗以卡片显示，含质量、指示条和曲线，以及服务器的历史和 CSV 导出。",
      "服务器连接到监控器时，还显示维护 USB、前面板指示灯、风扇测试、风扇运行时间和提示；监控器未说明的内容显示为未知。",
    ],
    network: ["网络发现与二维码手机配对（管理员）、电台服务、EDI 目的地、输出文件、MQTT，以及带开关的 EDI 接收。"],
    nodes: [
      "设备的模块：哪些有应答、哪些已登记以及各自状态。管理员对显示的确切单元进行登记或移除，每次都需确认。",
      "下方为网络输入模块：由可管理的角色授权后才能使用其数据流；撤销即停止使用。两者都不会启动发射。",
    ],
    alarms: [
      "活动和已关闭的告警。确认不会清除告警；锁存告警须经确认且服务器核实原因已消除后才能清除。",
      "另有：浏览器通知（默认关闭，仅在页面打开时，需 HTTPS 或 localhost）、本次会话以来的事件以及服务器的通知渠道。渠道在设备上设置；管理员可发送测试。",
    ],
    settings: [
      "服务器目录中的全部设置和告警限值，支持搜索和信道选择。更改基于编辑时的版本整体应用，或完全不应用。",
      "非运行中生效的更改需要确认，最近一次更改可撤销。角色无权修改的项目被锁定，需要关闭射频的项目在确认关闭前也被锁定。任何设置都不会开启射频。",
      "超过许可上限的输出电平会被拒绝而不是截断：页面显示上限，且不应用任何更改。",
      "管理员可在“服务器”标签页中设置服务器允许的全部内容（包括会话时长），并查看每个值的来源以及是否需要重启。可在此处或“维护”中重启服务器；Studio 等待其恢复并要求重新登录。可能含机密的地址只显示一部分，仅在填写新地址时才发送。",
    ],
    about: [
      "显示 Studio 和服务器的版本、服务器声明的服务、作者、许可证和源代码。",
    ],
    maintenance: [
      "面向管理员：服务器信息、日志、不含密码和密钥的诊断文件、重启（服务器允许时）、更新，以及使用至少 12 个字符口令的加密备份。恢复会结束所有会话。可在确认后开启或关闭计算机的射频分析仪服务。备份文件可在不恢复的情况下检查。",
      "更新来自 GitHub 或签名软件包，需确认两次，可定时或撤销；检查软件包不会安装任何内容。维护用户只能看到更新。",
    ],
    continuity: [
      "监控程序提出的停电后恢复播出或接替另一台设备的提议，包括状态、原因以及两台设备之间的报告。服务器出厂默认关闭。",
      "本页面不发出任何指令：提议要在发射页面接受，在那里待发、阅读摘要并启动。",
    ],
    recorder: [
      "播出内容的录音机：状态、按时间绘制的文件和标记、添加标记、请求副本，以及在角色允许时下载文件。下方是黑匣子记录，可保留或下载。",
      "两者在服务器上出厂默认关闭。录什么在录音机本身设置。",
    ],
    security: [
      "管理员在操作与角色的表格中查看各角色可以做什么，若服务器已开启，可在确认后更改；部分权限已锁定。",
      "您的密码（至少 10 个字符）以及带二维码和恢复码的两步验证；安全文件中的令牌在此没有密码。",
      "管理员管理用户并查看审计记录；审计员角色只能查看审计记录。“检查链”询问服务器审计记录是否完整：只能发现改动，不会阻止任何操作。",
    ],
    help: [
      "逐页面的帮助，支持搜索；每个页面还有“本页帮助”按钮。末尾为 Studio 和服务器版本。",
    ],
  },
};

const pt: HelpTexts = {
  search: "Pesquisar na ajuda",
  noMatch: "Nenhuma ajuda corresponde à pesquisa.",
  forScreen: "Ajuda deste ecrã",
  title_signin: "Início de sessão",
  title_header: "Cabeçalho",
  topics: {
    signin: [
      "Entre com o nome de utilizador e a palavra-passe; o código de utilização única, ou um código de recuperação, é pedido quando a verificação em dois passos está ativa. Para usar antes um token do ficheiro de segurança do servidor, assinale «Entrar com um token». O Studio pergunta ao servidor quem é e oferece apenas o que o seu perfil pode fazer; o servidor volta a verificar cada ordem.",
      "«Lembrar-me» guarda a sessão cifrada neste navegador até terminar a sessão. Precisa de HTTPS ou localhost, e quem usar o navegador fica com a sessão iniciada.",
    ],
    header: [
      "Sempre visíveis: a ligação ao servidor (em direto, a perguntar a cada 2 s ou sem resposta), o estado do emissor, a condição de RF, o pedido de silêncio, o número de alarmes críticos, o utilizador e o perfil, o tema e o idioma.",
      "«Parar» atua com um único toque, sem confirmação, e apenas pede para retirar a RF. «Pedir silêncio de RF» pede confirmação. Ambos são oferecidos aos perfis que os podem usar. Confie na condição de RF, não no pedido.",
      "Quando algo é simulado, um S amarelo na barra superior assinala-o; ao manter o dedo ou passar o ponteiro surgem as palavras.",
    ],
    dashboard: [
      "O estado do emissor, a condição de RF, o pedido de silêncio, a telemetria e os primeiros alarmes ativos, que se podem reconhecer aqui; depois a saúde dos subsistemas, a geração da configuração, as condições de emissão por cumprir e a tabela de leituras.",
      "A referência de tempo e o bloqueio «apenas local» aparecem quando o servidor os envia. Sem referência, um perfil que pode armar pode renovar o tempo restante após confirmação, apenas para FM; nada é armado nem emitido.",
      "Uma leitura que deixa de chegar é mostrada como antiga ao fim de poucos segundos, e um estado antigo como desconhecido.",
    ],
    outputs: [
      "Todas as saídas de uma vez: as 8 estações FM e os 4 multiplex DAB, se cada uma está ativa, frequência ou bloco, nome e, num multiplex, o estado do seu serviço de cadeia.",
      "Um papel com permissão de configurar ativa ou desativa uma após confirmação; é o ajuste dessa saída, por isso o servidor aplica as suas regras. Nada é armado nem emitido.",
    ],
    broadcast: [
      "Um editor de multiplex DAB: ensemble, subcanais com a sua proteção e débito, serviços e componentes, a capacidade usada de 864 unidades e todos os problemas encontrados. A língua de um serviço escolhe-se entre todos os códigos da ETSI TS 101 756, com pesquisa por nome ou código.",
      "O rascunho fica neste navegador. Pode abrir e guardar o documento JSON, e guardar multiplex.conf quando não há problemas. Uma função que pode configurar pode aplicá-lo, após uma confirmação, ao serviço da cadeia DAB do computador do servidor: aí é verificado, as saídas param por um momento e volta o anterior se não funcionar; também se pode voltar ao anterior. Precisa de um servidor preparado para isso; nada aqui inicia a emissão.",
      "Quando o servidor tem estações em streaming, a página tem duas partes: Estações em direto e Ficheiro de multiplex. A parte em direto é a das estações em streaming DAB+ do computador do servidor: adicionar, alterar ou retirar rádios pela internet com reserva, nomes, logótipo e débito binário, ver o nível de cada uma, a fonte em uso e os alarmes, e ouvir aqui ou pela saída de áudio desse computador. Alterá-las exige uma função que possa configurar ou administrar (engenheiro ou administrador). Precisa de um servidor configurado para isso; não há saída de rádio e nada é emitido. Cada estação tem uma caixa HE-AAC (SBR), desligada de fábrica. A 48 kbit/s ou menos o DAB+ é sempre codificado com SBR; o estéreo paramétrico (HE-AAC v2) só se usa se for escolhido como modo de canal. Acima de 48, desligada escolhe o codificador (HE-AAC de 56 a 80, AAC LC a partir de 88) e ligada usa SBR em vez de AAC LC a partir de 88. Só foi verificado com descodificadores por software, e a caixa aparece desativada enquanto o serviço de estações não a oferecer. Só se aceitam endereços da internet: uma origem da sua rede ou do computador do servidor tem de ser indicada em private_networks na configuração do serviço de estações; caso contrário, a estação fica em silêncio com o alarme de endereço não permitido. Uma estação pode receber o áudio do seu próprio codificador (ZeroMQ, TCP ou UDP), e em Saídas ETI e EDI definem-se e aplicam-se ZeroMQ, as alterações em funcionamento e mais destinos EDI. Se o serviço de estações o oferecer, por cima das estações escolhe-se o nivelador de sonoridade geral (SYNWAVE ou loudnorm do FFmpeg), cada estação pode escolher o seu e nas saídas ETI e EDI ativa-se ou desativa-se a sua escrita em ficheiros (desligada de origem).",
      "As estações em direto dividem-se em Serviços, Subcanais, Saídas e Funções. Uma barra de capacidade mostra a parte de cada subcanal e recusa um multiplex que não cabe, dizendo quanto sobra. O modo de canal só oferece o que o codec e o servidor aceitam; o resto fica desativado. Mudar o conjunto, a ordem ou reiniciar uma saída em funcionamento confirma-se antes. Em Funções pode desligar cada parte do editor.",
      "No ficheiro do multiplex, “Entradas e saídas de rede” escreve as linhas de chain.conf para entradas de codificador ZeroMQ, até mais 16 destinos EDI e alterações em funcionamento. Está tudo desligado até ser escolhido; aplica-se a partir daí após confirmação, ou copiam-se as linhas à mão.",
    ],
    fm: [
      "Por canal, tal como o servidor o comunica: frequência, níveis e picos de entrada, processamento, espetro MPX, piloto, desvio e dados RDS. Apenas leitura.",
      "Um valor em falta é um traço, nunca zero; os valores que deixam de chegar são mostrados como antigos. Precisa de um servidor com estas rotas.",
    ],
    dab: [
      "Por canal, tal como o servidor o comunica: ensemble, serviços, subcanais, capacidade em CU, ETI, EDI, marcas de tempo e contadores de erros. Apenas leitura.",
      "A ficha da cadeia DAB (codificador e multiplexador por software do computador do servidor) só aparece se o servidor estiver configurado para a ler; nada dela está no ar. Um valor em falta é um traço.",
      "Quando a cadeia os comunica, a ficha mostra também os níveis de um codificador ZeroMQ, os outros destinos EDI com os contadores e as alterações aceites sem parar.",
    ],
    grid: [
      "Um só calendário semanal com feriados e eventos com data para nomes, textos, fonte de áudio, RDS e nível de saída. Vem desligado de fábrica; ligado, passa à frente dos horários anteriores.",
      "Escolha um bloco para o alterar, ou o mais de um dia para acrescentar um. Nada muda até guardar e confirmar; só o pode fazer uma função com permissão para configurar.",
    ],
    programme: [
      "O que está em vigor e de onde vem cada campo (nomes de serviço, textos, fonte de áudio e avisos), as próximas alterações, a grelha semanal e os eventos pontuais.",
      "Um perfil que pode alterar a programação pode sobrepô-la durante um tempo ou até a libertar; um perfil que pode configurar edita o horário, e o servidor enumera os conflitos que encontra. Nunca inicia a emissão. O servidor ainda não envia a programação a um codificador.",
    ],
    processor: [
      "O processador de áudio de cada programa, FM e DAB em separado, uma unidade por canal: ligar, desvio, predefinições, medidores de entrada e saída, sonoridade, ganho de cada andar, espetro e, em FM, desvio e potência MPX.",
      "Escuta e medidores mostra os níveis nos pontos de fluxo, codificador e processador, entrada e saída em conjunto ou em separado, e reproduz um ponto de cada vez neste navegador quando a escuta está ligada (desligada de fábrica). Um sinal de aviso indica que um ponto não é medido a partir de som real.",
      "Todas as unidades vêm desligadas de fábrica. Alterar exige a permissão da programação. Simulação: os ajustes ainda não são enviados para o synwave-fm nem para o multiplexador.",
    ],
    rds: [
      "Os valores que o codificador assumiria, os avisos de trânsito com limite de tempo e as definições RDS em cinco perfis (básico, intermédio, avançado, completo, RDS2) que cada utilizador escolhe, com ajuda em cada campo e pré-visualização animada do recetor.",
      "O que pode guardar depende do seu perfil de utilizador; um perfil RDS inferior não apaga nada. Os modos do nome, os RadioText em rotação, as predefinições, o horário e as fontes de dados podem ser desligados. O servidor não envia estas definições a um codificador e não foram verificadas em nenhum recetor.",
      "Aviso de emergência (EWS): desligado de fábrica, no servidor e neste navegador. Ligá-lo aqui define um código técnico; lançar pede esse código e uma confirmação. A função precisa da permissão «programme», que um administrador não tem por predefinição.",
      "Portadoras adicionais RDS2 (perfil RDS2) e fonte de dados TCP: ambas desligadas de fábrica. Nenhum codificador aceita o plano RDS2.",
    ],
    profiles: [
      "Uma alteração de configuração por passos: criar, carregar, validar, preparar e aplicar, ou anular. Aplicar pede confirmação, mostra o que o impede e expira ao fim de algum tempo.",
      "Apenas muda parâmetros; nunca arma nem emite. Os perfis com nome ainda não estão implementados.",
    ],
    validation: ["A verificação antes de pôr o equipamento a trabalhar: cada condição do emissor e do servidor com o seu resultado. Só lê; não arma nada."],
    rf: [
      "Peça o armamento (para a carga fictícia, salvo se escolher a antena), leia o resumo e o seu prazo e confirme a ativação.",
      "Cada ordem é mostrada como pedida, confirmada por uma leitura, por confirmar ou recusada. Precisa de um perfil que possa armar ou emitir e de um servidor com o armamento ligado (desligado de origem). «Parar» está no cabeçalho.",
      "Limite máximo do nível de saída: o cartão mostra o que está em vigor e altera-o após uma confirmação, só com a RF desligada e desarmado. Alterá-lo requer a permissão level_ceiling (administrador por predefinição), e para armar é preciso que haja um, salvo se o servidor for configurado de outra forma. Com a ligação ao supervisor é o que o supervisor guarda. Nenhum nível é medido nem limitado.",
    ],
    analyzer: [
      "O que o analisador de RF recebeu, tal como o servidor o passa: ligação, alarme de máscara DAB, valores do canal, espetro e cascata, e valores de FM e DAB. Também lista os sinais encontrados e desenha o máximo retido, a média e, para DAB, a constelação e os ecos.",
      "Os níveis são relativos ao fundo de escala do recetor e não calibrados: não são potência emitida. Uma origem sintética ou desconhecida é assinalada, um valor em falta é um traço e os dados antigos são assinalados. O analisador configura-se no servidor.",
      "Espetro em direto: o último bloco e a cascata acompanham o analisador. Aproxime (botões, roda do rato ou dois dedos) e arraste; clique para colocar dois marcadores e ler a diferença; pausa; máximo e média reiniciados a pedido; nomes da banda FM e dos blocos DAB; exportação para PNG ou CSV. Sintonizador: o engenheiro, o administrador ou a conta de manutenção altera a frequência, a largura visível e o ganho do recetor; é apenas receção.",
      "Máscaras, emissores e limites: os espetros DAB e FM são desenhados face às respetivas máscaras, os emissores ouvidos (TII) aparecem com nível e atraso, e cada limite (máscara, MER, eco, desvio, piloto, frequência, emissores esperados) tem o seu interruptor e dá um aviso. Com sinal sintético pode escolher uma falha de ensaio para os experimentar. Nada disto emite nem altera o emissor.",
    ],
    pa: [
      "Leituras do amplificador de potência (potência direta e refletida, relação de onda estacionária, temperaturas e ventoinhas) em fichas com a sua qualidade, um medidor face aos limites e um gráfico do que chegou desde que a página foi aberta.",
      "O histórico guardado pelo servidor pode ser desenhado e exportado em CSV (de 1 hora a 7 dias). Os limites são provisórios e não protegem nada: a proteção de hardware é independente.",
    ],
    sync: ["A referência de tempo, quanto o equipamento pode trabalhar sem ela e os seus alarmes. Renovar esse tempo é confirmado e precisa de permissão."],
    power: [
      "Tensões de alimentação, correntes e consumos em fichas com a sua qualidade, medidores e gráficos, com o histórico e a exportação CSV do servidor.",
      "Com um servidor ligado ao supervisor mostra também o USB de serviço, os LED frontais, o teste das ventoinhas, as suas horas e os avisos; o que o supervisor não diz é mostrado como desconhecido.",
    ],
    network: ["Visibilidade na rede e emparelhamento de telemóveis por QR (administrador), serviço de estações, destinos EDI, ficheiros de saída, MQTT e a receção EDI com os seus interruptores."],
    nodes: [
      "Os módulos do equipamento: quais respondem, quais estão registados e como está cada um. Um administrador regista exatamente a unidade mostrada, ou remove-a, sempre com confirmação.",
      "Por baixo, os módulos de entrada de rede: autorizar um (com um perfil que pode administrar) permite usar os seus fluxos; revogá-lo deixa de os usar. Nenhuma das ações inicia a emissão.",
    ],
    alarms: [
      "Alarmes ativos e fechados. Reconhecer não apaga um alarme; um alarme retido só é apagado após confirmação e quando o servidor verifica que a causa desapareceu.",
      "Também: avisos do navegador (desligados de origem, apenas com a página aberta, por HTTPS ou localhost), os eventos desde o início desta sessão e os canais de aviso do servidor. Os canais configuram-se no equipamento; um administrador pode enviar um teste.",
    ],
    settings: [
      "Todas as definições do catálogo do servidor e os limites de alarme, com pesquisa e escolha do canal. As alterações são aplicadas em conjunto ou não são aplicadas, sobre a versão em que foram feitas.",
      "Uma alteração que não se faz em funcionamento pede confirmação e a última pode ser anulada. O que o seu perfil não pode alterar está bloqueado, tal como o que exige a RF desligada enquanto isso não estiver confirmado. Nenhuma definição liga a RF.",
      "Um nível de saída acima do limite licenciado é recusado, não cortado: o ecrã diz o limite e nada é aplicado.",
      "Para um administrador, o separador Servidor reúne tudo o que o servidor permite ajustar, incluindo a duração da sessão, com a origem de cada valor e se é preciso reiniciar. O servidor pode ser reiniciado daqui ou da Manutenção; o Studio espera que volte e pede nova entrada. De um endereço que pode conter um segredo só se vê uma parte; só é enviado se escrever um novo.",
    ],
    about: [
      "Versões do Studio e do servidor, serviços declarados pelo servidor, autor, licença e código-fonte.",
    ],
    maintenance: [
      "Para um administrador: informações do servidor, registo, um ficheiro de diagnóstico sem palavras-passe nem chaves, reinício (se o servidor o permitir), atualizações e uma cópia cifrada com uma frase-passe de pelo menos 12 caracteres. Restaurar termina todas as sessões. O serviço do analisador de RF do computador pode ser ligado ou desligado, com confirmação. Uma cópia de segurança pode ser verificada sem a repor.",
      "As atualizações vêm do GitHub ou de um pacote assinado, são confirmadas duas vezes e podem ser agendadas ou anuladas; verificar um pacote não instala nada. Um utilizador de serviço só vê as atualizações.",
    ],
    continuity: [
      "As propostas do supervisor para retomar após um corte de energia ou substituir outro equipamento, com o estado, o motivo e o que os dois equipamentos comunicam. Desligado de origem no servidor.",
      "Este ecrã não dá ordens: uma proposta aceita-se no ecrã de emissão, onde se arma, se lê o resumo e se ativa.",
    ],
    recorder: [
      "O gravador do que vai para o ar: o seu estado, os ficheiros e marcas de um período desenhados no tempo, acrescentar uma marca, pedir uma cópia e transferir ficheiros se a sua função o permitir. Abaixo, as capturas da caixa negra, para conservar ou transferir.",
      "Ambos vêm desligados no servidor. O que se grava define-se no próprio gravador.",
    ],
    security: [
      "Um administrador vê o que cada função pode fazer numa grelha de ações e funções e, se o servidor o tiver ligado, altera-o após confirmação; algumas permissões estão bloqueadas.",
      "A sua palavra-passe (pelo menos 10 caracteres) e a verificação em dois passos com código QR e códigos de recuperação; um token do ficheiro de segurança não tem palavra-passe aqui.",
      "Um administrador gere os utilizadores e lê a auditoria; o perfil auditor só lê a auditoria. «Verificar a cadeia» pergunta ao servidor se a auditoria está íntegra: deteta alterações, não impede nada.",
    ],
    help: [
      "Esta ajuda, ecrã a ecrã e com pesquisa; cada ecrã tem também o botão «Ajuda deste ecrã». No fim, as versões do Studio e do servidor.",
    ],
  },
};

export const HELP_TEXT: Record<Language, HelpTexts> = { en, es, de, fr, it, ja, zh, pt };

export function helpTitle(language: Language, topic: HelpTopic): string {
  if (topic === "signin") return HELP_TEXT[language].title_signin;
  if (topic === "header") return HELP_TEXT[language].title_header;
  return TEXT[language][topic];
}

/** Lower case and without accents, so that a search finds "programacion" in "Programación". */
const plain = (value: string) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase();

/** The screens whose title or help holds every word searched for. */
export function searchHelp(language: Language, search: string): HelpTopic[] {
  const words = plain(search).split(/\s+/).filter(Boolean);
  return HELP_TOPICS.filter((topic) => {
    const all = plain([helpTitle(language, topic), ...HELP_TEXT[language].topics[topic]].join(" "));
    return words.every((word) => all.includes(word));
  });
}
