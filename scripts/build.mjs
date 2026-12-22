// Slår ihop delarna i src/js till docs/assets/site.js i rätt ordning.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
const parts = ["01-core.js", "02-pages.js", "03-product.js", "04-tools.js", "042-3d.js", "045-legal.js", "046-auth.js","047-tillsammans.js","048-delat.js", "049-shopify.js", "05-account.js", "052-kunskap.js", "055-lux.js", "056-motion.js", "057-app.js", "06-i18n.js"];
let out = parts.map(p => readFileSync(new URL(`../src/js/${p}`, import.meta.url), "utf8")).join("");
// Ordlistan får en ny adress varje gång den ändras, så att webbläsare inte visar en gammal kopia.
const dict = new URL("../docs/assets/i18n-en.json", import.meta.url);
if (existsSync(dict)) out = out.replace("i18n-en.json?v=1", "i18n-en.json?v=" + createHash("md5").update(readFileSync(dict)).digest("hex").slice(0, 8));
// 3D-delen (npm run 3d) får också en ny adress när den ändras
const d3 = new URL("../docs/assets/bord3d.js", import.meta.url);
if (existsSync(d3)) out = out.replace("bord3d.js?v=1", "bord3d.js?v=" + createHash("md5").update(readFileSync(d3)).digest("hex").slice(0, 8));
writeFileSync(new URL("../docs/assets/site.js", import.meta.url), out);
console.log(`docs/assets/site.js byggd (${(out.length / 1024).toFixed(0)} kB)`);

// Appen: docs/sw.js med version och förlista (kärnfilerna och korten), så att sajten fungerar utan nät.
{
  const { readdirSync } = await import("node:fs");
  const html = readFileSync(new URL("../docs/index.html", import.meta.url), "utf8");
  const css = readFileSync(new URL("../docs/assets/site.css", import.meta.url));
  const pick = re => (html.match(re) || [, null])[1];
  const pre = ["./", "site.webmanifest", pick(/href="(assets\/site\.css[^"]*)"/), pick(/src="(assets\/site\.js[^"]*)"/),
    pick(/href="(assets\/favicon\.svg[^"]*)"/), "assets/icon-192.png",
    ...readdirSync(new URL("../docs/assets/", import.meta.url)).filter(n => /^p-.*-480\.webp$/.test(n)).map(n => "assets/" + n)].filter(Boolean);
  const ver = createHash("md5").update(out).update(css).update(html).digest("hex").slice(0, 10);
  const sw = readFileSync(new URL("../src/sw.js", import.meta.url), "utf8").replace("__VERSION__", ver).replace("__PRELIST__", JSON.stringify(pre));
  writeFileSync(new URL("../docs/sw.js", import.meta.url), sw);
  console.log(`docs/sw.js byggd (version ${ver}, ${pre.length} filer i förlistan)`);
}
await import("./pages.mjs");
await import("./mejl.mjs");
await import("./shopify-csv.mjs");
