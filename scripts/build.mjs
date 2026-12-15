// Build step: run checks, then assemble the static site into dist/.
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

execFileSync(process.execPath, [join(root, "scripts", "check.mjs")], { stdio: "inherit" });

const dist = join(root, "dist");
if (existsSync(dist)) rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

for (const f of ["index.html", "styles.css"]) {
  writeFileSync(join(dist, f), readFileSync(join(root, f)));
}

console.log("Build complete → dist/");
