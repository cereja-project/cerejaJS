import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { chromium, expect } from "@playwright/test";

const server = spawn(
  "python",
  [
    "-u",
    "-c",
    "import http.server, sys; server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), http.server.SimpleHTTPRequestHandler); print(server.server_port, flush=True); server.serve_forever()",
  ],
  { cwd: process.argv[2], stdio: ["ignore", "pipe", "ignore"] },
);
let browser;
try {
  const [port] = await once(server.stdout, "data");
  browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
  });
  const page = await browser.newPage();
  const requests = [];
  page.on("request", (req) => requests.push(req.url()));
  await page.goto(
    "http://127.0.0.1:" +
      port.toString().trim() +
      "/embedded/playground/demo.html",
  );
  const first = page.locator("cereja-python-playground").first();
  await first.getByRole("button", { name: "Run" }).waitFor();
  assert.equal(
    requests.some(
      (url) => url.includes("pyodide") || url.endsWith("python-worker.js"),
    ),
    false,
  );
  await first.getByRole("button", { name: "Run" }).click();
  await expect(first.getByLabel("Python output")).toContainText("45");
  await page.evaluate(() => {
    const el = document.createElement("cereja-python-playground");
    el.setAttribute("assets", "./pyodide/");
    el.setAttribute("wheel", "./cereja-2.6.0-py3-none-any.whl");
    el.setAttribute(
      "code",
      "import cereja; print('x' in globals()); print(cereja.flatten([[43], [91]]))",
    );
    document.body.append(el);
  });
  const second = page.locator("cereja-python-playground").last();
  const run = async (target, code) => {
    await target.getByRole("textbox").fill(code);
    await target.getByRole("button", { name: "Run" }).click();
  };
  await run(first, "x = 782; print(x)");
  await expect(first.getByLabel("Python output")).toContainText("782");
  await second.getByRole("button", { name: "Run" }).click();
  await expect(second.getByLabel("Python output")).toContainText("False");
  await expect(second.getByLabel("Python output")).toContainText("[43, 91]");
  await run(second, "y = 844; print(y)");
  await second.getByText("Done", { exact: true }).waitFor();
  await run(first, "print('Loop started', flush=True)\nwhile True: pass");
  await expect(first.getByLabel("Python output")).toContainText("Loop started");
  assert.equal(
    await first.getByRole("button", { name: "Stop" }).isEnabled(),
    true,
  );
  await first.getByRole("button", { name: "Stop" }).click();
  await first.getByText("Stopped. Python state was reset.").waitFor();
  await run(first, "print('x' in globals())");
  await expect(first.getByLabel("Python output")).toContainText("False");
  await run(second, "print(y + 1)");
  await expect(second.getByLabel("Python output")).toContainText("845");
  console.log(
    "PASS: packed files, static subpath, lazy load, separate sessions, live output, stop and recovery.",
  );
} finally {
  await browser?.close();
  server.kill();
}
