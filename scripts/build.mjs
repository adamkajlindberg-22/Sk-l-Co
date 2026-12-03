// Slår ihop delarna i src/js till docs/assets/site.js i rätt ordning.
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
const parts = ["01-core.js", "02-pages.js", "03-product.js", "04-tools.js", "045-legal.js", "046-auth.js","047-tillsammans.js","048-delat.js", "049-shopify.js", "05-account.js", "055-lux.js", "06-i18n.js"];
let out = parts.map(p => readFileSync(new URL(`../src/js/${p}`, import.meta.url), "utf8")).join("");
// Runt glaset: varje mapp docs/assets/360/{id}/ med 00.webp, 01.webp ... i följd blir ett glas i SPIN.
// Bredd och höjd läses ur första bilden (WebP VP8/VP8L/VP8X), så att visaren vet bildens form.
const spinDir = new URL("../docs/assets/360/", import.meta.url), spin = {};
function webpSize(b) {
  const t = b.toString("ascii", 12, 16);
  if (t === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (t === "VP8L") { const v = b.readUInt32LE(21); return [(v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1]; }
  if (t === "VP8X") return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  return [0, 0];
}
if (existsSync(spinDir)) for (const id of readdirSync(spinDir).sort()) {
  const files = new Set(existsSync(new URL(id + "/", spinDir)) ? readdirSync(new URL(id + "/", spinDir)) : []);
  let n = 0; while (files.has(String(n).padStart(2, "0") + ".webp")) n++;
  if (n < 8) { if (files.size) console.warn(`360: ${id} hoppas över, bara ${n} bilder i följd`); continue; }
  const [w, h] = webpSize(readFileSync(new URL(`${id}/00.webp`, spinDir)));
  spin[id] = { n, w, h };
}
out = out.replace("/*SPIN*/{}", JSON.stringify(spin));
writeFileSync(new URL("../docs/assets/site.js", import.meta.url), out);
console.log(`docs/assets/site.js byggd (${(out.length / 1024).toFixed(0)} kB), Runt glaset: ${Object.keys(spin).join(", ") || "inga glas"}`);
await import("./pages.mjs");
