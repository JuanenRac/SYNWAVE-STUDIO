// SYNWAVE-STUDIO - browser tests: the server of the sibling checkout (built before) with its simulated subsystem, and the built
// Studio served by "vite preview", which forwards /api and /ws to it. Everything is on 127.0.0.1, in a folder of its own that is
// deleted at the end. The tokens and keys are made for the run.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { spawn, type ChildProcess } from "node:child_process";
import { createHash, createHmac, generateKeyPairSync, randomBytes, sign, type KeyObject } from "node:crypto";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const studio = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const server = resolve(process.env.SYNWAVE_SERVER_DIR || join(studio, "..", "SYNWAVE-SERVER"));

export interface Stack {
  url: string;
  /** A token of the security file with the administrator role, to make the first user. */
  adminToken: string;
  /** A signed package of Studio and its signature, which the server of this run accepts. */
  signedPackage: (version: string) => { name: string; archive: Buffer; signature: string };
  stop: () => Promise<void>;
}

const freePort = (): Promise<number> =>
  new Promise((done, fail) => {
    const probe = createServer().on("error", fail);
    probe.listen(0, "127.0.0.1", () => {
      const { port } = probe.address() as { port: number };
      probe.close(() => done(port));
    });
  });

/** A tar of one file, gzipped. */
function tgz(name: string, text: string): Buffer {
  const data = Buffer.from(text);
  const header = Buffer.alloc(512);
  header.write(name, 0, 100);
  header.write(`${data.length.toString(8).padStart(11, "0")}\0`, 124);
  header.write("0", 156);
  header.write("ustar\0", 257);
  return gzipSync(Buffer.concat([header, data, Buffer.alloc((512 - (data.length % 512)) % 512), Buffer.alloc(1024)]));
}

function packageSigner(key: KeyObject): Stack["signedPackage"] {
  return (version) => {
    const archive = tgz("dist/index.html", `<title>simulated ${version}</title>`);
    const digest = createHash("sha256").update(archive).digest("hex");
    const signature = sign(null, Buffer.from(`synwave-pkg/1|studio|${version}|${digest}`), key).toString("hex");
    return { name: `synwave-studio-${version}.tgz`, archive, signature };
  };
}

export async function startStack(extra: Record<string, string> = {}): Promise<Stack> {
  for (const needed of [join(studio, "dist", "index.html"), join(server, "dist", "server.mjs")]) {
    if (!existsSync(needed)) throw new Error(`${needed} is missing: run "npm ci && npm run build" in Studio and in the server first`);
  }
  const folder = mkdtempSync(join(tmpdir(), "synwave-e2e-"));
  const apiPort = await freePort();
  const webPort = await freePort();
  const url = `http://127.0.0.1:${webPort}`;
  const adminToken = randomBytes(32).toString("base64url");
  const securityFile = join(folder, "security.json");
  writeFileSync(securityFile, JSON.stringify({
    tokens: [{ actor: "setup", role: "administrator", token_sha256: createHash("sha256").update(adminToken).digest("hex") }],
  }));
  const { publicKey, privateKey } = generateKeyPairSync("ed25519");
  const children: ChildProcess[] = [];
  const log: string[] = [];
  const stop = async () => {
    await Promise.all(children.map((child) => new Promise<void>((done) => {
      if (child.exitCode !== null || child.signalCode !== null) return done();
      child.once("exit", () => done());
      child.kill();
    })));
    rmSync(folder, { recursive: true, force: true, maxRetries: 5 });
  };
  const start = (cwd: string, args: string[], env: Record<string, string>) => {
    const child = spawn(process.execPath, args, { cwd, env: { ...process.env, ...env }, stdio: ["ignore", "pipe", "pipe"] });
    for (const stream of [child.stdout, child.stderr]) stream?.on("data", (chunk) => log.push(String(chunk)));
    children.push(child);
  };
  start(server, ["dist/server.mjs"], {
    SYNWAVE_HOST: "127.0.0.1", SYNWAVE_PORT: String(apiPort), SYNWAVE_SECURITY_FILE: securityFile, SYNWAVE_DATA_DIR: join(folder, "data"),
    SYNWAVE_ALLOWED_ORIGINS: url, SYNWAVE_MQTT_URL: "", SYNWAVE_SAMPLE_PERIOD_MS: "500", SYNWAVE_UPDATE_SIMULATE: "1", SYNWAVE_UPDATE_UPLOAD: "1",
    SYNWAVE_UPDATE_PUBLIC_KEY: publicKey.export({ format: "der", type: "spki" }).subarray(-32).toString("hex"), ...extra,
  });
  start(studio, [join("node_modules", "vite", "bin", "vite.js"), "preview", "--host", "127.0.0.1", "--port", String(webPort), "--strictPort"], {
    SYNWAVE_SERVER_URL: `http://127.0.0.1:${apiPort}`,
  });
  const answers = (address: string) => fetch(address).then((response) => response.ok, () => false);
  const end = Date.now() + 30_000;
  while (!(await answers(`${url}/api/health`) && await answers(`${url}/`))) {
    if (Date.now() > end || children.some((child) => child.exitCode !== null)) {
      await stop();
      throw new Error(`the server did not start:\n${log.join("")}`);
    }
    await new Promise((done) => setTimeout(done, 100));
  }
  return { url, adminToken, signedPackage: packageSigner(privateKey), stop };
}

/** The one-time code of a base32 secret, as an authenticator application computes it. */
export function totp(secret: string, offsetSteps = 0): string {
  let bits = "";
  for (const letter of secret) bits += "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(letter).toString(2).padStart(5, "0");
  const bytes = Buffer.from((bits.match(/.{8}/g) ?? []).map((byte) => Number.parseInt(byte, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30_000) + offsetSteps));
  const mac = createHmac("sha1", bytes).update(counter).digest();
  const offset = mac[mac.length - 1]! & 15;
  return String((mac.readUInt32BE(offset) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}
