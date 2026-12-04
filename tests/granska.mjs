// Granskar den byggda sajten: tillgänglighet med axe, flödet för nulägesanalysen och Lighthouse.
// Kör `npm run build` först. Playwright använder den installerade Chrome.
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { AxeBuilder } from "@axe-core/playwright";
import lighthouse from "lighthouse";
import desktopConfig from "lighthouse/core/config/desktop-config.js";
import { chromium } from "playwright";

const DIST = join(import.meta.dirname, "..", "dist");
const DEBUG_PORT = 9333;
const PAGES = ["/", "/en/"];
const VIEWPORTS = {
  dator: { width: 1280, height: 800 },
  mobil: { width: 375, height: 812, isMobile: true, hasTouch: true },
};
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".xml": "application/xml",
  ".txt": "text/plain",
};
const fel = [];

// Serves dist with the headers from public/_headers, so CSP violations show up in the checks.
async function startServer() {
  const headers = {};
  const rules = await readFile(join(DIST, "_headers"), "utf8");
  for (const line of rules.split("\n").slice(1)) {
    if (!line.startsWith("  ")) break;
    const [name, ...value] = line.trim().split(": ");
    headers[name] = value.join(": ");
  }
  delete headers["Strict-Transport-Security"];
  headers["Content-Security-Policy"] = headers["Content-Security-Policy"]?.replace(
    "; upgrade-insecure-requests",
    "",
  );

  const server = createServer(async (req, res) => {
    let path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (path.endsWith("\\") || path.endsWith("/")) path += "index.html";
    try {
      const body = await readFile(join(DIST, path));
      res.writeHead(200, { ...headers, "Content-Type": TYPES[extname(path)] ?? "" });
      res.end(body);
    } catch {
      res.writeHead(404, headers);
      res.end(await readFile(join(DIST, "404.html")).catch(() => ""));
    }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return server;
}

const server = await startServer();
const BASE = `http://127.0.0.1:${server.address().port}`;

async function axe(browser) {
  for (const path of PAGES) {
    for (const [name, viewport] of Object.entries(VIEWPORTS)) {
      for (const colorScheme of ["light", "dark"]) {
        const context = await browser.newContext({ ...viewport, colorScheme });
        const page = await context.newPage();
        const label = `${path} ${name} ${colorScheme}`;
        page.on("console", (msg) => {
          if (msg.type() === "error") fel.push(`konsol ${label}: ${msg.text()}`);
        });
        page.on("pageerror", (error) => fel.push(`skriptfel ${label}: ${error.message}`));
        await page.goto(BASE + path);
        const { violations } = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
          .analyze();
        if (violations.length === 0) console.log(`axe  ${label}: inga fel`);
        for (const v of violations) {
          fel.push(`axe ${label}: ${v.id} (${v.nodes.length}) ${v.help}`);
          console.log(`axe  ${label}: ${v.id} – ${v.help}`);
          for (const node of v.nodes.slice(0, 3)) console.log(`       ${node.target.join(" ")}`);
        }
        await context.close();
      }
    }
  }
}

function check(condition, message) {
  if (condition) console.log(`flöde ok: ${message}`);
  else {
    fel.push(`flöde: ${message}`);
    console.log(`flöde FEL: ${message}`);
  }
}

const states = (page, scope = "#nulagesanalys") =>
  page.locator(`${scope} [data-step]`).evaluateAll((els) => els.map((el) => el.dataset.state));

async function flow(browser) {
  for (const [name, viewport] of Object.entries(VIEWPORTS)) {
    for (const reducedMotion of ["reduce", "no-preference"]) {
      const label = `${name} ${reducedMotion === "reduce" ? "reducerad rörelse" : "rörelse"}`;
      const context = await browser.newContext({ ...viewport, reducedMotion });
      const page = await context.newPage();
      await page.goto(BASE + "/");
      const steps = page.locator("#nulagesanalys [data-step]");
      const count = await steps.count();

      const hidden = await steps.evaluateAll((els) =>
        els
          .flatMap((el) => [...el.querySelectorAll("h3, p")])
          .filter((el) => {
            const style = getComputedStyle(el);
            return style.opacity !== "1" || style.visibility !== "visible";
          }),
      );
      check(hidden.length === 0, `${label}: all stegtext syns direkt`);

      for (let i = 1; i <= count; i++) {
        check(
          (await page.getByRole("heading", { name: new RegExp(`^Steg ${i}:`) }).count()) === 1,
          `${label}: steg ${i} har rubriken "Steg ${i}: …"`,
        );
        check(
          (await page.getByRole("button", { name: `Spela upp steg ${i}`, exact: true }).count()) ===
            1,
          `${label}: steg ${i} har knappen "Spela upp steg ${i}"`,
        );
      }

      if (reducedMotion === "reduce") {
        check(
          (await states(page)).every((s) => s === "done"),
          `${label}: alla steg är klara direkt`,
        );
        check(
          (await states(page, "#tjanster")).every((s) => s === "done"),
          `${label}: alla tjänster är klara direkt`,
        );
        const duration = await page
          .locator("[data-step] .marker")
          .first()
          .evaluate((el) => getComputedStyle(el).transitionDuration);
        check(
          duration.split(",").every((d) => parseFloat(d) < 0.01),
          `${label}: inga övergångar (${duration})`,
        );
      } else {
        check(
          (await states(page)).every((s) => s !== "done"),
          `${label}: stegen väntar tills de syns`,
        );
        await steps.last().scrollIntoViewIfNeeded();
        await page.waitForTimeout(count * 1100 + 500);
        check(
          (await states(page)).every((s) => s === "done"),
          `${label}: alla steg tänds när man når dem`,
        );
        await page.locator("#tjanster [data-step]").last().scrollIntoViewIfNeeded();
        await page.waitForTimeout(1500);
        check(
          (await states(page, "#tjanster")).every((s) => s === "done"),
          `${label}: alla tjänster tänds när man når dem`,
        );

        const replay = page.getByRole("button", { name: "Spela upp steg 2", exact: true });
        if (viewport.hasTouch) {
          await replay.tap();
        } else {
          await page.getByRole("button", { name: "Spela upp steg 1", exact: true }).focus();
          await page.keyboard.press("Tab");
          await page.keyboard.press("Enter");
        }
        const running = await steps
          .nth(1)
          .locator(".marker")
          .evaluate((el) => el.getAnimations().length);
        check(
          running > 0 && (await states(page))[1] === "done",
          `${label}: ${viewport.hasTouch ? "tryck" : "Tab och Enter"} spelar upp steg 2 igen`,
        );
      }
      await context.close();
    }
  }
}

async function audit() {
  for (const [name, config] of [
    ["mobil", undefined],
    ["dator", desktopConfig],
  ]) {
    const result = await lighthouse(
      BASE + "/",
      {
        port: DEBUG_PORT,
        output: "json",
        logLevel: "error",
        onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
      },
      config,
    );
    const scores = Object.values(result.lhr.categories)
      .map((c) => `${c.title} ${Math.round(c.score * 100)}`)
      .join(", ");
    console.log(`lighthouse ${name}: ${scores}`);
    for (const id of [
      "largest-contentful-paint",
      "cumulative-layout-shift",
      "total-blocking-time",
    ]) {
      console.log(`       ${result.lhr.audits[id].title}: ${result.lhr.audits[id].displayValue}`);
    }
  }
}

try {
  const browser = await chromium.launch({
    channel: "chrome",
    args: [`--remote-debugging-port=${DEBUG_PORT}`],
  });
  await axe(browser);
  await flow(browser);
  if (!process.argv.includes("--utan-lighthouse")) await audit();
  await browser.close();
} finally {
  server.close();
}

if (fel.length) {
  console.log(`\n${fel.length} fel`);
  process.exitCode = 1;
} else {
  console.log("\nInga fel");
}
