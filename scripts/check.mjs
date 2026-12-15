// Lightweight static-site checks: files exist, referenced assets resolve,
// and basic HTML tag balance holds. No external dependencies.
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];

const required = ["index.html", "styles.css"];
for (const f of required) {
  if (!existsSync(join(root, f))) errors.push(`Missing required file: ${f}`);
}

if (existsSync(join(root, "index.html"))) {
  const html = readFileSync(join(root, "index.html"), "utf8");

  // Referenced local assets must exist.
  const refs = [...html.matchAll(/(?:href|src)="(?!https?:|#|mailto:)([^"]+)"/g)].map((m) => m[1]);
  for (const ref of refs) {
    if (!existsSync(join(root, ref))) errors.push(`Referenced asset not found: ${ref}`);
  }

  // Basic structural sanity.
  if (!/<title>[^<]+<\/title>/.test(html)) errors.push("Missing <title>");
  if (!/<meta name="description"/.test(html)) errors.push("Missing meta description");

  // Balance of a few key container tags.
  for (const tag of ["html", "head", "body", "main", "footer"]) {
    const open = (html.match(new RegExp(`<${tag}[\\s>]`, "g")) || []).length;
    const close = (html.match(new RegExp(`</${tag}>`, "g")) || []).length;
    if (open !== close) errors.push(`Unbalanced <${tag}> tags: ${open} open / ${close} close`);
  }
}

if (errors.length) {
  console.error("Checks failed:\n" + errors.map((e) => `  - ${e}`).join("\n"));
  process.exit(1);
}
console.log("All checks passed.");
