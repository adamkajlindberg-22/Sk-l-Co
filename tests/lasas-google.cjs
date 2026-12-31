/* Låtsas vara Google Apps Script: kör mottagare/Kod.gs med ett kalkylark och en mejllåda i minnet.
   node tests/lasas-google.cjs [port]. POST / är mottagaren, GET /lage visar ark och mejl, POST /styr ändrar läget ({kvot, trasigt, minuter}) */
const http = require("http"), vm = require("vm"), fs = require("fs"), crypto = require("crypto");
const L = { ark: {}, mejl: [], kvot: 100, trasigt: false, extra: 0, svar: {} };
class Tid extends Date { constructor(...a) { a.length ? super(...a) : super(Date.now() + L.extra) } static now() { return Date.now() + L.extra } }
const cell = x => typeof x === "string" && x[0] === "'" ? x.slice(1) : typeof x === "string" && x[0] === "=" ? "#FORMEL" : x;
const blad = namn => { const D = L.ark[namn] || (L.ark[namn] = []); return {
  getMaxRows: () => 1000, setFrozenRows() {}, getLastRow: () => D.length, getLastColumn: () => D[0].length,
  appendRow: r => { D.push(r.map(cell)) }, deleteRow: n => { D.splice(n - 1, 1) },
  getRange: (r, k, h = 1, w = 1) => ({ setNumberFormat() {}, getValues: () => D.slice(r - 1, r - 1 + h).map(x => x.slice(k - 1, k - 1 + w)), setValue: v => { D[r - 1][k - 1] = cell(v) }, setValues: V => V.forEach((x, i) => x.forEach((v, j) => { D[r - 1 + i][k - 1 + j] = cell(v) })) }) } };
const lager = {}, tyst = { error() {}, log() {} };
const G = vm.createContext({ Date: Tid, console: tyst,
  SpreadsheetApp: { flush() {}, getActiveSpreadsheet: () => ({ getUrl: () => "https://docs.google.test/ark", getSheetByName: n => L.ark[n] ? blad(n) : null, insertSheet: n => blad(n) }) },
  MailApp: { getRemainingDailyQuota: () => L.kvot, sendEmail: m => { if (L.trasigt || L.kvot < 1) throw new Error("Service invoked too many times"); L.kvot--; L.mejl.push(m) } },
  LockService: { getScriptLock: () => ({ tryLock: () => true, waitLock() {}, releaseLock() {} }) },
  CacheService: { getScriptCache: () => ({ get: k => lager[k] || null, put: (k, v) => { lager[k] = v } }) },
  Utilities: { getUuid: () => crypto.randomUUID(), formatDate: (d, z) => new Intl.DateTimeFormat("sv-SE", { timeZone: z, dateStyle: "short", timeStyle: "medium" }).format(d) },
  ContentService: { MimeType: { JSON: "json" }, createTextOutput: t => ({ t, setMimeType() { return this } }) } });
vm.runInContext(fs.readFileSync(process.env.KOD || __dirname + "/../mottagare/Kod.gs", "utf8"), G);
if (process.argv[2]) http.createServer((q, r) => {
  let b = ""; q.on("data", x => b += x).on("end", () => {
    const u = new URL(q.url, "http://x");
    if (u.pathname === "/lage") return r.end(JSON.stringify(L));
    if (u.pathname === "/styr") { const s = JSON.parse(b); if (s.minuter) L.extra += s.minuter * 6e4; if ("kvot" in s) L.kvot = s.kvot; if ("trasigt" in s) L.trasigt = s.trasigt; if (s.kor) G[s.kor](); return r.end("ok") }
    /* Som Google: frågan OPTIONS får inget lov, och svaret ligger på en annan adress */
    if (q.method === "OPTIONS") { r.writeHead(405); return r.end() }
    if (q.method === "POST") { const k = crypto.randomUUID(); L.svar[k] = G.doPost({ postData: { contents: b } }).t; r.writeHead(302, { location: "/svar?k=" + k, "access-control-allow-origin": "*" }); return r.end() }
    r.writeHead(200, { "access-control-allow-origin": "*", "content-type": "application/json" }); r.end(u.pathname === "/svar" ? L.svar[u.searchParams.get("k")] : G.doGet({}).t);
  });
}).listen(+process.argv[2], () => console.log("lyssnar"));
module.exports = { G, L };
