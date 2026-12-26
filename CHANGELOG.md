# Changelog

All notable changes to this project are documented here.

## [Unreleased]

## [0.1.7] - Audio processor and listening, the signal chains and the clock of the screens

- Simulated data: one yellow S in the top bar in place of the words in a corner; its words show on hover, a long press or keyboard focus.
- Project manifest: maturity `functional` and evidence `bench`. The notes and the README files say what has been seen on real hardware and what is still simulated.
- README: screenshots taken again from the current Studio with a simulated server, with new ones of the audio processor and the schedule grid.
- Signal chains: the block after the modulator is the amplifier, followed by its output; the stereo multiplex and RDS are one block, MUX Stereo + RDS, or RDS/RDS2 when the RDS2 carriers are on, with the RDS symbol, also on the RDS page (RDS symbol © EBU and BBC).
- Clock of the screens: the source of the time is chosen here, internet (NTP) or the time of the computer, which is marked when the computer has not synchronised it.
- Maintenance: the clock of the screens (time zone, internet time and time server) is shown and set here, on a server that has it.

- Audio processor page: a listen and meters card with the levels at the stream, encoder and processor points, and listening to one point at a time in the browser (off as shipped; who may configure switches it). Input, output or both chosen with icons; power, bypass, save and delete are icon buttons with their names in eight languages.
- Signs in place of words on the everyday buttons (save, cancel, confirm, refresh, add, remove, edit, download, undo, zoom and more) and in the header state chips. The words remain the name of each button and show as its tooltip on hover, keyboard focus or a long press, in the eight languages. Orders that change or stop what goes on air, restart or replace something keep their words next to the sign and keep their confirmation.
- Audio processor page, FM and DAB apart, one unit for each channel: which processor is controlled, switch, bypass and presets, input and output meters, loudness, gain of each stage, spectrum, deviation and MPX power, and a card for each stage. Needs a server with `/api/processor`; off as shipped and over a simulated signal.

## [0.1.6] - Station grid, multiplexer control, encoder source cards and RDS2 profile

- Audio sources of the DAB chain: a card for each source, with a backup input and its times, a test signal (tone, sweep, noise, left and right) and a stereo alarm, each off until chosen and offered only when the chain service takes it; a test signal is warned of before applying.
- Packet data sources can be chosen and edited by address, and the sources in use show the backup state and the stereo fault. Eight languages and tests.

- RDS editor: a fifth profile, RDS2, shows everything of Complete and the plan of the RDS2 additional carriers; Basic, Intermediate, Advanced and Complete now hide that plan. It is a view only: it grants nothing and switches nothing on, and with a server that does not keep it the choice holds for the session. Eight languages, help and tests.
- Multiplexer remote control on the broadcast page, for who may configure or administer: what the multiplexer says it holds, one card for each service and sub-channel, and the orders the server passes on (names, programme type, announcements, inputs, output destinations, reading the file again and reconfiguring), each confirmed first. Off as shipped; shown when the server has it.
- Input supervision on the FM page: the source in use, the counters of the output and one card for the primary and the backup input with its health. Shown when the server gives it.
- Audio sources of the chain: the psychoacoustic model, the change of sample rate of a file and the rate of a raw file, offered when the chain service takes them; applying the list from Studio no longer removes them.
- FM only or DAB only: the carrier frequency counts as FM, so a DAB unit no longer shows it, its group on the dashboard is not named after FM, and the list of all readings, the time left without reference, the RF analyzer (figures, history, comparison, limits and block list) and the help follow the profile.
- More visual pages: bars for the figures of the RF analyzer and the output level ceiling, cards for the programme in force and the coming changes, the emission screen, the warning, the profile transaction, the account and the server settings; long explanations fold under "What is this".
- Schedule grid: a new page for the single grid of the server, with the week and a holiday column as a board of blocks, what is in force and where it comes from, the next seven days, dated events, a year strip of holidays and the defaults. Turning it on or off, saving, discarding, deleting and taking a proposal from the earlier timetables are confirmed first; changing it needs the permission to configure. Shown when the server has it.
- Equipment profile: on a unit fixed for FM only or DAB only the menu, pages, figures, outputs and settings of the other band are hidden, and a chip in the header says so; nothing is deleted. With no profile, or a mixed one, everything is shown. A profile the server cannot read is announced in the header. About shows the profile as a card.
- The refusal MODE_NOT_SUPPORTED is told in words, and the permission factory is named in the roles.

## [0.1.5] - Visual cards, continuity, recorder, roles and RDS2

- Configuration of the server: names and help in eight languages for the settings of continuity, recorder, black box, role editing, multiplexer remote control and the area and restart of a warning, which showed their raw keys.
- Continuity screen: the offers to resume after a mains cut and to stand in for another unit, with where each one stands, the reason of the supervisor and the two units as a diagram. An offer is only taken on the emission screen; the screen is off while the server has it off.
- Recorder screen: the state of the recorder, its files and marks on one time line, download, marks added by hand and a copy of a period after a confirmation.
- Black box on the recorder screen: the captures with their cause and size, to download or to keep.
- Security: the roles and permissions of the server as a grid of actions and roles, editable where the server allows it, with a confirmation and the way back to the security file.
- Programme: the week is drawn as a strip of 24 hours for each day with the present time marked, and choosing a block opens the entry.
- Security: account figures, a card for each user and the audit entries drawn over time.
- RF analyzer: the received signals as bars and the values of the channel drawn since the page was opened.
- Settings and server settings: an index of groups as tiles, groups that fold, and switches that show on or off with their own mark.
- Configuration: the life of a profile drawn as steps, what is in use as a card and the results of the checks as marks.
- RDS: what the encoder would take is shown as a receiver display, with announcements, editor and encoder settings in cards that fold.
- Emission screen: the path browser, server, unit and destination as a diagram, and the time left of an arming as a ring.
- RDS: the plan of the additional carriers of RDS2 is set and shown in the complete profile, with the order text an encoder would be given. Off as shipped, simulation only; shown when the server has it.
- RDS data sources: a TCP line source and the filters that remove text in brackets, ignore short items and hide an item by a word. Shown when the server has them.
- One notice of simulation, in a corner of every page, shown only while something does not come from hardware. It replaces the labels, chips and sentences about simulation repeated across the screens, in the eight languages; saved files still say it.

## [0.1.4] - Visual pages and emergency warning from the browser

- Signal chains drawn on the dashboard, FM and DAB (source, processing or encoder, RDS or multiplex, modulator, transmitter): each block tells its state with a sign and a word and opens its figures when chosen. Synchronisation and Network draw their links the same way.
- Readings are shown as tiles across the screens instead of lines of text; a figure that was not read keeps its dash and simulated ones keep their mark.
- Dashboard: small lines of the values received on the metric tiles, and the full telemetry table folded under "All readings".
- All outputs: one card for each FM station and DAB multiplex, with its frequency large, its state and, when the server gives it, the capacity ring.
- Rings for DAB capacity, memory, disk and the checks passed by Validation; alarm counts as tiles by severity.
- Emission screen: the order disarmed, armed, on air drawn as steps with the present one marked. Nodes and equipment cards carry an icon for their kind.
- Explanations are folded under "What is this", the notes of each server setting under "Details", and the Help topics open one by one with their icon.
- Narrow screens: tables become one card for each row and the chains run from top to bottom; reduced motion and forced colours are respected.

- Emergency warning: it can now be launched and ended from the RDS page too, as from the screen of the equipment. Off as shipped: a switch kept in the browser, its technician code (4 to 12 digits, with an eye to show it, five wrong tries make it wait fifteen minutes) and a confirmation to launch; the server checks the permission and audits every order. The page says when the role lacks the permission `programme` (an administrator does not have it by default) or the server has the warning switched off.

## [0.1.3] - Updates of every part from the browser, FM history and campaigns, and emergency warning state

- The validation page counts what blocks, warns and passes and marks every check with its own shape as well as its word; the alarms of the synchronisation page carry the same severity marks as the rest.
- RF analyzer: what SYNWAVE-BROADCAST generates is shown beside what the analyzer receives (deviation, MPX power, pilot, RDS deviation and RDS texts), with a mark when its status is old or cannot be read.
- RF analyzer: a page of measurement campaigns (switch, campaigns, runs, reports in CSV and PDF and the comparison of two runs) and a page of FM history with its statistics and verdicts of ITU-R SM.1268.
- Emergency warning: the RDS page shows whether it is switched on and the one in force, which can be ended after a confirmation; its switches are in the settings of the server. It is launched only from the screen of the equipment.
- RF analyzer: the FM figures, the FM ITU mask and the deviation history are named among the parts that can be switched, and figures switched off are shown as switched off instead of `off`.
- RDS: day and month names in ten more European languages.

- Operating system packages (Debian), for an administrator: check, the list of what would change, upgrade in two steps with a warning that the programme may be cut, restart pending and the log of apt.

- Updates: besides the server and Studio, every program of the machine is listed with its installed version and can be searched on GitHub, uploaded (also the analyzer wheel), installed and taken back.

- Live stations: choose the general loudness leveller and the one of each station, see which one levels each, and switch writing ETI and EDI to files on or off; the language list is the one of the station service.
- Every password, passphrase and token field has an eye that shows what is typed and hides it again; a test stops a secret field without one.
- The language of a service (live stations and multiplex file) is chosen among all the codes of ETSI TS 101 756, with a search by name or code. The languages of the screen stay eight.
- Server restart from Studio waits until the server answers again and asks to sign in again, and says why a restart was refused (switched off, not possible, or too soon after a start).
- Maintenance switches the RF analyzer service of the computer on or off, with a confirmation.
- Configuration of the server: the new settings of updates, sign-in, audit and addresses, with their names in eight languages. An address of which only a part is shown is sent only when a new one is written, and can be switched off.
- Backups: check a file without restoring it; after a restore, the server settings that wait for a restart or could not be taken are said.
- Screenshots of the README taken again from the current Studio: new sign-in and frame, level meters, the encoder of each station, the settings of the server, About, Validation, Synchronisation, Network and the live spectrum of the RF analyzer. All values in them are simulated.

## [0.1.2] - Choose the encoder of each station and see what each one does

- The three empty screens of the menu now work: Validation (the preflight check of the server, condition by condition), Synchronisation (time reference, time left without it with its renewal, related alarms) and Network (discovery and pairing of phones by QR, station service, EDI destinations, output files, MQTT and the EDI reception with its switches). Eight languages, with help.

- Configuration menu (the former Settings): for an administrator, a Server tab draws every setting the server offers on `/api/admin/settings` in groups, the session duration among them, with a name and help for each one in eight languages, limits, factory value, origin and whether a restart is needed; changes are confirmed before they are saved. A server without that route is told as such. The transmitter settings stay in their own tab. Eight languages.
- New About screen: versions of Studio and of the server, installed components, services the server declares, services of the computer, author, license and links to the source code. Eight languages, with help.
- The sign-in page says why it came back: the server restarted, the server ended the session, or the remembered session is no longer valid.
- Streaming stations: the form of a station is brought into view when Edit or Add is pressed, and each card shows the encoder that codes it now.

## [0.1.1] - Choose the encoder of each station and see what each one does

- Listening to a station or to the preview no longer breaks up when the server is busy: the player keeps a cushion of 1.2 seconds (before, 0.25) and accepts up to 3.5 seconds waiting. The sound starts about a second later.

## [0.1.0] - Choose the encoder of each station and see what each one does

- Streaming stations: the encoder of each station can be chosen (the general one of the service, SYNWAVE-ENCODER or ODR-AudioEnc), with only the options that apply, the reason for what is greyed out, only the channel modes and bit rates the encoder publishes, the psychoacoustic model where it applies, a table of what each encoder can do and the encoder that codes it now. A station service that does not publish its encoders offers no choice and the screen says so. Eight languages.
- The browser test of the stations installs SYNWAVE-ENCODER too, as a real installation does, so it runs with the encoder the station service uses from the factory.

## [0.0.9] - New sign-in, professional layout and smooth level meters

- Sign-in screen redone: a centred card with the logo, user name and password in view and the access by token as a second option, show or hide the password and a warning for Caps Lock. Eight languages, with help.
- New frame: menu with the logo that can be folded (kept in the browser), name of the section in the top bar, a foot bar with host, link, version, simulation, user, sign-out and clock, and a head with figures on the dashboard that open their area. Eight languages.
- Levels console on the dashboard fed by the level stream of the server: meters per source and chain, deviation and multiplex power. It can be hidden (kept in the browser). Needs a SYNWAVE-SERVER with the level stream.
- Level meters rebuilt: canvas instruments that move at the frame rate of the screen with real ballistics (VU needle and PPM bar), peak hold, clip lamp, scale in dBFS with zones, stereo. Without readings they show none and computed readings are marked as simulated. The VU needles can be switched off and the level of 0 VU chosen (-18 dBFS from the factory); both are kept in the browser. The same component in both Studios.
- FM area: audio meters and gauges for deviation, pilot and multiplex power; the bars of the readings are drawn as segments.

## [0.0.8] - Certificate check for each streaming station

- CI: the CodeQL actions are updated to their current revision, and TypeScript is updated to 7.1.2.
- Streaming stations: the certificate check of `https` addresses is switched for each station, with a warning when it is off and for HLS playlists (only the written address is checked), also in the stream test and in the audio sources of the DAB chain. Needs a station service that offers it; eight languages.

## [0.0.7] - All outputs page, RDS editor profiles, multiplex sources and RF analyzer views

- The paths of the multiplex routes are written whole, so the parity check of the screen reads them.

- New page "All outputs": the 8 FM stations and 4 DAB multiplexes at once, each switched on or off after a confirmation. The multiplex editor chooses which of the four multiplexes it applies to, and the DAB page shows the chain service of each. Eight languages. Simulation; needs a server with `GET /api/v1/outputs`.
- Multiplex page: editor of the audio sources of the DAB chain (file, stream, sound card, AES67 or RTP, channel modes of each codec, SBR, silence report, TLS certificate check), applied through the server after a confirmation and with its switch, and a table of the sources in use with codec, input, channel mode, audio state, restarts and VU levels; a user who only reads gets no address.
- RF analyzer: the DAB and FM spectra drawn against their masks, the transmitters identified (TII) with level and delay, and a card with the limits that raise alarms (switch and value of each), the switches of the analysis and the SIMULATED faults of the synthetic signal; eight languages, help included. Needs a server and an analyzer that offer them; tried with stand-ins and the simulation only.

- README (eight languages) and architecture page: what the repository does today and the current number of automated tests.
- CI: a push starts the workflow only on `main`, so a pull request is checked once; the test against the server is run on a development machine.
- Network settings (ZeroMQ, live changes, further EDI destinations) are applied from Studio, both for the DAB chain (Multiplex file) and for the live stations (Outputs, switch `network`); a station can take its audio from an external encoder. New alarms and refusals in the eight languages, corrected HE-AAC and channel mode texts, and a change of only the channel mode no longer warns of a multiplexer restart. Needs SYNWAVE-SERVER with these routes.
- Streaming stations: the editor is split into services, sub-channels, outputs and functions, with a capacity bar by sub-channel, the channel mode (greyed out where the codec or the server does not take it), confirmations before changes that interrupt a running output, and a switch for every function (needs SYNWAVE-SERVER with these switches).
- Multiplex file: the capacity is drawn by sub-channel, and "Network inputs and outputs" writes the `chain.conf` lines for ZeroMQ encoder inputs, further EDI destinations and live changes of the multiplex. All off until chosen; they cannot be applied from Studio.
- DAB page: further EDI destinations, live multiplex changes, ZeroMQ encoder levels and the input state "switched off", when the chain reports them.
- Settings and output level timetable: a level above the licensed limit is refused by the server, and Studio says the limit in the eight languages.
- PA page: output level by time of day, in four profiles: two slots, weekly slots, date exceptions with a manual override, and a ramp; licensed limit and week view. Needs SYNWAVE-SERVER with it; simulated output only.
- RDS: the settings are shown in four profiles that each user chooses (basic, intermediate, advanced, complete), with help by each field; a lower profile deletes nothing.
- RDS: ways of showing the station name (timed frames, scrolling, word by word, blocks, alignment), radio texts in turns, and placeholders for time, date, day and frequency, with an animated receiver preview. What the server does not send yet says so.
- RDS: saved presets, a weekly timetable with date exceptions and a manual override, texts by time of day, and data sources (MQTT, web answer, stream title, watched file) with a test button. All can be switched off. Needs SYNWAVE-SERVER with these settings; not tried against any receiver.
- Streaming stations: the help of the HE-AAC box and the general help follow the station service, which no longer asks for SBR at 48 kbit/s or less and only takes streams of your own network when they are named in `private_networks`.
- Settings: under the days of history kept, Studio says how many the disk of the equipment has room for, and why a larger number was refused (needs SYNWAVE-SERVER with `history_space`).
- RF analyzer: the maintenance account (role `service`) may also tune the receiver (reception only).

- Streaming stations: the alarm of an address the station service refuses (outside the internet and not permitted) is said in words, in the eight languages.
- Streaming stations: a station without a logo is no longer asked for one; a panel opened while the multiplex name is being saved stays open; on a phone the menu is one row that slides, and the help button stands beside the title.
- Broadcast page: where the server has streaming stations, the live stations and the multiplex file of the editor are two parts, shown one at a time.
- Streaming stations: a logo can be chosen while a station is added; the form being edited takes the whole width, gets the cursor and shows why an order was refused next to its Save button; the state of the multiplexer is said in words, in the eight languages, and the source changes show the local time of day.
- A browser test in GitHub Actions makes a multiplex of ten streaming stations with the real server, multiplexer and encoders: names, texts, logos, changes, saving, stopping, starting, level meters and listening to every one. Synthetic streams only; nothing is transmitted.

## [0.0.6] - Level ceiling, DAB chain card and built-in help

- RF analyzer: tuner card (frequency with steps and DAB blocks, width seen, gain) for the engineer and the administrator, reception only, in the eight languages; the picture is now asked for every 500 ms (it was 1000). Needs a server and an analyzer that offer tuning; tried with a stand-in server only.

### Multiplex editor and level meters (Broadcast, streaming stations)

- The multiplex is made and changed from Studio: name, short name, EId and ECC; add, edit, remove and reorder stations; DAB+ or DAB (Layer II) and error protection; capacity used and free; start and stop of the output.
- Whole multiplexes are saved, loaded, duplicated, deleted and started empty; the page says whether the one in use is saved, what restarts the multiplexer and asks before anything is interrupted or lost.
- Broadcast level meters for every station and for a stream under test, with RMS, held peak, full scale lamp and silence; a station without audio says that there is no data.
- Refusals of the station service are said in the eight languages.

- Streaming stations: HE-AAC (SBR) can be chosen for each station when adding or editing it, off as shipped, with help in the eight languages saying that it has only been checked with software decoders. The box is greyed out, and nothing is sent, until the station service of the server says that it offers it.

- Streaming stations: HE-AAC (SBR) can be chosen for each station when adding or editing it, off as shipped. The help, in the eight languages, says what the encoder chooses with the box off (HE-AAC v2 up to 48 kbit/s, HE-AAC from 56 to 80, AAC LC from 88), what ticking it changes (nothing from 56 to 80, SBR instead of AAC LC from 88, no parametric stereo up to 48, which may sound worse) and that it has only been checked with software decoders. The box is greyed out, and nothing is sent, until the station service of the server says that it offers it.
- RF analyzer: live spectrum and waterfall in one view, with zoom and drag (mouse, touch and keyboard), two markers with the difference between them, marker to peak, pause, max hold and average that can be restarted, level range, FM band and DAB block names, and export to PNG and CSV. The server is asked every second. Simulated data is written across the picture and in the CSV. Levels are relative and uncalibrated. Eight languages, help included. Tried on synthetic data only.
- RF analyzer panel: the list of signals found (frequency, width, level, estimated signal to noise ratio, band and DAB block), max hold and average over the spectrum, the signal to noise ratio of the channel and of DAB, the DAB constellation and impulse response. Eight languages, help included. An analyzer or a server that does not give them leaves them out. Tried on synthetic data only.
- Streaming stations: the administrator, as well as the engineer, is offered to add, change and remove them (needs a server that allows it).
- Broadcast area: DAB+ streaming stations of the server computer. They are added, changed and removed (stream and backup address or fallback file, names, programme type, language, identifier, bit rate, loudness), with their logo, live level meters, the source in use, the stream title and the alarms; each one can be heard in the browser or on the audio output of the server computer. Eight languages, help included. It needs a server with those routes set up for it. There is no radio output and nothing is transmitted; not tried on hardware.
- README (eight languages) and architecture page: the live spectrum and waterfall of the RF analyzer, with a picture taken with a simulated signal, and the number of automated tests.

## [0.0.5] - Level ceiling, DAB chain card and built-in help

- README (eight languages): the screenshots taken again with the new layout; inside cards, a unit or a checksum is no longer written in capitals.
- Dashboard: the readings that matter (amplifier power, VSWR and temperature, supply voltages and consumption, carrier frequency and FM deviation, DAB capacity and lost ETI frames and EDI packets) as tiles at a glance, in the eight languages, each with its simulated or old mark; the whole telemetry table scrolls in its own window on a wide screen.
- New layout: a side menu grouped by areas (station, signal, RF and power, connections, system) with an icon for each, a top bar with the state at a glance, stop and RF mute set apart, and cards, tables, forms and error states with one shared look in every theme. No control or permission changes.
- Broadcast area: the multiplex of the editor can be applied to the DAB chain service of the server computer and taken back, by a role that may configure, after a confirmation, with what became of the order; eight languages, help included. It needs a server with those routes set up for it. Simulation only. A browser test runs it against the server and the multiplexer of SYNWAVE-MUX.
- Emission area: the ceiling of the output level is shown and changed after a confirmation, only as the role may (needs `level_ceiling`), in the eight languages, with its help; a refused arming for lack of a ceiling says so. Simulation only.
- Security area: an audit answer without its list of entries shows an error instead of breaking the screen.
- The list of permissions knows `level_ceiling`, the one that raises the ceiling of the output level.
- Help inside Studio for every screen (sign-in, header and each area), in the eight languages: a "Help for this screen" button on each one and the Help area with search. It says what each screen does, what is simulated and which areas are not implemented yet. A test fails when a screen has no help.
- Power panel: with a server linked to the supervisor it also shows the service USB, the front LEDs, the fan test, whether the fan hours are saved and the notices, marked as simulated and as unknown when not said; the loads switched off are written in words. Eight languages.
- Status panel: without the time reference, whoever may arm can renew the time left, for FM only, after a confirmation, in the eight languages. The server refuses it while DAB is enabled; nothing is armed or transmitted. It needs a server with that route.
- DAB area: a card for the DAB chain service of the server computer (ensemble, sub-channels, frames, restarts and the age of the data), in the eight languages, marked as simulated. Old or unreadable statistics show no figures. It appears only when the server is set to read them.
- README and architecture page written again from the shared sources: the number of automated tests of the CI, and the analyzer and notice channels in the eight languages.
- Test against the server: the operator permissions that a newer server adds for arming and transmitting are accepted.
- Emission screen in the RF area, in the eight languages: ask to arm (towards the dummy load unless chosen), read the summary and its time limit, confirm and activate; each order shows whether it was requested, confirmed by a reading, not confirmed or refused. A Stop button is always in the header. Arm and activation need their permission and a confirmation, are off unless the server switches them on and are simulated: nothing is transmitted.
- Analyzer area, in the eight languages: link with the RF analyzer, channel figures, spectrum and waterfall, FM and DAB figures and the DAB mask alarm. Levels are relative and uncalibrated, a synthetic or unknown origin is marked, a missing value is a dash, and what stops arriving is shown as old. It needs a server with the analyzer routes.
- Notice channels in the Alarms area, in the eight languages: which of webhook, syslog, e-mail and Telegram are on, what waits, what was sent or dropped and the last error; an administrator can queue a test notice. It needs a server with the notification routes.
- FM and DAB areas, in the eight languages: per channel, input levels and peaks, processing, the MPX spectrum, pilot, deviation and the RDS data; ensemble, services, sub-channels, capacity in CU, ETI frames, EDI packets, time stamps and error counters. A missing value is a dash, never zero, simulated figures are marked, and what stops arriving is shown as old. They need a server with those routes.
- Settings area, in the eight languages: every setting of the server catalog, alarm limits included, with search and a channel chooser; changes are sent whole on the generation they were made on, confirmed when they are not live, and the last one can be undone. What the role may not change, or what needs RF off without it being confirmed, is locked. No setting turns RF on.
- README (eight languages): pictures of the FM, DAB and Settings areas, the other screenshots taken again, and the number of automated tests.

- README (eight languages): pictures of the multiplex editor and of the PA and power panels, what they do and the number of automated tests.
### Added

- The PA and Power areas, in the eight languages: forward and reflected power, standing wave ratio, temperatures, fans, supply voltages, currents and consumption as cards with their quality, a meter against the provisional limits and a graph of the readings received since the page was opened. A reading that does not say it comes from hardware is marked as simulated, and a missing value is never shown as zero. They need a server with the catalog route. The dashboard table tells the instances of a quantity apart.
- In the same areas, the history that the server keeps of any of those numbers, over one hour to seven days, with the lowest and highest of each span, and its export as CSV. It needs a server with the history routes.
- A DAB multiplex editor in the Broadcast area, in the eight languages: ensemble, sub-channels with their protection (EEP set A or B, or UEP) and bit rate, DAB+ and DAB audio held to the protection each one allows, services with labels, announcements and components, the capacity used of 864 units and every problem found. The draft stays in the browser; it opens and saves the JSON document of the multiplex configuration and the `multiplex.conf` of SYNWAVE-MUX. Nothing is sent to the equipment.

- README (eight languages): the quick facts give the number of automated tests. The list of repositories includes SYNWAVE-IOS.

### Changed

- The project manifest and the texts of the README files (eight languages) describe what the repository does today in place of calling it a skeleton.
- README screenshots taken again from the running Studio with the current areas and dashboard. The screenshot script scrolls to the top before a full-page picture.

## [0.0.4] - Inputs, contents and node pages

### Security

- `vite preview` serves the built Studio with a content policy and with headers against framing, sniffing and referrers, and the development server with the latter (`SYNWAVE_SECURITY_HEADERS=0` switches them off).
- A part of a live message that has another shape than expected (a snapshot without its readings, readings that are not a list) is dropped instead of being handed to the page.

### Added

- The network input modules in the Nodes area, in the eight languages: which are authorized, new or no longer seen, and authorizing or revoking one with a confirmation for a role that may administer. It needs a server with the input module routes; an older one is told as such.
- The public key that verifies the signed release packages (`docs/synwave-update-key.pem`) and how to check a download (`docs/VERIFYING_DOWNLOADS.md`).
- The role `auditor`, in the eight languages: it can be given to a user, and signing in with it shows only Security and Help, without asking for any status. It needs a server with that role.
- A check of the hash chain of the audit (`GET /api/v1/audit/verify`): intact or the line where it breaks, and the lines older than the chain. An older server is told as such.
- The transmit conditions not met, `SIGNAL_READY` among them, are named in the eight languages next to their code.
- Optional browser notices of new error and critical alarms in the eight languages, off by default and only while the page is open.
- Closed alarms show when they closed and how long they were open, and can be acknowledged after closing.
- A Nodes area in the eight languages: discovery, enrolment with a confirmation for an administrator, health and removal of the modules of the unit. It needs a server with the node routes; an older one is told as such.
- An RDS area in the eight languages: the values that would be on air, traffic announcements, the settings (with other stations) and the text for the encoder. It needs a server with the RDS routes; an older one is told as such.
- Tests with random input and a fixed seed for the live channel and the remembered session.
- Browser tests of the status, a configuration transaction (with a blocked commit), a silence request, alarm acknowledgement, events and the clearing of a fault (`tools/e2e/tests/operations.e2e.ts`), on the simulated subsystem of the server.

### Changed

- README (eight languages) and architecture page: how to check a download.
- README (eight languages) brought up to date from the shared sources: what is here today and the features row of the status table now say what is in the repository.
- The browser tests use the SYNWAVE-SERVER 0.0.3 commit of its `main` branch; the earlier fixed commit was not part of it.

## [0.0.3] - Security area, updates, themes and server panel

### Added

- A Programme area in the eight languages: what is in force and where each field comes from, the next changes (with the runs a change of hour skips), the weekly grid and one-off events, a manual override for operators and engineers and an editor of the timetable with the conflicts the server finds. It never starts transmission; an older server is told as such.

- The transmitter status panel shows the time reference in use, the time left without it for FM and DAB, and the "local only" lock (a lock that cannot be read is shown as taken for set). A server that does not send them shows neither.

### Security

- The token of "remember me" is no longer written to the browser as it is: it is encrypted (AES-GCM) with a non-extractable key kept in IndexedDB, and one stored by an earlier Studio is encrypted on the next visit. A browser without that key (for example over plain HTTP from another computer) remembers nothing. It does not protect against a script running in the page or against someone using the same browser.
- The browser tests make their throwaway passwords with a cryptographic random generator (code scanning alerts).

### Changed

- Installing an update or going back to the previous version is confirmed twice and sends both steps the server asks for; a service user may do it too.
- The updates panel says when the transmitter is not confirmed muted and disarmed and that it stays muted afterwards.
- An installation can be set for a later time and cancelled.
- CI tests Studio against the current `main` of SYNWAVE-SERVER instead of a fixed commit.
- CI checks Studio against the SYNWAVE-SERVER commit with persistence and users.

### Added

- Pictures of the sign-in with a password, the users and audit, two-step verification (secrets covered), updates and backup, and three themes, against the simulated server; the earlier pictures are taken again.
- Browser tests of Studio against SYNWAVE-SERVER with its simulated subsystem: first users, sign-in, roles, password, two-step verification, backup and restore, updates, themes, the eight languages and narrow and phone windows. They run in GitHub Actions (`e2e.yml`).
- For an administrator, in the Maintenance area: information and health of the server, its log (to read and to download), a diagnostics document without secrets and a restart with a confirmation, offered only when the server has it switched on. A Help area with the help of each area and the versions of Studio and server. Eight languages and tests.

### Added

- Two-step verification: a QR code of the new secret, drawn in the page without any service or new dependency, and recovery codes: shown once, their number left, new ones with the password, and accepted at sign-in. Eight languages and tests; not tried with a real authenticator application or camera. The recovery codes need a SYNWAVE-SERVER that has them.
- Security area: sign in with a user and password, own password and optional two-step verification, users and roles for an administrator, and the audit; in eight languages.
- Backup and restore of the server in the Maintenance area, with a passphrase.
- Program updates in the Maintenance area, for an administrator: the newest release from GitHub or a package and its signature uploaded directly, checked first and installed only after a confirmation (an older version needs its own), with the installed versions, the last report and the return to the previous version. It needs a SYNWAVE-SERVER with `/api/admin/update`; both ways are off there by default. Eight languages and tests.
- Twenty themes and a choice that follows the light or dark setting of the system, picked in the header and kept in the browser. The main theme keeps the white, silver, red and black of the logo and banner; there are dark, light and high-contrast ones, shared with SYNWAVE-ANDROID (`src/themes.json`). A theme only changes colour tokens, so shapes, signs, words and patterns of alarm and RF states are the same in all of them. Tests check the WCAG AA contrast of every theme. Eight languages.
- The status panel shows the request to mute as the server reports it (`mute_request`): requested, confirmed by a reading, or not confirmed; the header shows it too once there is a request. A confirmation is only shown while the news is fresh and the RF condition also says muted. With a server that does not report it, or with old data, the panel says that nothing is reported or that it is unknown, never that it is confirmed. Eight languages and tests.
- Screenshots of the running Studio against the simulated server in the README files (`docs/screenshots`), with the script `tools/screenshots.mjs` and the `Screenshots` workflow that take them again.

### Fixed

- Security: the fields and buttons of the forms and of each user row are no longer stuck together.
- On a first visit Studio shows the language of the browser when it has it (it was always English).
- On a phone the header no longer stays over half of the screen: it scrolls away and only the request to mute RF stays, at the bottom.
- On a narrow screen (390 px) the telemetry table no longer runs past the page and cuts the Age column: metric names break and the spacing is smaller (`src/narrow.test.ts`).

### Changed

- README (eight languages) and architecture page brought up to date from the shared sources: the security area and server backups, themes, the state of a request to mute RF and program updates.

## [0.0.2] - First release

### Added

- Manual package build (`package-build.yml`, started by hand): a package of the built web site, with `SHA256SUMS` and a build-provenance attestation. The files are not signed and no release is published by it.
- Test of the hook of a signed-in page (`src/useStudio.test.tsx`), with a scripted server, a live channel moved by hand and the clock stopped: polling and its clock, stopping with the page, offline and back, a refused token, a new start of the server, one extra round for refreshes that arrive while one runs, events missed on the live channel, a failed catch-up, the gap flag, dropping the old start, and the token sent as the first message.
- Test of the marks and of two rules of the model (`src/marks.test.tsx`): the shape, sign and tone of every quality, a different shape for every severity and RF condition, the dash pattern and the sign position, the reading with no sample period and the three-period limit, and the text of a code with its fallback.
- Tests of limits and failures of the rules of the views and of the language choice (`src/limits.test.ts`): exactly 64 settings and a name of 64 characters are accepted and one more is not, a text of 256 characters likewise, numbers that are blank, not finite or loose (`" 5 "`, `1e3`, `0x10`), only the exact words `true` and `false` for a boolean, the exact millisecond at which a reading turns stale or old, a negative age, the bound of 200 events, and a language choice that falls back to English when nothing is stored, the value is unknown or the storage throws or is missing.
- Test of the eight languages (`src/locales.test.ts`): every code of the server (quality, health, severity, transmitter state, configuration state, rule result, commit guard, error, step, RF condition) has a text in each language, no text is left over, empty or unfinished, the script of each language is the right one, most texts differ from the English one, and the Portuguese is the one of Portugal.
- Test of the colour tokens (`src/theme.test.ts`): the style sheet holds only the eight tokens of white, silver, red and black, with no colour outside them, text reaches 4.5:1 and lines and the alarm shape reach 3:1 on the black page and on the cards, and the focus ring and the disabled style do not depend on colour.
- Contract test of the Studio client (`src/contract.test.ts`): every route, method, query, command body (action, target, parameters) and error code it uses is checked against the routes of the SYNWAVE-CORE OpenAPI contract and, when a SYNWAVE-SDK checkout sits next to this repository (or `SYNWAVE_SDK_DIR` points at it), against the TypeScript client of the SDK; it fails when the two clients diverge. `SYNWAVE_CORE_DIR` selects the contract file.
- Sign-in with a token. The token stays in memory unless "remember me" is ticked; sign out removes it.
- Permanent header with the connection, the transmitter state, the RF condition, the user and the critical alarms.
- Dashboard: subsystem health, configuration generation, transmit conditions not met and telemetry with quality, age and freshness. What stops
  arriving is shown as stale or unknown.
- Alarms and events, with acknowledgement; the server decides by role. Severity, quality and RF condition are told by shape, sign and words.
- Configuration transaction (create, stage, validate, prepare, commit, abort) with the validation report, the guards that block a commit and a
  confirmation before committing. No action leads to transmission.
- Live channel `/ws` with reconnection and recovery of missed events; the views keep working by asking while it is closed.
- Development proxy to SYNWAVE-SERVER (`SYNWAVE_SERVER_URL`) and `docs/USAGE.md`.
- Tests of the views and the client, and a test against SYNWAVE-SERVER with its simulated subsystem (`npm run test:server`), also in CI.
- Request to mute RF in the header and clearing of latched faults in the alarms, both after a confirmation. Neither leads to transmission.
- The user and the role are asked to the server (`GET /api/v1/me`): sign-in takes only the token, and an action the role may not do is not offered.
  It needs a SYNWAVE-SERVER that has that route.

- Transmitter status panel at the top of the dashboard: state, RF condition, a summary of the telemetry (valid, stale, not usable, seconds since the last
  one, and a warning when it is old or none arrived) and the active alarms with acknowledgement. Texts in the eight languages.
- The permanent header stays in view while scrolling, and the request to mute RF in it is drawn in the brand red so it is always within reach.
- Tests of the panel (acknowledgement by role, old telemetry, unknown state when the server is silent, mute reachable from every area) and of the
  telemetry summary.

### Fixed

- A message of the live channel that is valid JSON but not an object (`null`, a number, a text or a list) is ignored instead of throwing in the message handler; covered by a test.

### Changed

- READMEs regenerated from the shared source.
- The project manifest now declares `evidence: simulator`: the end-to-end tests run against a real SYNWAVE-SERVER with its simulated subsystem (muting, clearing a fault, acknowledging an alarm, a transaction with blocked guards, a live channel with lost events). Nothing has run on SYNWAVE hardware; maturity stays scaffolding.
- The name and e-mail of the author are now in the file headers and in an author section of the README in the eight languages.
- README (eight languages): SYNWAVE-UPDATER added to the related repositories.
- The workflows use the newer pinned versions of the actions they call.
- README (eight languages) and architecture note: what Studio does today. The CI tests against the SYNWAVE-SERVER that has `GET /api/v1/me`.

## [0.0.1]

- Repository skeleton: React and TypeScript shell with thirteen empty areas in eight languages; tests.
