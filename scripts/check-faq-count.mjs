import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(await fs.readFile(path.join(root, "public/data/faqs.json"), "utf8"));
const errors = [];
for (const [pageType, items] of Object.entries(data)) {
  if (!Array.isArray(items)) errors.push(`${pageType} FAQ group must be an array`);
  else if (pageType === "home" ? items.length < 8 || items.length > 10 : pageType === "faqPage" ? items.length < 10 || items.length > 16 : items.length !== 5) {
    errors.push(`${pageType} needs ${pageType === "home" ? "8–10" : pageType === "faqPage" ? "10–16" : "exactly 5"} FAQ records; found ${items.length}`);
  }
}
for (const pageType of ["default", "home", "part", "brand", "category", "platform", "guide", "static", "faqPage"]) {
  if (!data[pageType]) errors.push(`Missing FAQ group: ${pageType}`);
}
if (errors.length) {
  console.error(`FAQ validation failed:\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
console.log("FAQ validation passed: standard page templates have exactly five FAQs home has 8–10 and the main FAQ page has 10–16.");
