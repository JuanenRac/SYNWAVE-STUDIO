// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, test } from "vitest";
import { Client } from "../api/client";
import { TEXT } from "../i18n";
import { SystemPackages } from "./SystemPackages";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

test("lists the packages and asks twice before upgrading", async () => {
  const view = {
    enabled: true, available: true, pending: false, quiet: true,
    report: {
      state: "done", action: "list", finished_at: "2026-01-01T00:00:00Z", packages: [{ name: "openssl", from: "1", to: "2" }],
      digest: "abc", reboot_required: true, blocked: null, error: null, log: ["ok"],
    },
  };
  const sent: unknown[] = [];
  const transport = (async (url: string, init?: RequestInit) => {
    if (String(url).endsWith("/apply")) sent.push(JSON.parse(String(init?.body)));
    const data = String(url).endsWith("/apply") && sent.length === 1 ? { ...view, confirmation: { id: "c1", expires_at: "" } } : view;
    return new Response(JSON.stringify({ status: "ok", data }), { status: 200, headers: { "Content-Type": "application/json" } });
  }) as typeof fetch;
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  await act(async () => root.render(<SystemPackages language="en" text={TEXT.en} client={new Client({ token: "t" }, "", transport)} />));
  expect(host.textContent).toContain("openssl");
  expect(host.querySelector('[data-testid="system-reboot"]')).not.toBeNull();
  const click = async (action: string) => act(async () => host.querySelector<HTMLButtonElement>(`[data-action="${action}"]`)!.click());
  await click("system-apply");
  await click("system-apply-confirm");
  expect(sent).toEqual([{ digest: "abc", confirm: true }, { digest: "abc", confirm: true, confirmation: "c1" }]);
  act(() => root.unmount());
});
