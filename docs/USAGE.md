# Using SYNWAVE-STUDIO

**Draft.** Studio follows the draft API of SYNWAVE-SERVER and has been tried only against its simulated subsystem. Nothing has run on SYNWAVE hardware.
Arming and activation go only to a simulated supervisor, are off unless the server switches them on and need a confirmation; nothing is transmitted.

## Run it on one computer

1. Start SYNWAVE-SERVER with a security file (users and token digests are described in its `docs/API.md`) and allow the origin of Studio for the live channel:

   ```bash
   SYNWAVE_SECURITY_FILE=/path/outside/the/repository/security.json SYNWAVE_ALLOWED_ORIGINS=http://127.0.0.1:5179 npm start
   ```

2. Start Studio and open `http://127.0.0.1:5179`:

   ```bash
   npm ci
   npm run dev
   ```

`SYNWAVE_SERVER_URL` changes the server that the development proxy reaches (default `http://127.0.0.1:8470`). The server sends no CORS headers, so a built
Studio (`npm run build`, folder `dist/`) has to be served from the same origin as `/api` and `/ws`, behind a TLS proxy.

`vite preview` sends the built Studio with the headers of the HTTPS proxy of SYNWAVE-OS (content policy, no framing, no sniffing, no referrer); the development
server sends them without the content policy. `SYNWAVE_SECURITY_HEADERS=0` switches them off. Another proxy has to set its own.

Without `SYNWAVE_ALLOWED_ORIGINS` Studio still works by asking every 2 s, but it receives no events.

## Streaming stations (DAB+)

With a server that has the streaming stations of SYNWAVE-MUX set up, the Broadcast area has two parts, **Live stations** and **Multiplex file**. In Live stations:

1. Name the multiplex ("Edit multiplex name").
2. Try an address before adding it ("Test a stream before adding it").
3. "Add station": name, stream address, text, programme type, language (any code of ETSI TS 101 756, searched by name or code) and, if wished, its logo.
4. Watch the level meters; "Listen here" plays a station in the browser.
5. Change, reorder, save the whole multiplex under a name, stop and start the output.

The page is split into **Services**, **Sub-channels**, **Outputs** and **Functions**:

- A capacity bar shows the 864 units by sub-channel. A multiplex that does not fit is refused, with the number of units too many.
- The channel mode offers only what the codec and the server take (mono, stereo and parametric stereo in DAB+; mono, stereo, joint stereo and dual mono in DAB). Modes a server does not take yet are greyed out, with the reason. Changing only the channel mode restarts that station, not the multiplexer.
- Changing the ensemble or the order, or restarting while the output runs, is confirmed first.
- **Functions** switches each part of the editor off (needs SYNWAVE-SERVER with these switches). Stopping is never blocked.
- The encoder of each station is chosen in its coding part, where the station service publishes which encoders it has: the general one, SYNWAVE-ENCODER or ODR-AudioEnc (one that is not installed cannot be chosen). Only the channel modes and bit rates that encoder publishes can be chosen, the psychoacoustic model only with SYNWAVE-ENCODER, and a table says what each can do. With an external encoder or without any, the channel mode and HE-AAC are greyed out.
- A station takes a stream address, a fallback file or your own encoder (ZeroMQ, TCP or UDP with an IPv4 address and port); such a station has no meters or audio here.
- Where the station service offers it, the general loudness leveller (SYNWAVE or FFmpeg loudnorm) is chosen above the stations, a station can name its own, and each card says which one is levelling it. In **Outputs**, writing ETI and EDI to files is switched on or off (off as shipped, confirmed while the output runs).
- **Outputs** also sets and applies ZeroMQ, live changes and further EDI destinations of the multiplex of the stations (switch `network`).

In **Multiplex file**, "Network inputs and outputs" writes the `chain.conf` lines for ZeroMQ encoder inputs, up to 16 further EDI destinations and live changes
of the multiplex. All are off until chosen. "Apply from here" sends them to the chain service through the server, after a confirmation (needs the `configure` permission, a server set up to apply a multiplex and a chain service that takes network settings); copying the lines by hand still works. The DAB
page shows what the chain reports of them.

Streams are taken from internet addresses. A source of your own network or of the server computer has to be named in `private_networks` in the configuration of the station service, else the station stays silent with its alarm. At 48 kbit/s or less DAB+ is always coded with SBR; parametric stereo is used only when chosen as channel mode.

The output is ETI and EDI only: there is no radio output and nothing is transmitted. The pictures below come from the browser test of
GitHub Actions, with ten synthetic streams and made-up station names.

<img src="screenshots/stations.png" alt="Ten streaming stations in the multiplex, with logos and level meters (synthetic streams)" width="90%">

<img src="screenshots/stations-phone.png" alt="The streaming stations on a narrow screen (synthetic streams)" width="40%">

## Sign in

Every field that hides what is typed (password, token, passphrase) has an eye that shows it and hides it again.

The screen asks for a user name and a password; tick "Sign in with a token" to use a token of the security file instead. Studio asks the server who it is
(`GET /api/v1/me`) and offers only what the role may do; the server still checks every order. A SYNWAVE-SERVER without that route is too old for this Studio.

A user created by an administrator (Security area; the server needs `SYNWAVE_DATA_DIR`; the first one is created with a token) signs in with name and password, and with a one-time code if they switched two-step verification on. The Security area holds the own password, two-step verification, the users and the audit; the server backup is in Maintenance.

The audit is offered to who the server allows: by default an administrator and the role `auditor`, not an engineer. "Check the chain" asks the server
(`GET /api/v1/audit/verify`) whether the hash chain of the audit is intact and, if not, at which line it breaks; it detects, it stops nothing. An
`auditor` sees only Security and Help: the status, the live channel and the other areas are closed to that role.

The token stays in memory only. With "remember me" it is written to the storage of the browser until sign out, encrypted with a key the browser keeps and never hands out (this needs HTTPS or `localhost`; elsewhere nothing is remembered). Anyone who can use that browser is still signed in, so do not use it on a shared computer.

## Meters and the frame

- **Simulation.** When anything on the page does not come from hardware, one notice in a corner says so; nothing else is marked.
- **Level meters.** A VU needle (300 ms) beside a peak bar (fast attack, 20 dB in 1.7 s) with peak hold, a clip lamp and a scale in dBFS. Without readings they show none.
- **VU needles** and **0 VU =** are on the meter itself: the needles can be switched off (on from the factory) and 0 VU set to -20, -18, -14, -12 or -9 dBFS (-18 from the factory). Both are kept in this browser.
- **Menu.** The arrow beside the logo folds the menu; the choice is kept in this browser.
- **Levels console.** "Hide meters" on the dashboard switches it off (shown from the factory), kept in this browser.

## Themes

The header has a theme list, also on the sign-in page. The main theme, SYNWAVE, is made of the white, silver, red and black of the logo; there are more dark
and light ones, two of high contrast, and "Follow the system", which takes SYNWAVE or SYNWAVE light by the setting of the computer. The choice is kept in the
browser. A theme only changes colour tokens (`src/themes.css`, catalogue in `src/themes.json`, shared with SYNWAVE-ANDROID): alarm, RF and data-quality states
keep their shapes, signs, words and patterns in all of them.

## Drawings and figures

- **Signal chains.** The dashboard, FM and DAB draw the chain of the channel (source, processing or encoder, RDS or multiplex, modulator, transmitter) from the readings of the server. Each block says its state with a sign and a word; choosing it opens its figures, choosing it again closes them. Synchronisation and Network draw their links the same way.
- **Cards, rings and steps.** Figures are shown as tiles, shares of a whole (capacity, memory, disk, checks passed) as rings, the outputs as cards and the order of the transmitter as steps. A ring with nothing read stays empty and shows a dash. Small lines on the dashboard tiles show the values received while the page is open.
- **Folded text.** "What is this" opens the explanation of a panel, "Details" the notes of a server setting, "All readings" the full telemetry table of the dashboard; the Help topics open one by one and the search opens what it finds.
- **Narrow screens.** Tables become one card for each row and the chains run from top to bottom. Animations follow the setting of the system that reduces motion.
- **Folding cards.** The panels of RDS, Programme, Security, Analyzer, Settings and Configuration are cards with an icon that fold by their title. The groups of the settings also have an index of tiles.
- **Programme week.** The timetable is a strip of 24 hours for each day, with the present time marked. Choosing a block shows the entry.
- **Histories and figures.** Security draws the audit entries over time, the Analyzer draws the received signals as bars and the values of the channel since the page was opened.
- **Diagrams that are touched.** Emission draws the path browser, server, unit and destination, and counts down the arming on a ring; the RDS page shows what the encoder would take as a receiver display.

## What is shown

| Area | Content |
|---|---|
| Header | Connection, transmitter state, RF condition, user and role, critical alarms, request to mute RF, Stop |
| RF | Emission screen (simulated): arm towards the dummy load or the antenna, the arming summary with its time limit, activation; each order as requested, confirmed, not confirmed or refused. Needs the server with `SYNWAVE_ARM_ENABLED` and the permissions `arm` and `transmit` |
| Dashboard | Transmitter status panel (state, RF condition, telemetry summary, time reference and time left without it, "local only" lock, active alarms with acknowledgement), subsystem health, configuration generation, transmit conditions not met, telemetry |
| Profiles | Configuration transaction. Profiles themselves are not implemented |
| FM | Per channel: frequency, input levels and peaks, processing, MPX spectrum, pilot, deviation and RDS data, as the server reports them. A missing value is a dash. It only reads |
| DAB | Per channel: ensemble, services, sub-channels, capacity in CU, ETI, EDI, time stamps and error counters, under the same rules. It only reads |
| Settings | Every setting of the server catalog and the alarm limits, with search; a change is all or nothing, confirmed when it is not live, and the last one can be undone. Under the days of history kept it says how many the disk of the equipment has room for. What the role may not change is locked, and so is what needs RF off while that is not confirmed |
| Analyzer | What the RF analyzer received, as the server passes it on: state of the link, channel figures, live spectrum and waterfall (zoom and drag with mouse, fingers or keys, two markers and their difference, pause, max hold, average, band names, PNG and CSV export), FM and DAB figures and the DAB mask alarm. Levels are relative and uncalibrated, a synthetic signal is marked, and a missing value is a dash. A tuner card changes the frequency, the width seen and the gain of the receiver (engineer, administrator or the maintenance account; reception only). The address of the analyzer is set on the server |
| Programme | Labels, texts, audio source and announcements in force, the next changes, the weekly grid and events; manual override (operator, engineer) and editing of the timetable (engineer). It never starts transmission |
| RDS | What the encoder would take, traffic announcements with a time limit (operator, engineer), the emergency warning (see below), the settings in five profiles (see below), the data sources and the settings text for the encoder. Nothing is sent to an encoder and nothing has been checked on a receiver |
| Nodes | The modules of the unit (simulated), which are enrolled and how each one is: online, not heard, fault, another unit at its place or two at one place. An administrator enrols the exact unit shown and removes it, each with a confirmation; the server needs the node routes. It never starts transmission. Below, the network input modules (simulated) with their type, serial number and fingerprint: authorized, new or not seen; a role with the `administer` permission authorizes the fingerprint shown or revokes it, each with a confirmation |
| Alarms | Active alarms and the closed ones with when they closed and how long they were open, acknowledgement (also after closing), clearing of latched faults, optional browser notices, events since the session started. Below, the notice channels of the server (webhook, syslog, e-mail, Telegram): which are on and how they are doing; an administrator can queue a test notice |
| Validation | The preflight check of the server: each condition of the transmitter and of the server with its result. It only reads |
| Synchronisation | Time reference, time left without it with its confirmed renewal, and the alarms about it |
| Network | Discovery and pairing of phones by QR (administrator), station service, EDI destinations, output files, MQTT and the EDI reception with its switches |
| Configuration | For an administrator, every setting of the server in groups (session duration among them), and in a second tab the settings of the transmitter |
| Continuity | The offers to resume after a mains cut and to stand in for the other unit, with their state, and the two units as a diagram (see below) |
| Recorder | What the recorder of the computer keeps, over time, with its marks, a copy of a period, and the captures of the black box (see below) |
| Security | The account, the users, the roles and permissions, and the audit drawn over time |
| About | Versions, services the server declares, author, license and source code |
| Help | The help of every screen (sign-in, header and each area), with search, safety notes and the versions of Studio and server. Each screen also has a "Help for this screen" button. |
| Maintenance | For an administrator: server information, health, log and diagnostics to download, restart when switched on; program updates from GitHub or from a package with its signature, at once or at a set time, and the return to the previous version, each confirmed twice. A service user sees the updates only |

The other areas are empty.

The request to mute RF and the clearing of a latched fault are sent only after a confirmation, and only offered to a role that may do them. Neither leads to
transmission. The panel says whether the request was only made, was confirmed by a reading or was not confirmed, when the server reports it; without a report it says so. The mute request stays offered when the server does not answer; the RF condition, not the request, says what the RF does. The server clears a
fault only when its cause is verified gone.

Freshness is also judged in the browser: a reading that stops arriving is shown as stale after 3 s (or three sample periods), and state older than 6 s as
unknown. These are display rules, not limits of the equipment.

## Schedule grid and equipment profile

The **Schedule grid** page (group Signal) draws the grid of the server: the seven days and a column for holidays, one block for each slot, what is in force now and where each field comes from, the next seven days, the dated events, the holidays on a strip of the year and the defaults. It is off as shipped. Choose a block to open it, or the plus of a day to add one. Saving, turning the grid on or off, discarding, deleting and replacing it with a proposal from the earlier timetables are each confirmed. Changing it needs the permission `configure`.

Studio follows the equipment profile of the server (`GET /api/v1/equipment`). On a unit fixed for FM only the DAB and Broadcast pages, the DAB outputs, meters, figures and settings are hidden; on a unit fixed for DAB only the same happens with FM and RDS. Nothing is deleted: hidden values stay in the grid and in the settings. With no profile fixed, a mixed one, or a server without the route, everything is shown. A profile the server cannot read is announced in the header. About shows the profile as a card. Studio does not fix the profile.

## Continuity, recorder and roles

These screens use parts of SYNWAVE-SERVER that are off as shipped. While the server has one off, its screen says so and names what switches it on; with an older server it says that the server does not offer it. A value that was not read is a dash.

- **Continuity** (`continuity.enabled`, with the supervisor). Each offer shows where it stands (waiting, offered, taken) with the reason the supervisor gives. It is never taken here: with an offer made, arming switched on and a role that may arm, the button opens the emission screen, where a person arms and activates with the usual confirmations. The two units are drawn with their last reports.
- **Recorder.** State of the recorder, files and marks of the last hour, 6 hours, 24 hours or 7 days on one time line, download where the server hands files over, adding a mark (permission `acknowledge`) and asking for a copy of a period (permission `configure` or `administer`), after a confirmation.
- **Black box**, on the same screen. The captures with their cause and the time each file was written, to download or to keep.
- **Roles and permissions**, in Security, for an administrator. A grid of actions and roles with the users of each role. It can be changed only where the server has that switched on; locked rules cannot be ticked, a change is confirmed before it is sent and can be taken back to the security file.

## Test against the server

With SYNWAVE-SERVER built next to this repository (or in `SYNWAVE_SERVER_DIR`):

```bash
npm run test:server
```

It starts the server on port 8479 with users and tokens made for that run only.

## Server restart, addresses, analyzer service and backups

Restart is offered in Maintenance and in the Server tab when changes wait for it: Studio orders it after a confirmation, waits until `/api/health` answers again and asks you to sign in again. The server refuses it when it is switched off, when it cannot restart itself and during the first seconds after a start (Studio says how long to wait).

Of an address that may carry a secret (MQTT broker, webhook) only a part is shown. It is sent only when you write a new one; "Switch off" sends an empty address.

Maintenance also switches the RF analyzer service of the computer on or off (the installation has to offer it), checks a backup file without restoring it, and after a restore says which server settings wait for a restart or could not be taken.

## Two-step verification and recovery codes

In the Security area, "Switch on" asks for your password and shows a QR code and the secret. Scan the code with an authenticator application (or type the secret) and enter the code it gives. The QR code is made in the browser; nothing is sent to other services. Ten recovery codes are then shown once: keep them away from the device with the authenticator. At sign-in, a recovery code goes in the same field as the one-time code and works once. The area says how many are left and makes new ones with your password, which cancels the old ones. Without codes or application, an administrator can reset the two-step verification of a user.

## Alarm notices

In the Alarms area, "Notify me in this browser" shows a notice for each new active error or critical alarm that nobody has acknowledged. It is off until asked for, the choice is kept in this browser, and the alarms already there when the page loads are not announced. It works only while the page is open and needs HTTPS or localhost. For a notice with no page open, use the signed webhook of SYNWAVE-SERVER.

## RDS

Each user chooses a profile at the top of the settings; the server remembers it. A profile only changes what the page shows: saving still needs the
permission to configure, and going down a profile deletes nothing. Choosing RDS2 grants nothing and switches nothing on. With a server that does not
keep the choice, it holds for the session.

| Profile | Adds |
|---|---|
| Basic | Name (PS), PI, programme type, radio text, traffic programme |
| Intermediate | Alternative frequencies, clock time, music or speech, ways of showing the name (timed frames, scrolling, word by word, blocks), radio texts in turns, placeholders for time, date, day and frequency |
| Advanced | Other stations (EON), group sequence, texts by time of day, saved presets, timetable, data sources (MQTT, web answer, stream title, watched file) |
| Complete | Injection level |
| RDS2 | Everything of Complete and the plan of the RDS2 additional carriers (off as shipped, simulation only). The other four profiles hide it |

The receiver preview moves as each mode would and can be shown at another date and time. It is drawn from what is typed, not read from a receiver.
The name is static from the factory. The broadcast standard IEC 62106 advises against scrolling it.

Marked on screen as not sent yet, because the encoder gets a fixed name and radio text: the moving name modes and the turns of radio texts. Shown switched
off: programme type name, long name, country and language codes, RadioText Plus, free groups, ODA, TMC and UECP. Data sources never switch a traffic
announcement on. These settings need a SYNWAVE-SERVER of the same generation; with an older one Studio offers what that server knows.

## Emergency warning (EWS)

At the top of the RDS page, on a server that offers it (`GET` and `POST /api/v1/ews`). It can be launched and ended from here or from the screen of the equipment.

1. An administrator switches it on in the server settings (off as shipped).
2. A user whose role may change the programme (permission `programme`: operator and engineer unless the security file of the server says otherwise; an administrator does not have it by default) switches on "Emergency warning (EWS) from this Studio". It is off as shipped. The first time it sets a technician code of 4 to 12 digits.
3. "Launch warning" shows the text and the longest time of the warning and asks for the code and a confirmation. Ending asks for a confirmation, and for the code while the switch is on.

The switch and the code are kept in the browser, the code only as a salted hash; five wrong tries make it wait fifteen minutes. The code stops a person at an open browser, nothing more: the server checks the permission of every order and writes it in its audit. A forgotten code is removed by clearing the data of the site. With the switch off a warning can still be ended, after a confirmation. The server is simulated: nothing is transmitted.

## Output level timetable

On the PA page, when the server offers it. It only lowers the level set for the transmitter, never switches RF on and is off from the factory. Basic: a day
and a night level. Intermediate: slots by weekday. Advanced: date exceptions, the level of the hours left and a manual override until a time. Complete: a
ramp between levels. The licensed limit is set by whoever may change the level ceiling; a level written by hand above it, in
Settings or in the timetable, is refused and Studio says the limit. The level is that of the simulated output.
