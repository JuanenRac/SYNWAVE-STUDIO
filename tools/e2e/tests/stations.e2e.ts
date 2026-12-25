// SYNWAVE-STUDIO - browser tests: the whole DAB+ chain as a person uses it. The server, the station service and the
// multiplexer of SYNWAVE-MUX and ODR-AudioEnc / ODR-PadEnc are the real programs; the streams are ten tones of this test.
// A multiplex is named, ten stations are added with their texts and logos, changed, saved, stopped, started, metered and
// listened to. Nothing is transmitted. Runs with SYNWAVE_E2E_STATIONS=1, where SYNWAVE_MUX_DIR, SYNWAVE_MUXD and the encoders are.
// SYNWAVE_E2E_SHOTS: a folder where pictures of each step are kept.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
import { expect, test, type Page } from "@playwright/test";
import { execFileSync, spawn, type ChildProcess } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { createServer as createProbe } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { startStack, type Stack } from "../stack";

const mux = process.env.SYNWAVE_MUX_DIR ?? "";
const muxd = process.env.SYNWAVE_MUXD ?? "";
const shots = process.env.SYNWAVE_E2E_SHOTS ?? "";
const PASSWORD = `Run-${randomUUID()}-phrase`;
const NAMES = ["Radio Aurora", "Radio Brisa", "Radio Cumbre", "Radio Delta", "Radio Eco", "Radio Faro", "Radio Gredos", "Radio Huerta", "Radio Indigo", "Radio Jucar"];
const COLOURS = ["#d90429", "#1d4ed8", "#0f766e", "#7c3aed", "#b45309", "#be123c", "#334155", "#15803d", "#4338ca", "#0e7490"];

test.skip(mux === "" || muxd === "" || process.env.SYNWAVE_E2E_STATIONS !== "1", "SYNWAVE_E2E_STATIONS=1 needs SYNWAVE_MUX_DIR, SYNWAVE_MUXD, ffmpeg and the ODR encoders");
test.describe.configure({ mode: "serial" });

let stack: Stack;
let folder: string;
let service: ChildProcess;
let radio: Server;
let base: string;
const log: string[] = [];

const freePort = (): Promise<number> =>
  new Promise((done, fail) => {
    const probe = createProbe().on("error", fail);
    probe.listen(0, "127.0.0.1", () => {
      const { port } = probe.address() as { port: number };
      probe.close(() => done(port));
    });
  });

/** An Icecast style radio: /N repeats a tone at its own pace with a title every 8000 bytes. */
function radioOf(sounds: Buffer[]): Server {
  return createServer((request, response) => {
    const number = Number(String(request.url).slice(1));
    const sound = sounds[number - 1];
    if (sound === undefined) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, { "Content-Type": "audio/mpeg", "icy-name": `Test stream ${number}`, "icy-metaint": "8000" });
    const title = Buffer.from(`StreamTitle='Artist ${number} - Song ${number}';`);
    const padded = Buffer.alloc(Math.ceil(title.length / 16) * 16);
    title.copy(padded);
    const block = Buffer.concat([Buffer.from([padded.length / 16]), padded]);
    let at = 0;
    const send = () => {
      const piece = Buffer.concat([sound.subarray(at, at + 8000), sound.subarray(0, Math.max(0, at + 8000 - sound.length))]);
      at = (at + 8000) % sound.length;
      response.write(Buffer.concat([piece, block]));
    };
    for (let ahead = 0; ahead < 8; ahead += 1) send(); // a burst of 4 s at 128 kbit/s, as an Icecast server gives
    const timer = setInterval(send, 500);
    response.on("close", () => clearInterval(timer));
  });
}

test.beforeAll(async ({ playwright }) => {
  test.setTimeout(120_000);
  folder = mkdtempSync(join(tmpdir(), "synwave-e2e-stations-"));
  const sounds = NAMES.map((_, index) => {
    const file = join(folder, `tone${index + 1}.mp3`);
    // A tone that rises and falls, so that the meters move.
    execFileSync("ffmpeg", ["-loglevel", "error", "-f", "lavfi", "-i", `sine=frequency=${270 + index * 70}:sample_rate=48000:duration=20`,
      "-af", `tremolo=f=${(0.2 + index * 0.07).toFixed(2)}:d=0.8`, "-ac", "2", "-b:a", "128k", "-write_xing", "0", "-id3v2_version", "0", file]);
    return readFileSync(file);
  });
  COLOURS.forEach((colour, index) => execFileSync("ffmpeg", ["-loglevel", "error", "-f", "lavfi", "-i",
    `color=c=0x${colour.slice(1)}:size=320x240:duration=1,drawbox=x=${30 + index * 8}:y=80:w=160:h=80:color=white:t=fill`, "-frames:v", "1", join(folder, `logo${index + 1}.png`)]));
  radio = radioOf(sounds);
  await new Promise<void>((done) => radio.listen(0, "127.0.0.1", done));
  base = `http://127.0.0.1:${(radio.address() as { port: number }).port}`;

  const player = join(folder, "player.sh"); // stands for aplay
  writeFileSync(player, "#!/bin/sh\nexec cat > /dev/null\n", { mode: 0o755 });
  const port = await freePort();
  writeFileSync(join(folder, "stations.conf"), [
    "data_dir = out", `listen = 127.0.0.1:${port}`, `mux_program = ${muxd}`, `monitor_program = ${player}`, "retry_s = 3",
    // The test streams are on this computer; any other address outside the internet stays refused.
    "private_networks = 127.0.0.1", "",
  ].join("\n"));
  service = spawn("python3", [join(mux, "tools", "synwave_stations.py"), "--config", join(folder, "stations.conf")], { stdio: ["ignore", "pipe", "pipe"] });
  for (const stream of [service.stdout, service.stderr]) stream?.on("data", (chunk) => log.push(String(chunk)));
  const token = join(folder, "out", "api-token");
  await expect.poll(() => existsSync(token), { timeout: 20_000 }).toBe(true);

  stack = await startStack({ SYNWAVE_STATIONS_URL: `http://127.0.0.1:${port}`, SYNWAVE_STATIONS_TOKEN_FILE: token });
  const admin = await playwright.request.newContext({ baseURL: stack.url, extraHTTPHeaders: { authorization: `Bearer ${stack.adminToken}` } });
  expect((await admin.post("/api/admin/users", { data: { name: "builder", password: PASSWORD, role: "engineer" } })).status()).toBe(200);
  await admin.dispose();
});

test.afterAll(async () => {
  await stack?.stop();
  if (service && service.exitCode === null) {
    const ended = new Promise((done) => service.once("exit", done));
    service.kill("SIGTERM");
    await ended;
  }
  radio?.closeAllConnections();
  radio?.close();
  if (shots !== "") {
    mkdirSync(shots, { recursive: true });
    writeFileSync(join(shots, "service.log"), log.join(""));
  }
  if (folder) rmSync(folder, { recursive: true, force: true, maxRetries: 5 });
});

async function shot(page: Page, name: string, full = true): Promise<void> {
  if (shots === "") return;
  mkdirSync(shots, { recursive: true });
  await page.evaluate(() => window.scrollTo(0, 0));
  // The window is made as tall as the page, so that the foot bar stays at the bottom and not across the middle of the picture.
  const size = page.viewportSize()!;
  if (full) await page.setViewportSize({ width: size.width, height: Math.max(size.height, await page.evaluate(() => document.documentElement.scrollHeight)) });
  await page.waitForTimeout(600);
  await page.screenshot({ path: join(shots, `${name}.png`) });
  await page.setViewportSize(size);
}

const action = (page: Page, name: string) => page.locator(`[data-action="${name}"]`);

test("a multiplex of ten streaming stations is made, changed, played, listened to and stopped", async ({ browser }) => {
  test.setTimeout(420_000);
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce", colorScheme: "dark" });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  page.on("response", (response) => { if (response.url().includes("/api/stations") && response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
  // What the browser is given to play: the number of pieces and the loudest sample.
  await page.addInitScript(() => {
    const heard = { pieces: 0, peak: 0 };
    (window as unknown as { heard: typeof heard }).heard = heard;
    const copy = AudioBuffer.prototype.copyToChannel;
    AudioBuffer.prototype.copyToChannel = function (source: Float32Array<ArrayBuffer>, channel: number, offset?: number) {
      heard.pieces += 1;
      for (const sample of source) heard.peak = Math.max(heard.peak, Math.abs(sample));
      return copy.call(this, source, channel, offset);
    };
  });

  await page.goto(stack.url);
  await page.locator('input[name="user"]').fill("builder");
  await page.locator('input[name="password"]').fill(PASSWORD);
  await page.locator('form.login button[type="submit"]').click();
  await page.locator('nav button[data-area="broadcast"]').click();
  const stations = page.getByTestId("stations");
  await expect(stations.getByTestId("multiplex")).toBeVisible({ timeout: 20_000 });
  await shot(page, "01-empty");

  // Name the multiplex.
  await action(page, "ensemble-edit").click();
  await stations.locator('input[name="ensemble-label"]').fill("SYNWAVE Valle");
  await stations.locator('input[name="ensemble-short_label"]').fill("Valle");
  await stations.locator('input[name="ensemble-id"]').fill("E1C1");
  await action(page, "ensemble-save").click();
  // The output runs, so what starts the multiplexer again is confirmed first.
  await action(page, "ensemble-restart-confirm").click();
  await expect(stations.getByTestId("multiplex")).toContainText("SYNWAVE Valle");

  // A stream is tried before it is added.
  await action(page, "test-open").click();
  await page.locator('input[name="preview-url"]').fill(`${base}/1`);
  await action(page, "preview-start").click();
  await expect(page.getByTestId("stream-test").getByTestId("vu")).toHaveAttribute("data-state", "audio", { timeout: 40_000 });
  await shot(page, "02-stream-test");
  await action(page, "preview-stop").click();
  await action(page, "test-open").click();

  // Ten stations, each with its address, text, programme type and logo.
  for (let index = 0; index < NAMES.length; index += 1) {
    await action(page, "station-add").click();
    const form = page.getByTestId("station-form");
    await form.locator('input[name="name"]').fill(NAMES[index]!);
    await form.locator('input[name="url"]').fill(`${base}/${index + 1}`);
    await form.locator('input[name="text"]').fill(`${NAMES[index]} on DAB+`);
    await form.locator('input[name="genre"]').fill(String(10 + (index % 5)));
    await form.locator('input[name="logo"]').setInputFiles(join(folder, `logo${index + 1}.png`));
    if (index === 0) await shot(page, "03-add-form");
    await action(page, "station-save").click();
    await action(page, "station-restart-confirm").click();
    await expect(page.getByTestId("station-form")).toHaveCount(0, { timeout: 20_000 });
    await expect(page.locator("[data-station]")).toHaveCount(index + 1, { timeout: 20_000 });
  }
  await expect(page.locator("[data-station] img")).toHaveCount(10, { timeout: 30_000 });

  const allOnAir = async () => {
    await expect(page.locator('[data-station][data-source="main"]')).toHaveCount(10, { timeout: 60_000 });
    await expect(page.locator('[data-station] [data-testid="vu"][data-state="audio"]')).toHaveCount(10, { timeout: 60_000 });
    await expect(page.getByTestId("station-alarms")).toHaveCount(0, { timeout: 60_000 });
    await expect(stations.getByTestId("chain-state")).toHaveAttribute("data-state", "running", { timeout: 60_000 });
  };
  await allOnAir();
  for (let number = 1; number <= 10; number += 1) {
    await expect(page.locator(`[data-station="${number}"]`)).toContainText(`Artist ${number} - Song ${number}`, { timeout: 30_000 });
  }
  await shot(page, "04-ten-on-air");
  await shot(page, "04b-ten-on-air-top", false);

  // Every input is listened to in this browser.
  const heard = () => page.evaluate(() => (window as unknown as { heard: { pieces: number; peak: number } }).heard);
  for (let number = 1; number <= 10; number += 1) {
    await page.evaluate(() => Object.assign((window as unknown as { heard: object }).heard, { pieces: 0, peak: 0 }));
    const button = page.locator(`[data-station="${number}"] [data-action="station-listen"]`);
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect.poll(async () => (await heard()).peak, { timeout: 20_000, message: `station ${number} is heard` }).toBeGreaterThan(0.02);
    if (number === 1) await shot(page, "05-listening", false);
  }
  await page.locator('[data-station="10"] [data-action="station-listen"]').click();
  await expect(page.locator('[data-action="station-listen"][aria-pressed="true"]')).toHaveCount(0);

  // One plays on the audio output of the server computer.
  await page.locator('[data-station="3"] [data-action="station-monitor"]').click();
  await expect(page.locator('[data-station="3"] [data-action="station-monitor"]')).toHaveAttribute("aria-pressed", "true");
  await page.locator('[data-station="3"] [data-action="station-monitor"]').click();
  await expect(page.locator('[data-station="3"] [data-action="station-monitor"]')).toHaveAttribute("aria-pressed", "false");

  // Changes: one station as DAB (Layer II), another name, the order.
  await page.locator('[data-station="1"] [data-action="station-edit"]').click();
  await page.getByTestId("station-form").locator('select[name="codec"]').selectOption("dab");
  await page.getByTestId("station-form").locator('select[name="bitrate_kbps"]').selectOption("128");
  await shot(page, "06-edit-form");
  if (shots !== "") await page.getByTestId("station-form").screenshot({ path: join(shots, "06c-encoder.png") });
  await action(page, "station-save").click();
  await action(page, "station-restart-confirm").click();
  await expect(page.getByTestId("station-form")).toHaveCount(0, { timeout: 20_000 });
  await expect(page.locator('[data-station="1"]')).toContainText("128 kbit/s");
  await page.locator('[data-station="2"] [data-action="station-edit"]').click();
  await page.getByTestId("station-form").locator('input[name="name"]').fill("Radio Brisa Norte");
  await page.getByTestId("station-form").locator('input[name="label"]').fill("Brisa Norte");
  await page.getByTestId("station-form").locator('input[name="short_label"]').fill("Brisa");
  await action(page, "station-save").click();
  await action(page, "station-restart-confirm").click();
  await expect(page.getByTestId("station-form")).toHaveCount(0, { timeout: 20_000 });
  await page.locator('[data-station="2"] [data-action="station-up"]').click();
  await action(page, "station-order-confirm").click();
  await expect(page.locator("[data-station]").first()).toHaveAttribute("data-station", "2");
  await allOnAir();

  // An address of another network is refused and said in words; the right one brings the station back.
  const address = async (url: string) => {
    await page.locator('[data-station="10"] [data-action="station-edit"]').click();
    await page.getByTestId("station-form").locator('input[name="url"]').fill(url);
    await action(page, "station-save").click();
    await expect(page.getByTestId("station-form")).toHaveCount(0, { timeout: 20_000 });
  };
  await address("http://192.168.77.1/stream");
  await expect(page.getByTestId("station-alarms")).toContainText("not allowed", { timeout: 30_000 });
  await shot(page, "06b-blocked", false);
  await address(`${base}/10`);
  await allOnAir();

  // Saved, one removed, the saved one loaded again.
  await action(page, "setups-open").click();
  await page.locator('input[name="setup-name"]').fill("Valle");
  await action(page, "setup-save").click();
  await expect(page.locator('[data-setup="Valle"]')).toBeVisible();
  await shot(page, "07-saved");
  await page.locator('[data-station="10"] [data-action="station-remove"]').click();
  await action(page, "station-remove-confirm").click();
  await expect(page.locator("[data-station]")).toHaveCount(9, { timeout: 20_000 });
  await page.locator('[data-setup="Valle"] [data-action="setup-load"]').click();
  await action(page, "setup-load-confirm").click();
  await expect(page.locator("[data-station]")).toHaveCount(10, { timeout: 20_000 });
  await action(page, "setups-open").click();

  // Stopped, then started.
  await action(page, "output-stop").click();
  await action(page, "output-stop-confirm").click();
  await expect(stations.getByTestId("output-state")).toHaveAttribute("data-tone", "warn", { timeout: 20_000 });
  await expect(page.locator('[data-station] [data-testid="vu"][data-state="audio"]')).toHaveCount(10, { timeout: 30_000 });
  await shot(page, "08-stopped");
  await action(page, "output-start").click();
  await expect(stations.getByTestId("output-state")).toHaveAttribute("data-tone", "live", { timeout: 20_000 });
  await allOnAir();
  await shot(page, "09-started");

  // A phone and a light theme.
  await page.setViewportSize({ width: 390, height: 844 });
  await shot(page, "10-phone");
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), "no sideways scroll").toBeLessThanOrEqual(1);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.selectOption('select[name="theme"]', "synwave-light");
  await shot(page, "11-light");
  await page.selectOption('select[name="theme"]', "synwave");

  await action(page, "output-stop").click();
  await action(page, "output-stop-confirm").click();
  await expect(stations.getByTestId("output-state")).toHaveAttribute("data-tone", "warn", { timeout: 20_000 });
  expect(errors).toEqual([]);
  await context.close();
});
