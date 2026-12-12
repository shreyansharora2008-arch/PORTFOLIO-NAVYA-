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

test("HTML references all required assets, RYTHM heading, and 3D People deck containers", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const requiredIds = [
    "stage3d",
    "depthFill",
    "themeToggle",
    "burger",
    "nav",
    "rythm",
    "rosettePetals",
    "stageReadout",
    "people",
    "orgMap",
    "orbit3dTilt",
    "rolePills",
    "roleDeck",
    "peopleStepCounter",
    "peopleProgressFill",
    "projectsGrid",
    "constellationSvg",
    "skillInspector",
    "skInt",
    "cvSheet",
    "printCvBtn",
    "copySummaryBtn",
    "resetContactBtn"
  ];
  for (const id of requiredIds) {
    assert.ok(html.includes(`id="${id}"`), `Missing element #${id} in index.html`);
  }
  assert.ok(html.includes("<h2>RYTHM</h2>"), "Section 01 heading should be RYTHM");
  assert.ok(!html.includes("<h2>MOVEMENT</h2>"), "Word MOVEMENT should be replaced with RYTHM");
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

  // Evaluate browser scripts in bare Node-like sandbox where window/document are undefined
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

test("PORTFOLIO_DATA has exact 7-role circular sequence and full 31-skill / 31-link web chart", () => {
  const code = fs.readFileSync(path.join(ROOT, "assets", "js", "data.js"), "utf8");
  const sandbox = { window: {} };
  vm.runInNewContext(code, sandbox);
  const D = sandbox.window.PORTFOLIO_DATA;

  assert.ok(D, "PORTFOLIO_DATA should be attached to window");
  assert.equal(D.profile.name, "Gollavilli Navya Sri Annapurna");

  const expectedShorts = [
    "ClassRep",
    "Sports Club",
    "Pitch Fest",
    "Global Week",
    "AI Pulse",
    "Dance Club VP",
    "Monitor"
  ];
  assert.deepEqual(Array.from(D.roles, (r) => r.short), expectedShorts);

  assert.equal(D.skills.length, 31);
  assert.equal(D.skills.filter((s) => s.tier === 1).length, 12);
  assert.equal(D.skills.filter((s) => s.tier === 2).length, 8);
  assert.equal(D.skills.filter((s) => s.tier === 3).length, 6);
  assert.equal(D.skills.filter((s) => s.tier === 4).length, 5);
  assert.equal(D.skillLinks.length, 31);

  const skillNames = new Set(D.skills.map((s) => s.name));
  for (const [a, b] of D.skillLinks) {
    assert.ok(skillNames.has(a), `Skill link source missing: ${a}`);
    assert.ok(skillNames.has(b), `Skill link target missing: ${b}`);
  }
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
    assert.ok(home.body.includes("RYTHM"));

    const css = await fetchLocal("/styles.css");
    assert.equal(css.status, 200);
    assert.match(css.headers["content-type"], /text\/css/);

    const js = await fetchLocal("/assets/js/app.js");
    assert.equal(js.status, 200);
    assert.match(js.headers["content-type"], /javascript/);

    const missing = await fetchLocal("/does-not-exist.html");
    assert.equal(missing.status, 404);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("app.js renders 3D role circle, 26-node constellation, and interactive CV", () => {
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
      appendChild(child) { this.children.push(child); return child; },
      addEventListener(type, fn) {
        if (!this.listeners[type]) this.listeners[type] = [];
        this.listeners[type].push(fn);
      },
      dispatch(type, event = {}) {
        (this.listeners[type] || []).forEach((fn) => fn({ target: this, preventDefault() {}, ...event }));
      },
      querySelectorAll() { return []; },
      querySelector() { return null; },
      closest() { return null; },
      matches() { return false; }
    };
    Object.defineProperty(el, "innerHTML", {
      get() { return this._innerHTML; },
      set(val) { this._innerHTML = String(val); }
    });
    return el;
  }

  const byId = {};
  const ids = [
    "themeToggle", "burger", "nav", "rosettePetals", "rosetteNote",
    "stageReadout", "people", "orgMap", "orbit3dTilt", "orbitSpinGroup",
    "rolePills", "roleDeck", "peopleStepCounter", "peopleProgressFill",
    "projectsGrid", "constellationSvg", "skillInspector", "skInt",
    "cvSheet", "cvStatus", "printCvBtn", "copySummaryBtn", "resetContactBtn"
  ];
  ids.forEach((id) => { byId[id] = createEl("div"); });
  byId.rosetteStage = createEl("div");

  const store = new Map();
  const mockDoc = {
    documentElement: createEl("html"),
    querySelector(sel) {
      if (sel.startsWith("#")) return byId[sel.slice(1)] || null;
      if (sel === ".rosette-stage") return byId.rosetteStage;
      return null;
    },
    querySelectorAll() { return []; },
    createElementNS(_, tag) { return createEl(tag); },
    addEventListener() {}
  };
  mockDoc.documentElement.setAttribute("data-theme", "light");

  const sandbox = {
    window: { innerWidth: 1280, innerHeight: 800, addEventListener() {} },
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

  assert.ok(byId.orgMap.innerHTML.includes("orbitSpinGroup"), "Rotatable orbit group rendered");
  assert.ok(byId.roleDeck.innerHTML.includes("Class Representative"), "All 7 role cards rendered into 3D deck");
  assert.ok(byId.roleDeck.innerHTML.includes("Class Monitor"), "Monitor role rendered in 3D deck");
  assert.equal((byId.constellationSvg.innerHTML.match(/class="c-node /g) || []).length, 26, "All 26 skill nodes rendered");
  assert.equal((byId.constellationSvg.innerHTML.match(/class="c-link"/g) || []).length, 31, "All 31 skill links rendered");
  assert.ok(byId.skInt.textContent.includes("K-pop dance"), "Tier 4 personal interests listed");
  assert.ok(byId.cvSheet.innerHTML.includes("Gollavilli Navya Sri Annapurna"), "CV sheet rendered");
  assert.ok(byId.cvSheet.innerHTML.includes("navya.gollavilli@universalai.in"), "CV includes default email");
  assert.ok(byId.cvSheet.innerHTML.includes("6300832919"), "CV includes default phone");
  assert.ok(byId.cvSheet.innerHTML.includes("navya-sri-annapurna-gollavilli-4b3126419"), "CV includes default LinkedIn");
});
