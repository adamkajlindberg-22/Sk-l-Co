// Läser och skriver Excelfiler (.xlsx) utan något extra paket. En .xlsx är en zip med XML-filer.
// Används av scripts/glas.mjs, så att leverantörens fil kan läsas som den är.
import { deflateRawSync, inflateRawSync } from "node:zlib";

/* ---------- Zip ---------- */
const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc32 = b => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function unzip(b) {
  let e = b.length - 22; while (e >= 0 && b.readUInt32LE(e) !== 0x06054b50) e--;
  if (e < 0) throw new Error("filen är ingen Excelfil (.xlsx)");
  const F = {}; let p = b.readUInt32LE(e + 16);
  for (let i = b.readUInt16LE(e + 10); i > 0; i--) {
    if (b.readUInt32LE(p) !== 0x02014b50) throw new Error("filen är skadad");
    const satt = b.readUInt16LE(p + 10), stor = b.readUInt32LE(p + 20), n = b.readUInt16LE(p + 28), x = b.readUInt16LE(p + 30), k = b.readUInt16LE(p + 32), lokal = b.readUInt32LE(p + 42);
    const namn = b.toString("utf8", p + 46, p + 46 + n), start = lokal + 30 + b.readUInt16LE(lokal + 26) + b.readUInt16LE(lokal + 28), d = b.subarray(start, start + stor);
    F[namn.replace(/^\//, "")] = () => (satt ? inflateRawSync(d, { maxOutputLength: 200e6 }) : d).toString("utf8"); p += 46 + n + x + k;
  }
  return F;
}
function zip(filer) {
  const L = [], C = []; let pos = 0;
  for (const [namn, text] of Object.entries(filer)) {
    const n = Buffer.from(namn), t = Buffer.from(text), z = deflateRawSync(t), h = Buffer.alloc(30), c = Buffer.alloc(46);
    h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x0800, 6); h.writeUInt16LE(8, 8); h.writeUInt16LE(0x21, 12);
    h.writeUInt32LE(crc32(t), 14); h.writeUInt32LE(z.length, 18); h.writeUInt32LE(t.length, 22); h.writeUInt16LE(n.length, 26);
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); h.copy(c, 6, 4, 30); c.writeUInt32LE(pos, 42);
    L.push(h, n, z); C.push(c, n); pos += 30 + n.length + z.length;
  }
  const cd = Buffer.concat(C), e = Buffer.alloc(22), N = Object.keys(filer).length;
  e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(N, 8); e.writeUInt16LE(N, 10); e.writeUInt32LE(cd.length, 12); e.writeUInt32LE(pos, 16);
  return Buffer.concat([...L, cd, e]);
}

/* ---------- Läsa ---------- */
const avkoda = s => s.replace(/&(?:#(\d+)|#x([0-9a-f]+)|(\w+));/gi, (m, d, h, n) => d ? String.fromCodePoint(+d) : h ? String.fromCodePoint(parseInt(h, 16)) : { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" }[n] ?? m)
  .replace(/_x([0-9A-F]{4})_/g, (m, h) => String.fromCharCode(parseInt(h, 16)));
// Text kan ligga i flera delar (rich text). Uttalshjälp (rPh) är inte text
const text = x => [...x.replace(/<(?:\w+:)?rPh\b[\s\S]*?<\/(?:\w+:)?rPh>/g, "").matchAll(/<(?:\w+:)?t(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?t>/g)].map(m => avkoda(m[1])).join("");
const kolnr = r => [...r.match(/^[A-Z]+/)[0]].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;
// Excel sparar 10,8 som 10.800000000000001. Långa nummer (EAN) behåller alla siffror
const tal = v => { const n = Number(v); return !Number.isFinite(n) ? v : Number.isInteger(n) ? n.toFixed(0) : String(Number(n.toPrecision(12))); };

/* Alla blad i ordning: [{ namn, rader: [[text, ...], ...] }]. Tal kommer som text med punkt, ja och nej från kryssrutor som "ja" och "nej" */
export function lasExcel(buf) {
  if (buf.length > 8 && buf.readUInt32BE(0) === 0xd0cf11e0) throw new Error("filen är i det gamla formatet .xls eller har lösenord. Öppna den i Excel och spara som Excel-arbetsbok (.xlsx)");
  const F = unzip(buf), bok = F["xl/workbook.xml"]?.(); if (!bok) throw new Error("filen är ingen Excelfil (.xlsx)");
  const S = F["xl/sharedStrings.xml"] ? [...F["xl/sharedStrings.xml"]().matchAll(/<(?:\w+:)?si>([\s\S]*?)<\/(?:\w+:)?si>|<(?:\w+:)?si\/>/g)].map(m => text(m[1] || "")) : [];
  const rel = Object.fromEntries([...(F["xl/_rels/workbook.xml.rels"]?.() || "").matchAll(/<Relationship\b[^>]*>/g)].map(([r]) => [(r.match(/\bId="([^"]+)"/) || [])[1], (r.match(/\bTarget="([^"]+)"/) || [])[1]]));
  return [...bok.matchAll(/<(?:\w+:)?sheet\b[^>]*>/g)].map(([s]) => {
    const mal = rel[(s.match(/\br:id="([^"]+)"|\b\w+:id="([^"]+)"/) || []).slice(1).find(Boolean)] || "", x = F[mal.startsWith("/") ? mal.slice(1) : "xl/" + mal]?.() || "", rader = [];
    for (const [, a, inre] of x.matchAll(/<(?:\w+:)?row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:\w+:)?row>)/g)) {
      const nr = +((a.match(/\br="(\d+)"/) || [])[1] || rader.length + 1), R = []; while (rader.length < nr - 1 && nr < 1e5) rader.push([]);
      for (const [, c, v = ""] of (inre || "").matchAll(/<(?:\w+:)?c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:\w+:)?c>)/g)) {
        const ref = (c.match(/\br="([A-Z]+\d+)"/) || [])[1], t = (c.match(/\bt="(\w+)"/) || [])[1], w = avkoda((v.match(/<(?:\w+:)?v(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?v>/) || [])[1] || ""), k = ref ? kolnr(ref) : R.length;
        while (R.length < k) R.push("");
        R[k] = t === "s" ? S[+w] ?? "" : t === "inlineStr" ? text(v) : t === "b" ? (w === "1" ? "ja" : "nej") : t === "str" ? w : t === "e" ? w : w === "" ? "" : tal(w);
      }
      rader[nr - 1] = R;
    }
    return { namn: avkoda((s.match(/\bname="([^"]*)"/) || [])[1] || ""), rader };
  });
}

/* ---------- Skriva ---------- */
const x = s => String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const bokstav = n => (n >= 26 ? bokstav(Math.floor(n / 26) - 1) : "") + String.fromCharCode(65 + n % 26);
/* blad: [{ namn, rader, bredd: [tecken], hjalp: hur många rader under rubriken som är förklaringar, krav: [kolumner], listor: { kolumn: [val] } }] */
export function gorExcel(blad) {
  const ark = blad.map(b => {
    const n = b.rader[0].length, rad = (r, i) => `<row r="${i + 1}"${i && i <= (b.hjalp || 0) ? ' ht="76" customHeight="1"' : ""}>` + r.map((v, k) => v === "" || v == null ? "" : `<c r="${bokstav(k)}${i + 1}" t="inlineStr" s="${!i ? ((b.krav || []).includes(k) ? 2 : 1) : i <= (b.hjalp || 0) ? 3 : 0}"><is><t xml:space="preserve">${x(v)}</t></is></c>`).join("") + "</row>";
    const val = Object.entries(b.listor || {}).map(([k, L]) => { const c = bokstav(+k); return `<dataValidation type="list" allowBlank="1" showErrorMessage="1" errorTitle="Välj i listan" error="${x("Välj ett av: " + L.join(", ")).slice(0, 220)}" sqref="${c}${2 + (b.hjalp || 0)}:${c}2000"><formula1>"${x(L.join(","))}"</formula1></dataValidation>`; });
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane xSplit="1" ySplit="${1 + (b.hjalp || 0)}" topLeftCell="B${2 + (b.hjalp || 0)}" activePane="bottomRight" state="frozen"/></sheetView></sheetViews><cols>${Array.from({ length: n }, (_, k) => `<col min="${k + 1}" max="${k + 1}" width="${(b.bredd || [])[k] || 18}" customWidth="1" style="4"/>`).join("")}</cols><sheetData>${b.rader.map(rad).join("")}</sheetData>${val.length ? `<dataValidations count="${val.length}">${val.join("")}</dataValidations>` : ""}</worksheet>`;
  });
  const ns = "http://schemas.openxmlformats.org/", typ = "application/vnd.openxmlformats-officedocument.spreadsheetml.", hd = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  // Format 4 är text (@), så att Excel inte gör om artikelnummer och EAN
  const stil = `${hd}<styleSheet xmlns="${ns}spreadsheetml/2006/main"><fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><i/><sz val="9"/><color rgb="FF6B6259"/><name val="Calibri"/></font></fonts><fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF765C2F"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FF7C1E2C"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF3EEE6"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="5"><xf numFmtId="49" applyNumberFormat="1" applyAlignment="1"><alignment vertical="top"/></xf><xf fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf fontId="1" fillId="3" applyFont="1" applyFill="1"/><xf fontId="2" fillId="4" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf numFmtId="49" applyNumberFormat="1"/></cellXfs></styleSheet>`;
  return zip({
    "[Content_Types].xml": `${hd}<Types xmlns="${ns}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${typ}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${typ}styles+xml"/>${ark.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${typ}worksheet+xml"/>`).join("")}</Types>`,
    "_rels/.rels": `${hd}<Relationships xmlns="${ns}package/2006/relationships"><Relationship Id="rId1" Type="${ns}officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    "xl/workbook.xml": `${hd}<workbook xmlns="${ns}spreadsheetml/2006/main" xmlns:r="${ns}officeDocument/2006/relationships"><sheets>${blad.map((b, i) => `<sheet name="${x(b.namn)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets></workbook>`,
    "xl/_rels/workbook.xml.rels": `${hd}<Relationships xmlns="${ns}package/2006/relationships">${ark.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${ns}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId${ark.length + 1}" Type="${ns}officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    "xl/styles.xml": stil,
    ...Object.fromEntries(ark.map((a, i) => [`xl/worksheets/sheet${i + 1}.xml`, a])),
  });
}
