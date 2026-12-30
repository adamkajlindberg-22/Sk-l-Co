/* {{namn}}: tar emot ånger och anmälningar till nyhetsbrevet, sparar dem i ett kalkylark och mejlar kunden.
   Filen mottagare/Kod.gs byggs från src/mottagare.gs av npm run build. Så här slår du på den: mottagare/README.md
   Körs i Google Apps Script, i butikens eget Google-konto. Inget lösenord och ingen nyckel ligger här. */
var BUTIK = { namn: {{js_namn}}, epost: {{js_epost}} };
var MEJL = "%%MEJL%%";
var ARK = {
  anger: ["Ånger", ["Ärende", "Mottagen", "Namn", "Order", "Gäller", "E-post", "Språk", "Mejl till kunden", "Betala tillbaka senast", "Klart"]],
  brev: ["Nyhetsbrev", ["Anmäld", "E-post", "Språk", "Läge", "Bekräftad", "Nyckel"]]
};
var ZON = "Europe/Stockholm";

/* Kör den här en gång, så skapas arken och Google frågar om lov. Du får ett provmejl */
function installera() {
  ark("anger"); ark("brev");
  MailApp.sendEmail({ to: BUTIK.epost, name: BUTIK.namn, subject: "Mottagaren är klar", body: "Ånger och anmälningar till nyhetsbrevet kommer nu hit och till kalkylarket:\n" + SpreadsheetApp.getActiveSpreadsheet().getUrl() });
}

function doPost(e) {
  var d; try { d = JSON.parse(e.postData.contents) } catch (x) { return svar({ ok: false, fel: "text" }) }
  if (!d || typeof d !== "object") return svar({ ok: false, fel: "text" });
  if (d.typ === "prov") return svar({ ok: true, butik: BUTIK.namn, mejlKvar: MailApp.getRemainingDailyQuota() });
  var las = LockService.getScriptLock();
  if (!las.tryLock(20000)) return svar({ ok: false, fel: "upptaget" });
  try { return svar(d.typ === "anger" ? tarAnger(d) : d.typ === "brev" ? tarBrev(d) : d.typ === "brevsvar" ? tarSvar(d) : { ok: false, fel: "typ" }) }
  catch (x) { console.error(x); return svar({ ok: false, fel: "fel" }) }
  finally { las.releaseLock() }
}

/* Öppnar någon adressen i en webbläsare syns bara att mottagaren är igång */
function doGet() { return ContentService.createTextOutput("Mottagaren är igång.") }

/* En ånger sparas alltid, också när mejlet inte går iväg. Samma ånger två gånger inom tio minuter (dubbeltryck, dåligt nät) blir en rad */
function tarAnger(d) {
  var namn = ren(d.namn, 80), order = ren(d.order, 60), varor = ren(d.varor, 400), epost = adress(d.epost), en = d.sprak === "en";
  if (!namn || !order) return { ok: false, fel: "uppgifter" };
  var a = ark("anger"), R = rader(a), tid = new Date(), dag = nu(tid).slice(0, 10);
  var forr = R.filter(function (r) { return String(r[2]) === namn && String(r[3]) === order && String(r[4]) === (varor || "Hela köpet") && String(r[5]) === epost && tid - new Date(iso(r[1])) < 6e5 })[0];
  if (forr) return { ok: true, nr: String(forr[0]), tid: iso(forr[1]), mejl: forr[7] === "Skickat" };
  if (R.filter(function (r) { return String(r[1]).slice(0, 10) === dag }).length >= 500) return { ok: false, fel: "många" };
  var nr = "A-" + ("000" + (R.reduce(function (m, r) { return Math.max(m, parseInt(String(r[0]).slice(2), 10) || 0) }, 0) + 1)).slice(-4);
  var senast = nu(new Date(tid.getTime() + 14 * 864e5)).slice(0, 10), mejl = "Ingen adress";
  a.appendRow([nr, nu(tid), namn, order, varor || "Hela köpet", epost, en ? "en" : "sv", "", senast, ""].map(cell)); SpreadsheetApp.flush();
  if (epost) {
    var idag = R.filter(function (r) { return String(r[5]) === epost && String(r[1]).slice(0, 10) === dag }).length;
    mejl = idag >= 5 ? "För många i dag" : skicka(epost, en ? "anger-en" : "anger", { nr: nr, namn: namn, order: order, varor: varor || (en ? "The whole purchase" : "Hela köpet"), tid: nu(tid) }) ? "Skickat" : "Gick inte att skicka";
  }
  a.getRange(R.length + 2, 8).setValue(mejl);
  /* Kan mejlet till butiken inte skickas ligger ångern ändå i arket */
  try { MailApp.sendEmail({ to: BUTIK.epost, name: BUTIK.namn, replyTo: epost || BUTIK.epost, subject: "Ånger " + nr + ", order " + order, body: "Ärende: " + nr + "\nMottagen: " + nu(tid) + "\nNamn: " + namn + "\nOrder: " + order + "\nGäller: " + (varor || "Hela köpet") + "\nE-post: " + (epost || "Ingen, kunden sparade kvittot som fil") + "\nBekräftelse till kunden: " + mejl + "\n\nBetala tillbaka senast " + senast + ". Du får vänta tills glasen har kommit tillbaka.\nSkriv i kolumnen Klart när ärendet är avslutat." }) } catch (x) { console.error(x) }
  return { ok: true, nr: nr, tid: tid.toISOString(), mejl: mejl === "Skickat" };
}

/* Ingen är med på listan förrän den har tryckt på länken i mejlet. Adresser som inte bekräftas raderas efter 30 dagar */
function tarBrev(d) {
  var epost = adress(d.epost), en = d.sprak === "en", a = ark("brev"), tid = new Date();
  if (!epost) return { ok: false, fel: "adress" };
  var R = rader(a);
  for (var i = R.length - 1; i >= 0; i--) if (R[i][3] === "Väntar" && tid - new Date(iso(R[i][0])) > 30 * 864e5) { a.deleteRow(i + 2); R.splice(i, 1) }
  var n = R.findIndex(function (r) { return String(r[1]) === epost }), k = n >= 0 ? String(R[n][5]) : Utilities.getUuid(), lager = CacheService.getScriptCache(), c = "b" + epost, hur = +(lager.get(c) || 0);
  if (hur >= 3) return { ok: true };
  lager.put(c, String(hur + 1), 21600);
  if (n < 0) { a.appendRow([nu(tid), epost, en ? "en" : "sv", "Väntar", "", k].map(cell)); SpreadsheetApp.flush() }
  return skicka(epost, en ? "brev-en" : "brev", { ja: "{{adress}}?brev=" + k, nej: "{{adress}}?brevslut=" + k }) ? { ok: true } : { ok: false, fel: "mejl" };
}

/* Länkarna i mejlet leder till sajten, som frågar en gång till och skickar svaret hit */
function tarSvar(d) {
  var k = text(d.nyckel, 60), a = ark("brev"), R = rader(a), i = k ? R.findIndex(function (r) { return String(r[5]) === k }) : -1;
  if (i < 0) return { ok: false, fel: "nyckel" };
  if (d.svar === "nej") a.deleteRow(i + 2);
  else if (R[i][3] !== "Bekräftad") a.getRange(i + 2, 4, 1, 2).setValues([["Bekräftad", nu()]]);
  return { ok: true };
}

/* ---------- Hjälpare ---------- */
function ark(k) {
  var b = SpreadsheetApp.getActiveSpreadsheet(), a = b.getSheetByName(ARK[k][0]);
  if (!a) { a = b.insertSheet(ARK[k][0]); a.getRange(1, 1, a.getMaxRows(), ARK[k][1].length).setNumberFormat("@"); a.appendRow(ARK[k][1]); a.setFrozenRows(1) }
  return a;
}
function rader(a) { var n = a.getLastRow(); return n < 2 ? [] : a.getRange(2, 1, n - 1, a.getLastColumn()).getValues().map(function (r) { return r.map(function (x) { return x instanceof Date ? nu(x) : x }) }) }
function skicka(till, k, v) {
  try {
    if (MailApp.getRemainingDailyQuota() < 2) return false;
    var m = MEJL[k], h = m.html, t = m.text;
    Object.keys(v).forEach(function (n) { h = h.split("%" + n + "%").join(html(v[n])); t = t.split("%" + n + "%").join(v[n]) });
    MailApp.sendEmail({ to: till, name: BUTIK.namn, replyTo: BUTIK.epost, subject: m.amne.split("%nr%").join(v.nr || ""), body: t, htmlBody: h }); return true;
  } catch (x) { console.error(x); return false }
}
function svar(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON) }
function text(x, n) { return typeof x === "string" || typeof x === "number" ? String(x).replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, " ").trim().slice(0, n) : "" }
/* Det kunden skriver kommer med i mejlet. Vem som helst kan skicka hit, så en länk får aldrig följa med */
function ren(x, n) { return text(text(x, 2000).replace(/(https?:\/\/|www\.)\S*/gi, ""), n).replace(/([a-zåäö0-9])\.(?=[a-zåäö]{2,})/gi, "$1. ") }
function adress(x) { var t = text(x, 254).toLowerCase(); return /^[^@\s,;<>"'()]+@[^@\s,;<>"'()]+\.[^@\s,;<>"'()]+$/.test(t) ? t : "" }
/* En text som börjar med = + - eller @ får aldrig bli en formel i kalkylarket */
function cell(x) { return /^[=+\-@]/.test(String(x)) ? "'" + x : x }
function html(x) { return String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;") }
function nu(d) { return Utilities.formatDate(d || new Date(), ZON, "yyyy-MM-dd HH:mm:ss") }
/* "2027-01-03 14:20:00" i svensk tid till en tidpunkt, med rätt vinter- eller sommartid */
function iso(s) { var z = String(s).replace(" ", "T"), u = new Date(z + "Z"), l = new Date(nu(u).replace(" ", "T") + "Z"); return new Date(u.getTime() - (l - u)).toISOString() }
