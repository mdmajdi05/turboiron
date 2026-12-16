/**
 * Optional public-data migration. The default mode is a dry run.
 * Extend REPLACEMENTS with the confirmed old domain/email values for the deployment.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(root, "public/data");
const sourceFiles = ["brands.json", "legacy-catalog.json", "nav.json", "products.json"];
const replacements = [
  [/AGO Aviation/gi, "TurboIron"],
  [/aeroturbinespare\.com/gi, "turboiron.com"],
  [/@aeroturbinespare\.com/gi, "@turboiron.com"],
  [/agoaviation\.com/gi, "turboiron.com"],
  [/@agoaviation\.com/gi, "@turboiron.com"],
];
const write = process.argv.includes("--write");
let total = 0;
for (const file of sourceFiles) {
  const fullPath = path.join(dir, file);
  const original = await fs.readFile(fullPath, "utf8");
  let next = original;
  for (const [pattern, replacement] of replacements) next = next.replace(pattern, replacement);
  if (next !== original) {
    const matches = replacements.reduce((sum, [pattern]) => sum + [...original.matchAll(new RegExp(pattern.source, pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`))].length, 0);
    total += matches;
    if (write) {
      await fs.writeFile(fullPath, next, "utf8");
      console.log(`Updated ${file}`);
    } else {
      console.log(`Would update ${file}`);
    }
  }
}
console.log(`${write ? "Applied" : "Dry run found"} ${total} matching source-data occurrence(s).`);
if (!write) console.log("Run `node scripts/migrate-data.mjs --write` only after confirming the target brand and domain replacements. All edits remain inside public/data/.");
