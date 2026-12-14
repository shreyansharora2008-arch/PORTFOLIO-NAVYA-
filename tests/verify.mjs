import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import http from "node:http";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, "..");
const { createServer } = require(path.join(ROOT, "scripts", "dev-server.cjs"));

test("Vercel static configuration and absence of root Node entrypoints", () => {
  for (const forbidden of ["app.js", "server.js", "index.js"]) {
    assert.equal(
      fs.existsSync(path.join(ROOT, forbidden)),
      false,
      `Root file ${forbidden} must not exist so Vercel does not misclassify static site as a serverless function`
    );
  }
  const vercelCfg = JSON.parse(fs.readFileSync(path.join(ROOT, "vercel.json"), "utf8"));
  assert.equal(vercelCfg.outputDirectory, "dist");
  assert.equal(vercelCfg.buildCommand, "npm run build");
});

test("HTML implements 3-tab workspace with Delegate Affairs pillars inside Overview", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const requiredIds = [
    "themeToggle",
    "tab-overview",
    "tab-experience",
    "tab-cv",
    "panel-overview",
    "panel-experience",
    "panel-cv",
    "overviewHighlights",
    "copyEmailChip",
    "copyPhoneChip",
    "linkedinLink",
    "copyLinkedinChip",
    "overviewContactStatus",
    "experienceGrid",
    "pillarsGrid",
    "cvSheet",
    "printCvBtn",
    "copySummaryBtn",
    "resetContactBtn"
  ];
  for (const id of requiredIds) {
    assert.ok(html.includes(`id="${id}"`), `Missing element #${id} in index.html`);
  }
  assert.equal(html.includes('id="tab-fit"'), false, "Separate Delegate Affairs Fit tab must be removed");
  assert.equal(html.includes('id="panel-fit"'), false, "Separate Delegate Affairs Fit panel must be removed");
  assert.equal(html.includes("Delegate Affairs Readiness"), false, "Delegate Affairs Readiness section heading must be removed");
  assert.equal(html.includes("Core Operational Pillars"), false, "Core Operational Pillars heading must be removed");
  assert.equal(html.includes("Why USG Delegate Affairs"), false, "Why USG Delegate Affairs label must be removed");
  assert.ok(html.includes('<span class="target-pill">Application MUN</span>'));
  assert.ok(html.includes('src="assets/js/data.js"'));
  assert.ok(html.includes('src="assets/js/scene3d.js"'));
  assert.ok(html.includes('src="assets/js/app.js"'));
});

test("All JS files compile and safely guard against Node/SSR execution (no window is not defined)", () => {
  const browserFiles = [
    "assets/js/data.js",
    "assets/js/scene3d.js",
    "assets/js/app.js"
  ];
  for (const file of [...browserFiles, "scripts/dev-server.cjs", "scripts/build.cjs"]) {
    const code = fs.readFileSync(path.join(ROOT, file), "utf8");
    assert.doesNotThrow(() => new vm.Script(code, { filename: file }), `Syntax error in ${file}`);
  }

  for (const file of browserFiles) {
    const code = fs.readFileSync(path.join(ROOT, file), "utf8");
    assert.doesNotThrow(
      () => vm.runInNewContext(code, { globalThis: {}, console, module: { exports: {} } }),
      `${file} must not throw when window/document are undefined`
    );
  }
});

test("Production build script generates valid dist/ output", () => {
  execFileSync(process.execPath, [path.join(ROOT, "scripts", "build.cjs")], { stdio: "pipe" });
  for (const rel of [
    "dist/index.html",
    "dist/styles.css",
    "dist/assets/js/data.js",
    "dist/assets/js/scene3d.js",
    "dist/assets/js/app.js"
  ]) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing built file: ${rel}`);
  }
});

test("PORTFOLIO_DATA is curated strictly for MUN USG Delegate Affairs", () => {
  const code = fs.readFileSync(path.join(ROOT, "assets", "js", "data.js"), "utf8");
  const sandbox = { window: {} };
  vm.runInNewContext(code, sandbox);
  const D = sandbox.window.PORTFOLIO_DATA;

  assert.ok(D);
  assert.equal(D.profile.name, "Gollavilli Navya Sri Annapurna");
  assert.ok(D.profile.targetRole.includes("Delegate Affairs"));
  assert.equal(D.relevantExperiences.length, 6);
  assert.equal(D.delegatePillars.length, 4);

  // Ensure irrelevant academic/tech clutter is excluded
  const serialized = JSON.stringify(D);
  assert.equal(serialized.includes("Electric Vehicles"), false);
  assert.equal(serialized.includes("Orange Data Mining"), false);
  assert.equal(serialized.includes("MySQL"), false);
});

test("Static server serves all portfolio files with proper status and MIME types", async () => {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();

  const fetchLocal = (urlPath) =>
    new Promise((resolve, reject) => {
      http.get(`http://127.0.0.1:${port}${urlPath}`, (res) => {
        let body = "";
        res.on("data", (chunk) => { body += chunk; });
        res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, body }));
      }).on("error", reject);
    });

  try {
    const home = await fetchLocal("/");
    assert.equal(home.status, 200);
    assert.match(home.headers["content-type"], /text\/html/);
    assert.ok(home.body.includes("Delegate Affairs"));

    const css = await fetchLocal("/styles.css");
    assert.equal(css.status, 200);
    assert.match(css.headers["content-type"], /text\/css/);

    const js = await fetchLocal("/assets/js/app.js");
    assert.equal(js.status, 200);
    assert.match(js.headers["content-type"], /javascript/);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("app.js renders overview, curated experience, pillars, and tailored CV", () => {
  function createEl(tag = "div") {
    const el = {
      tagName: tag.toUpperCase(),
      _innerHTML: "",
      textContent: "",
      dataset: {},
      attributes: {},
      children: [],
      listeners: {},
      hidden: false,
      style: {},
      classList: {
        _set: new Set(),
        add(...cls) { cls.forEach((c) => this._set.add(c)); },
        remove(...cls) { cls.forEach((c) => this._set.delete(c)); },
        toggle(c, force) {
          if (force === undefined) {
            if (this._set.has(c)) { this._set.delete(c); return false; }
            this._set.add(c); return true;
          }
          if (force) this._set.add(c); else this._set.delete(c);
          return force;
        },
        contains(c) { return this._set.has(c); }
      },
      setAttribute(k, v) {
        this.attributes[k] = String(v);
        if (k.startsWith("data-")) {
          const camel = k.slice(5).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
          this.dataset[camel] = String(v);
        }
      },
      getAttribute(k) { return this.attributes[k] ?? null; },
      addEventListener(type, fn) {
        if (!this.listeners[type]) this.listeners[type] = [];
        this.listeners[type].push(fn);
      },
      querySelectorAll() { return []; },
      querySelector() { return null; },
      closest() { return null; }
    };
    Object.defineProperty(el, "innerHTML", {
      get() { return this._innerHTML; },
      set(val) { this._innerHTML = String(val); }
    });
    return el;
  }

  const byId = {};
  const ids = [
    "themeToggle", "overviewHighlights", "experienceGrid", "expCount",
    "pillarsGrid", "cvSheet", "cvStatus", "printCvBtn", "copySummaryBtn", "resetContactBtn"
  ];
  ids.forEach((id) => { byId[id] = createEl("div"); });

  const store = new Map();
  const mockDoc = {
    documentElement: createEl("html"),
    querySelector(sel) {
      if (sel.startsWith("#")) return byId[sel.slice(1)] || null;
      return null;
    },
    querySelectorAll() { return []; },
    addEventListener() {}
  };
  mockDoc.documentElement.setAttribute("data-theme", "light");

  const sandbox = {
    window: { addEventListener() {} },
    document: mockDoc,
    navigator: {},
    localStorage: {
      getItem: (k) => store.get(k) ?? null,
      setItem: (k, v) => store.set(k, String(v))
    },
    console
  };
  sandbox.window.PORTFOLIO_DATA = null;

  vm.runInNewContext(fs.readFileSync(path.join(ROOT, "assets", "js", "data.js"), "utf8"), sandbox);
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, "assets", "js", "app.js"), "utf8"), sandbox);

  assert.ok(byId.overviewHighlights.innerHTML.includes("Pitch Fest"));
  assert.ok(byId.experienceGrid.innerHTML.includes("Class Representative"));
  assert.ok(byId.pillarsGrid.innerHTML.includes("Delegate Correspondence"));
  assert.ok(byId.cvSheet.innerHTML.includes("navya.gollavilli@universalai.in"));
  assert.ok(byId.cvSheet.innerHTML.includes("6300832919"));
});
