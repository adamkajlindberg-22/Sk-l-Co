// Slår ihop delarna i src/js till docs/assets/site.js i rätt ordning.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
const parts = ["01-core.js", "02-pages.js", "03-product.js", "04-tools.js", "045-legal.js", "046-auth.js","047-tillsammans.js","048-delat.js", "049-shopify.js", "05-account.js", "055-lux.js", "056-motion.js", "06-i18n.js"];
let out = parts.map(p => readFileSync(new URL(`../src/js/${p}`, import.meta.url), "utf8")).join("");
// Ordlistan får en ny adress varje gång den ändras, så att webbläsare inte visar en gammal kopia.
const dict = new URL("../docs/assets/i18n-en.json", import.meta.url);
if (existsSync(dict)) out = out.replace("i18n-en.json?v=1", "i18n-en.json?v=" + createHash("md5").update(readFileSync(dict)).digest("hex").slice(0, 8));
writeFileSync(new URL("../docs/assets/site.js", import.meta.url), out);
console.log(`docs/assets/site.js byggd (${(out.length / 1024).toFixed(0)} kB)`);
await import("./pages.mjs");
