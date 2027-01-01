// Regler för webbhotellet: docs/_headers (Cloudflare Pages och Netlify) och docs/.htaccess (Hostinger och andra med Apache eller LiteSpeed).
// Byggs av npm run build ur butik.json och de byggda sidorna. GitHub Pages läser inte filerna, men de gör ingen skada där.
// npm run dev och alla tester kör med samma säkerhetsregler (scripts/server.py). Se webbhotell/README.md.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { B } from "./butik.mjs";

const docs = new URL("../docs/", import.meta.url);
// De små skripten i sidorna får köra om de är precis de här. Allt annat som någon lyckas skriva in i en sida stoppas
const skript = new Set();
for (const f of readdirSync(docs, { recursive: true }).filter(f => f.endsWith(".html"))) {
  const h = readFileSync(new URL(f.replace(/\\/g, "/"), docs), "utf8"), utan = h.replace(/<script[\s\S]*?<\/script>/g, "");
  for (const [, a, b] of h.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) if (b && !/ld\+json/.test(a)) skript.add(b);
  const on = utan.match(/<[^>]*\son[a-z]+="[^"]*"/); if (on) throw new Error(`docs/${f}: ${on[0].slice(0, 90)}. Skriv en lyssnare i ett skript i stället, annars stoppas den av säkerhetsreglerna.`);
}
if (skript.size > 12) throw new Error(`${skript.size} olika skript i sidorna. Ett skript ska vara detsamma på alla sidor och läsa sina uppgifter ur data-, annars ryms inte säkerhetsreglerna i en rad.`);
const sha = [...skript].map(s => `'sha256-${createHash("sha256").update(s).digest("base64")}'`).sort();

const auth = readFileSync(new URL("../src/js/046-auth.js", import.meta.url), "utf8").match(/authDomain:"([^"]+)"/)[1];
const shop = [B.shopify.domain, (B.testbutik || {}).domain].filter(Boolean).map(d => "https://" + d);
const mot = [B.ta_emot_anger, B.ta_emot_nyhetsbrev, B.radgivare || ""].filter(u => /^https:/.test(u)).map(u => new URL(u).origin);
if (mot.some(u => u.includes("script.google.com"))) mot.push("https://script.googleusercontent.com"); // Google skickar svaret därifrån
const gtm = !!B.google_tag_manager, uniq = L => [...new Set(L)];
const regler = {
  "default-src": ["'self'"],
  "script-src": ["'self'", ...sha, "https://www.gstatic.com/firebasejs/", "https://apis.google.com", "https://*.firebasedatabase.app", ...(gtm ? ["https://www.googletagmanager.com"] : [])],
  "style-src": ["'self'", "'unsafe-inline'"],
  "img-src": ["'self'", "data:", "blob:", ...(gtm ? ["https://www.googletagmanager.com", "https://*.google-analytics.com"] : [])],
  "font-src": ["'self'"],
  "media-src": ["'self'", "blob:"],
  "connect-src": uniq(["'self'", "https://*.googleapis.com", "https://*.firebasedatabase.app", "wss://*.firebasedatabase.app", ...shop, ...mot, ...(gtm ? ["https://www.googletagmanager.com", "https://*.google-analytics.com", "https://*.analytics.google.com"] : [])]),
  "frame-src": ["https://" + auth, "https://apis.google.com"],
  "worker-src": ["'self'"],
  "object-src": ["'none'"],
  "base-uri": ["'self'"],
  "form-action": ["'self'"],
  "frame-ancestors": ["'none'"],
};
const csp = Object.entries(regler).map(([k, v]) => k + " " + v.join(" ")).join("; ");
if (csp.length > 1900) throw new Error(`Säkerhetsreglerna är ${csp.length} tecken. Cloudflare tar högst 2 000 på en rad.`);
const alla = {
  "Content-Security-Policy": csp,
  "Strict-Transport-Security": "max-age=31536000",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
  "Cross-Origin-Opener-Policy": "same-origin-allow-popups", // inloggningen med Google öppnas i ett eget fönster
};
// Hur länge webbläsaren får behålla en fil. Skript, stil, ordlista, typsnitt och film har en ny adress när de ändras. Sidorna frågar alltid
const AR = 31536000, MAN = 2592000, DAG = 86400;
const spara = { js: AR, css: AR, json: AR, woff2: AR, mp4: AR, webp: MAN, jpg: DAG, png: DAG, svg: DAG, usdz: DAG, glb: DAG };
const typ = { usdz: "model/vnd.usdz+zip", glb: "model/gltf-binary" };
const sist = "Byggd av scripts/vard.mjs. Ändra där, inte här. Se webbhotell/README.md";

writeFileSync(new URL("_headers", docs), `# ${sist}\n/*\n` + Object.entries(alla).map(([k, v]) => `  ${k}: ${v}`).join("\n") + "\n"
  + Object.entries(spara).map(([e, s]) => `/assets/*.${e}\n  Cache-Control: public, max-age=${s}\n${typ[e] ? `  Content-Type: ${typ[e]}\n` : ""}`).join(""));

const u = new URL(B.adress), egen = !/github\.io$/.test(u.hostname), annan = u.hostname.startsWith("www.") ? u.hostname.slice(4) : "www." + u.hostname, re = s => s.replace(/\./g, "\\.");
/* Filer som laddas upp en i taget kan hinna hämtas innan den nya ligger på plats. Därför högst en dag för skript och stil här,
   medan Cloudflare och Netlify byter alla filer på en gång */
const apache = { ...spara, js: DAG, css: DAG, json: DAG };
const efter = Object.entries(apache).reduce((m, [e, s]) => { (m[s] = m[s] || []).push(e); return m; }, {});
writeFileSync(new URL(".htaccess", docs), `# ${sist}
Options -Indexes
DirectoryIndex index.html
ErrorDocument 404 ${u.pathname}404.html
AddType application/manifest+json .webmanifest
AddType image/webp .webp
AddType font/woff2 .woff2
AddType video/mp4 .mp4
${Object.entries(typ).map(([e, t]) => `AddType ${t} .${e}`).join("\n")}
AddCharset utf-8 .html .js .css .json .txt .xml .webmanifest
${egen ? `
# Alltid https och en enda adress
<IfModule mod_rewrite.c>
RewriteEngine On
RewriteCond %{HTTP_HOST} ^(${re(u.hostname)}|${re(annan)})$ [NC]
RewriteCond %{HTTPS} !=on
RewriteCond %{HTTP:X-Forwarded-Proto} !https
RewriteRule ^ https://${u.hostname}%{REQUEST_URI} [R=301,L]
RewriteCond %{HTTP_HOST} ^${re(annan)}$ [NC]
RewriteRule ^ https://${u.hostname}%{REQUEST_URI} [R=301,L]
</IfModule>
` : ""}
<IfModule mod_headers.c>
${Object.entries(alla).map(([k, v]) => `Header always set ${k} "${v}"`).join("\n")}
Header set Cache-Control "no-cache"
${Object.entries(efter).map(([s, E]) => `<FilesMatch "\\.(${E.join("|")})$">\nHeader set Cache-Control "public, max-age=${s}"\n</FilesMatch>`).join("\n")}
<Files "sw.js">
Header set Cache-Control "no-cache"
</Files>
</IfModule>

<IfModule mod_deflate.c>
AddOutputFilterByType DEFLATE text/html text/css text/plain text/xml text/javascript application/javascript application/json application/xml application/manifest+json image/svg+xml
</IfModule>
`);
console.log(`Regler för webbhotellet: docs/_headers och docs/.htaccess (${skript.size} skript i sidorna, ${csp.length} tecken)`);
