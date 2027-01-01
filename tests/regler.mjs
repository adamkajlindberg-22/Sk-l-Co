/* Provar databasreglerna (firebase/database.rules.json) mot Firebases egen låtsasdatabas. Rör aldrig den riktiga databasen.
   Körs för hand när reglerna ändras, i en egen mapp utanför repot:
     npm i firebase-tools @firebase/rules-unit-testing firebase
     npx firebase setup:emulators:database
     FB=/sökväg/till/mappen node tests/regler.mjs
   Startar databasen själv (kräver Java). */
import { createRequire } from "module";
import { spawn } from "child_process";
import { readFileSync, readdirSync } from "fs";
import { homedir } from "os";
const FB = process.env.FB;
if (!FB) { console.log("Hoppar över: sätt FB till mappen där firebase-tools och rules-unit-testing är installerade."); process.exit(0); }
const req = createRequire(FB + "/package.json");
const { initializeTestEnvironment, assertFails, assertSucceeds } = req("@firebase/rules-unit-testing");
const D = req("firebase/database");
const jarDir = homedir() + "/.cache/firebase/emulators/";
const jar = readdirSync(jarDir).filter(f => /^firebase-database-emulator.*\.jar$/.test(f)).pop();
const PORT = 9123, srv = spawn("java", ["-jar", jarDir + jar, "--host", "127.0.0.1", "--port", String(PORT)], { stdio: "ignore" });
const rules = readFileSync(new URL("../firebase/database.rules.json", import.meta.url), "utf8");
let env; for (let i = 0; i < 40 && !env; i++) { await new Promise(r => setTimeout(r, 500)); try { env = await initializeTestEnvironment({ projectId: "demo-skal", database: { host: "127.0.0.1", port: PORT, rules } }); } catch (e) { if (i === 39) throw e; } }
let fel = 0; const prov = async (n, p, ska) => { try { await (ska ? assertSucceeds(p()) : assertFails(p())); console.log("ok  ", n); } catch (e) { fel++; console.log("FEL ", n, "·", String(e.message || e).slice(0, 160)); } };
const ja = (n, p) => prov("går: " + n, p, true), nej = (n, p) => prov("nekas: " + n, p, false);
const db = u => (u ? env.authenticatedContext(u) : env.unauthenticatedContext()).database();
const A = db("anna"), B = db("bo"), U = db(null), r = (d, p) => d.ref(p), ts = Date.now();
const L = "Ab3dEf7hJk", M = { owner: "anna", ownerName: "Anna", name: "Bröllopslista", type: "brollop", items: ["coupe", "nora"], ts };

console.log("Glasskåpet");
await ja("ägaren sparar", () => r(A, "glasskap/anna").set({ json: "{}", ts }));
await ja("ägaren läser", () => r(A, "glasskap/anna").get());
await nej("en annan läser", () => r(B, "glasskap/anna").get());
await nej("en annan skriver", () => r(B, "glasskap/anna").set({ json: "{}", ts }));
await nej("utan konto", () => r(U, "glasskap/anna").get());
await nej("något annat än glasskåpet", () => r(A, "glasskap/anna").set({ json: "{}", ts, film: "x" }));
await nej("två miljoner tecken", () => r(A, "glasskap/anna").set({ json: "x".repeat(2e6), ts }));
await ja("ägaren raderar", () => r(A, "glasskap/anna").remove());

console.log("Delade listor");
await nej("markera köpt på en lista som inte finns", () => r(U, `listor/${L}/kopt/coupe`).set({ name: "X", ts }));
await ja("ägaren delar", () => r(A, `listor/${L}/meta`).set(M));
await ja("gäst utan konto läser", () => r(U, `listor/${L}`).get());
await nej("alla listor på en gång", () => r(U, "listor").get());
await nej("en annan tar över listan", () => r(B, `listor/${L}/meta`).set({ ...M, owner: "bo" }));
await nej("en annan ändrar namnet", () => r(B, `listor/${L}/meta`).update({ name: "Kapad" }));
await nej("gäst ändrar namnet", () => r(U, `listor/${L}/meta/name`).set("Kapad"));
await nej("id med fel längd", () => r(A, "listor/kort/meta").set(M));
await nej("för långt namn på listan", () => r(A, `listor/${L}/meta`).update({ name: "x".repeat(500) }));
await nej("okänt fält", () => r(A, `listor/${L}/meta`).update({ html: "<b>" }));
await ja("ägaren lägger till ett glas", () => r(A, `listor/${L}/meta`).update({ name: "Vår lista", items: ["coupe", "nora", "perla"], ts }));
await ja("gäst utan konto markerar köpt", () => r(U, `listor/${L}/kopt/coupe`).set({ name: "Moster Karin", ts }));
await ja("ägaren önskar sig sex av samma glas", () => r(A, `listor/${L}/meta`).update({ items: ["coupe", "coupe", "coupe", "nora", "nora", "perla"], ts }));
await ja("en annan gäst köper nummer två av samma glas", () => r(U, `listor/${L}/kopt/coupezab`).set({ name: "Farbror Ulf", ts }));
await nej("nummer två en gång till", () => r(U, `listor/${L}/kopt/coupezab`).set({ name: "Någon annan", ts }));
await nej("samma glas en gång till", () => r(U, `listor/${L}/kopt/coupe`).set({ name: "Någon annan", ts }));
await nej("gäst tar bort en markering", () => r(U, `listor/${L}/kopt/coupe`).remove());
await nej("inget namn", () => r(U, `listor/${L}/kopt/nora`).set({ ts }));
await nej("för långt namn", () => r(U, `listor/${L}/kopt/nora`).set({ name: "x".repeat(41), ts }));
await nej("extra fält", () => r(U, `listor/${L}/kopt/nora`).set({ name: "X", ts, bild: "y" }));
await nej("konstigt glas", () => r(U, `listor/${L}/kopt/NORA-1`).set({ name: "X", ts }));
await ja("ägaren ångrar en markering", () => r(A, `listor/${L}/kopt/coupe`).remove());
await ja("ägaren tar bort listan", () => r(A, `listor/${L}/meta`).set({ owner: "anna", borta: true, ts }));
await nej("köpt på en borttagen lista", () => r(U, `listor/${L}/kopt/nora`).set({ name: "X", ts }));

console.log("Grupper");
const G = { host: "anna", hostName: "Anna", name: "Julbordet", theme: "alla", deck: ["coupe", "nora"], ts };
await nej("gå med i en grupp som inte finns", () => r(B, "rum/ABC234/folk/bo").update({ name: "Bo", ts }));
await ja("skapa", () => r(A, "rum/ABC234/meta").set(G));
await nej("skapa i någon annans namn", () => r(B, "rum/ABC235/meta").set(G));
await nej("en annan ändrar gruppen", () => r(B, "rum/ABC234/meta").set({ ...G, host: "bo" }));
await nej("läsa utan konto", () => r(U, "rum/ABC234").get());
await ja("gå med", () => r(B, "rum/ABC234/folk/bo").update({ name: "Bo", ts }));
await ja("läsa gruppen", () => r(B, "rum/ABC234").get());
await ja("svepa ja", () => r(B, "rum/ABC234/folk/bo/votes/coupe").set(1));
await ja("spara", () => r(B, "rum/ABC234/folk/bo/votes/nora").set(2));
await ja("ångra ett svep", () => r(B, "rum/ABC234/folk/bo/votes/nora").remove());
await nej("svepa med ett annat värde", () => r(B, "rum/ABC234/folk/bo/votes/coupe").set(99));
await nej("svepa åt någon annan", () => r(B, "rum/ABC234/folk/anna/votes/coupe").set(1));
await ja("den som skapade påminner", () => r(A, "rum/ABC234/paminn/bo").set(ts));
await nej("en annan påminner", () => r(B, "rum/ABC234/paminn/anna").set(ts));
await ja("kontot raderas: byt namn", () => r(A, "rum/ABC234/meta").update({ hostName: "Någon" }));
await ja("lämna gruppen", () => r(B, "rum/ABC234/folk/bo").remove());

console.log("Dukningar");
const K = "Zz9yXx8wVv", T = { owner: "anna", ownerName: "Anna", title: "Jul för 12, klassisk", data: { season: "jul", style: "klassisk", guests: 12, on: ["vin", "vatten"], pick: { vin: "bourgogne" }, table: "ek" }, ts };
await nej("rösta på ett bord som inte finns", () => r(B, `bord/${K}/rost/bo`).set({ name: "Bo", v: 1, c: "", ts }));
await ja("dela", () => r(A, `bord/${K}/meta`).set(T));
await nej("läsa utan konto", () => r(U, `bord/${K}`).get());
await ja("vännen läser", () => r(B, `bord/${K}`).get());
await ja("rösta", () => r(B, `bord/${K}/rost/bo`).set({ name: "Bo", v: -1, c: "Ta coupe i stället", ts }));
await ja("ändra sin röst", () => r(B, `bord/${K}/rost/bo`).set({ name: "Bo", v: 1, c: "", ts }));
await nej("rösta åt någon annan", () => r(B, `bord/${K}/rost/anna`).set({ name: "Bo", v: 1, c: "", ts }));
await nej("rösta tusen", () => r(B, `bord/${K}/rost/bo`).set({ name: "Bo", v: 1000, c: "", ts }));
await nej("för lång kommentar", () => r(B, `bord/${K}/rost/bo`).set({ name: "Bo", v: 1, c: "x".repeat(201), ts }));
await nej("en annan ändrar bordet", () => r(B, `bord/${K}/meta`).set({ ...T, owner: "bo" }));
await ja("ägaren tar bort", () => r(A, `bord/${K}/meta`).set({ owner: "anna", borta: true, ts }));

console.log("Allt annat");
await nej("skriva i roten", () => r(A, "nytt").set("x"));
await nej("läsa allt", () => r(A, "/").get());
console.log(fel ? `${fel} FEL` : "KLART"); await env.cleanup().catch(() => {}); srv.kill(); process.exit(fel ? 1 : 0);
