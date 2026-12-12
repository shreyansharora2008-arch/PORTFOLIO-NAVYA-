const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.resolve(__dirname, "..");
const DIST = path.join(ROOT, "dist");

function copyRecursive(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

function build() {
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(DIST, { recursive: true });

  const entries = ["index.html", "styles.css", "assets"];
  for (const entry of entries) {
    const src = path.join(ROOT, entry);
    if (!fs.existsSync(src)) {
      throw new Error(`Missing required build input: ${entry}`);
    }
    copyRecursive(src, path.join(DIST, entry));
  }

  // Validate compiled JS assets in dist/
  const jsFiles = [
    path.join(DIST, "assets", "js", "data.js"),
    path.join(DIST, "assets", "js", "scene3d.js"),
    path.join(DIST, "assets", "js", "app.js")
  ];
  for (const file of jsFiles) {
    const code = fs.readFileSync(file, "utf8");
    new vm.Script(code, { filename: path.relative(DIST, file) });
  }

  console.log("Production build completed -> dist/");
}

build();
