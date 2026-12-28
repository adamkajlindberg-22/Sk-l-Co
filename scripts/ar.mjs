// Se glaset hemma: en 3D-fil per glas i verklig storlek, som mobilen ställer på bordet genom kameran.
// docs/assets/ar/{id}.usdz öppnas av iPhone och iPad (AR Quick Look), docs/assets/ar/{id}.glb av Android (Scene Viewer).
// Formen kommer ur PROF, höjden och diametern i P, precis som 3D-bordet. Inga paket behövs, så bygget klarar sig utan npm install.
// Körs av build.mjs. Samma glas ger alltid exakt samma fil. Inga bilder i filerna: glaset är ritat, och sajten säger det.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, existsSync } from "node:fs";

const src = f => readFileSync(new URL(`../src/js/${f}`, import.meta.url), "utf8");
const between = (s, a, b) => { const i = s.indexOf(a); if (i < 0) throw new Error("ar.mjs hittar inte " + a); const j = s.indexOf(b, i); return s.slice(i, j < 0 ? undefined : j) };
const line = (s, a) => { const i = s.indexOf(a); if (i < 0) throw new Error("ar.mjs hittar inte " + a); return s.slice(i, s.indexOf("\n", i)) };
const core = src("01-core.js"), prod = src("03-product.js"), tre = src("042-3d.js");
const { P, PROF, spec3, ROLEOF } = new Function(
  between(core, "const SH={", "\n};") + "\n};\n" + line(core, "const BOX={}") + "\n" + between(core, "const P=[", "\n];") + "\n];\n" + line(core, "P.forEach(p=>{if(!SH") + "\n" +
  between(prod, "const PROF={", "function liquid(") + "\n" + line(tre, "const KIND3=") + "\n" + line(tre, "const CL3=") + "\n" + between(tre, "function spec3(", "\n}") + "\n}\n" +
  line(prod, "const ROLEOF=") + "\nreturn {P,PROF,spec3,ROLEOF}")();

/* ---------- Formen ---------- */
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/* Mjuk kurva genom profilens punkter (centripetal Catmull-Rom, samma som i bord.js) */
function curve(pts, n) {
  const out = [], L = pts.length - 1, d = (a, b) => Math.max(1e-4, Math.sqrt(Math.hypot(a[0] - b[0], a[1] - b[1]))), ext = (a, b) => [2 * a[0] - b[0], 2 * a[1] - b[1]];
  for (let s = 0; s <= n; s++) {
    const t = Math.min(s / n * L, L - 1e-9), i = Math.floor(t), u = t - i, p1 = pts[i], p2 = pts[i + 1], p0 = pts[i - 1] || ext(p1, p2), p3 = pts[i + 2] || ext(p2, p1), a = d(p0, p1), b = d(p1, p2), c = d(p2, p3);
    out.push([0, 1].map(k => {
      const m1 = ((p1[k] - p0[k]) / a - (p2[k] - p0[k]) / (a + b) + (p2[k] - p1[k]) / b) * b, m2 = ((p2[k] - p1[k]) / b - (p3[k] - p1[k]) / (b + c) + (p3[k] - p2[k]) / c) * b;
      return p1[k] + m1 * u + (-3 * p1[k] + 3 * p2[k] - 2 * m1 - m2) * u * u + (2 * p1[k] - 2 * p2[k] + m1 + m2) * u * u * u;
    }));
  }
  return out;
}
/* Tar bort punkter som inte syns, så att filen blir liten (Douglas och Peucker) */
function slim(p, e) {
  if (p.length < 3) return p; const [a, b] = [p[0], p[p.length - 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9; let m = 0, k = 0;
  for (let i = 1; i < p.length - 1; i++) { const q = Math.abs((b[0] - a[0]) * (a[1] - p[i][1]) - (a[0] - p[i][0]) * (b[1] - a[1])) / l; if (q > m) { m = q; k = i } }
  return m > e ? [...slim(p.slice(0, k + 1), e).slice(0, -1), ...slim(p.slice(k), e)] : [a, b];
}
/* Svarvar en profil till ett nät. Hörn skarpare än 40 grader får en egen kant. wob: ändrar radien runt om (räfflor) */
function lathe(prof, N, wob) {
  prof = prof.filter((p, i, L) => !i || Math.hypot(p[0] - L[i - 1][0], p[1] - L[i - 1][1]) > 2e-3); /* Två punkter på samma ställe ger ingen yta */
  const V = [], F = [], rows = []; let ps = [prof[0]]; const parts = [];
  for (let i = 1; i < prof.length; i++) {
    ps.push(prof[i]); const a = prof[i - 1], b = prof[i], c = prof[i + 1]; if (!c) break;
    const x = Math.atan2(b[1] - a[1], b[0] - a[0]), y = Math.atan2(c[1] - b[1], c[0] - b[0]); let q = Math.abs(x - y); if (q > Math.PI) q = 2 * Math.PI - q;
    if (q > .7) { parts.push(ps); ps = [b] }
  }
  parts.push(ps);
  for (const part of parts) {
    rows.length = 0;
    for (const [r, y] of part) { const row = []; if (r < .02) { V.push([0, y, 0]); row.push(V.length - 1) } else for (let j = 0; j < N; j++) { const t = j / N * 2 * Math.PI, f = wob ? r * wob(t, y) : r; V.push([Math.cos(t) * f, y, Math.sin(t) * f]); row.push(V.length - 1) } rows.push(row) }
    for (let i = 1; i < rows.length; i++) { const A = rows[i - 1], B = rows[i]; if (A.length === 1 && B.length === 1) continue; for (let j = 0; j < N; j++) { const k = (j + 1) % N; F.push(A.length === 1 ? [A[0], B[j], B[k]] : B.length === 1 ? [A[j], B[0], A[k]] : [A[j], B[j], B[k], A[k]]) } }
  }
  return { V, F };
}
/* Ett böjt rör: handtaget på en kopp */
function tube(at, n, r, N = 14) {
  const V = [], F = [];
  for (let i = 0; i <= n; i++) { const [c, nx, ny] = at(i / n); for (let j = 0; j < N; j++) { const t = j / N * 2 * Math.PI, a = Math.cos(t) * r; V.push([c[0] + nx * a, c[1] + ny * a, Math.sin(t) * r]) } }
  for (let i = 0; i < n; i++) for (let j = 0; j < N; j++) { const k = (j + 1) % N; F.push([i * N + j, (i + 1) * N + j, (i + 1) * N + k, i * N + k]) }
  return { V, F };
}
const flip = m => ({ V: m.V, F: m.F.map(f => f.slice().reverse()) });
const move = (m, y) => ({ V: m.V.map(v => [v[0], v[1] + y, v[2]]), F: m.F });
function join(L) { const V = [], F = []; for (const m of L) { const o = V.length; for (const v of m.V) V.push(v); for (const f of m.F) F.push(f.map(i => i + o)) } return { V, F } }
/* Normaler ur ytorna, viktade efter storlek */
function normals({ V, F }) {
  const N = V.map(() => [0, 0, 0]);
  for (const f of F) { const [a, b, c] = [V[f[0]], V[f[1]], V[f[2]]], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; if (Math.hypot(...n) < 1e-12 && f[3] !== undefined) { const d = V[f[3]], e = [d[0] - a[0], d[1] - a[1], d[2] - a[2]]; n = [w[1] * e[2] - w[2] * e[1], w[2] * e[0] - w[0] * e[2], w[0] * e[1] - w[1] * e[0]] } for (const i of f) for (let k = 0; k < 3; k++) N[i][k] += n[k] }
  return N.map(n => { const l = Math.hypot(...n) || 1; return n.map(x => x / l) });
}

/* Samma färger som drycken på 3D-bordet. Bara vatten är genomskinligt: två genomskinliga lager i varandra sorteras fel av mobilen */
const LIQ = { rott: ["#5a0511", 1], vitt: ["#dcc06a", 1], bubbel: ["#e0b65e", 1], vatten: ["#c4d2d2", .34], drink: ["#d98a3c", 1], whisky: ["#a9560f", 1], ol: ["#cf7d14", 1], kaffe: ["#1d0f08", 1], te: ["#9a4710", 1], dessert: ["#ecd9b8", 1] };

/* Delarna i ett glas, i centimeter: [namn, nät, material] */
export function build(g, prof) {
  const max = Math.max(...prof.pts.map(p => p[0])), R = g.d / 2 / max, stem = prof.b >= 3, H = g.h, parts = [], cup = g.shape === "kaffe" || g.shape === "te", karaff = g.shape === "karaff", dw = g.shape === "dubbel";
  /* Foten på ett glas med hög stjälk är tunn i kanten */
  const raw = prof.pts.map(([r, y], i) => [Math.max(r * R, stem ? .34 : 0), i === 1 && prof.b >= 4 ? Math.min(y * H, .16) : y * H]);
  const sm = slim(curve(raw, 240).map(([x, y]) => [Math.max(stem ? .32 : .03, x), clamp(y, 0, H)]).filter((p, i, L) => !i || p[1] >= L[i - 1][1] - 1e-6), g.d > 14 ? .022 : .013);
  const rAt = y => { for (let i = 1; i < sm.length; i++) { const a = sm[i - 1], b = sm[i]; if (y >= a[1] && y <= b[1]) return b[1] === a[1] ? b[0] : a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) } return sm[sm.length - 1][0] };
  const N = 64, wall = g.ceramic ? .45 : .13, top = sm[sm.length - 1][0], cut = stem ? prof.pts[prof.b][1] * H : 0, base = stem ? cut + .3 : karaff ? .5 : g.ceramic ? .6 : dw ? H * .17 : Math.min(1, H * .09);
  const wob = g.ribs ? (t, y) => 1 + .022 * Math.cos(t * 24) * clamp(y / H * 8, 0, 1) * clamp((1 - y / H) * 9, 0, 1) : null, NR = g.ribs ? 144 : N;
  /* Insidan ligger en glastjocklek innanför utsidan */
  const inre = off => { const ys = sm.filter(p => p[1] > base + .05).map(p => p[1]); const L = [[0, base], [Math.max(.03, (rAt(base + .05) - off) * .82), base + .02], ...ys.map(y => [Math.max(.03, rAt(y) - off), Math.max(y, base + .06)])]; return slim(L, .013) };
  const ut = stem ? sm.filter(p => p[1] >= cut - 1e-6) : [[0, 0], ...sm];
  const inner = dw ? inre(.72) : inre(wall), tunn = [], tjock = [];
  if (stem) { ut.unshift([rAt(cut), cut]); tjock.push(flip(lathe([[0, 0], ...sm.filter(p => p[1] <= cut), [rAt(cut), cut]], N))) }
  tunn.push(flip(lathe(ut, NR, wob)), lathe(inner, NR));
  /* Kanten: en rundad ring som binder ihop utsidan och insidan. Den syns mest, som i verkligheten */
  { const inR = inner[inner.length - 1][0], c = (top + inR) / 2, w = Math.max(.055, Math.min(.3, (top - inR) / 2)), L = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * 2 * Math.PI; L.push([c + Math.cos(a) * w, H - w * .8 + Math.sin(a) * w * .8]) } (g.ceramic ? tunn : tjock).push(flip(lathe(L, N))) }
  /* Botten i ett glas utan fot är tjockt glas */
  if (!stem && !g.ceramic) { const r = rAt(.05) - .04; tjock.push(flip(lathe([[0, .02], [r, .02], [Math.max(.1, rAt(base) - .2), base - .03], [0, base - .03]], N))) }
  if (cup) {
    const a0 = -Math.PI / 2 - .25, q = H * .27, cx = rAt(H * .55) + .05, cy = H * .52;
    (g.ceramic ? tunn : tjock).push(flip(tube(t => { const a = a0 + t * Math.PI * 1.15; return [[cx + Math.cos(a) * q, cy + Math.sin(a) * q], Math.cos(a), Math.sin(a)] }, 26, .4)));
  }
  const up = cup ? .35 : 0, fatet = cup ? lathe([[0, 0], [g.d * .45, 0], [g.d * .62, .3], [g.d * .78, .95], [g.d * .78, 1.06], [g.d * .75, 1.03], [g.d * .6, .5], [g.d * .46, .34], [0, .34]], N) : null;
  const G = g.tint ? { c: g.tint, a: .5, r: .04 } : { c: "#eef3f2", a: .12, r: .02 }, T = g.tint ? { c: g.tint, a: .78, r: .04 } : { c: "#f4f7f6", a: .34, r: .02 };
  const lift = L => join(L.map(m => up ? move(m, up) : m));
  if (g.ceramic) parts.push(["Kopp", join([lift(tunn), ...(fatet ? [flip(fatet)] : [])]), { c: "#40342b", a: 1, r: .5 }]);
  if (g.kind && g.fill) {
    const y1 = clamp(g.fill * H, base + .4, H * .96), [c, a] = LIQ[g.kind] || LIQ.vatten, off = (dw ? .72 : wall) + .03, L = [[0, base + .05]];
    const ys = [base + .08, ...sm.map(p => p[1]).filter(y => y > base + .1 && y < y1 - .05), y1]; for (const y of ys) L.push([Math.max(.03, rAt(y) - off), y]); if (!stem) L[1][0] *= .8;
    if (g.kind === "dessert") { const r = L[L.length - 1][0]; for (let i = 1; i <= 8; i++) { const q = i / 8 * Math.PI / 2; L.push([i === 8 ? 0 : r * Math.cos(q), y1 + r * .42 * Math.sin(q)]) } } else L.push([0, y1]);
    parts.push(["Dryck", lift([flip(lathe(L, N))]), { c, a, r: g.kind === "dessert" ? .7 : .06 }]);
    if (g.kind === "ol") { const f = [[0, y1 + .01]]; for (let i = 0; i <= 6; i++) { const y = y1 + .01 + H * .07 * i / 6; f.push([rAt(y) - off - (i === 6 ? .25 : 0), y]) } f.push([0, y1 + H * .078]); parts.push(["Skum", lift([flip(lathe(f, N))]), { c: "#f0e2c6", a: 1, r: .9 }]) }
  }
  if (!g.ceramic) { parts.push(["Glas", lift(tunn), G]); parts.push(["Fot", join([lift(tjock), ...(fatet ? [flip(fatet)] : [])]), T]) }
  return parts.map(([n, m, mat]) => ({ n, m, mat, nor: normals(m) }));
}

/* ---------- Filerna ---------- */
const lin = h => [1, 3, 5].map(i => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return +(c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4).toFixed(4) });
const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0 });
const crc = b => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 };

/* glTF 2.0 i en fil. Meter, Y uppåt */
export function glb(parts, name) {
  const bin = [], views = [], acc = [], meshes = [], nodes = [], materials = []; let off = 0;
  const add = (buf, target) => { views.push({ buffer: 0, byteOffset: off, byteLength: buf.length, target }); const pad = (4 - buf.length % 4) % 4; bin.push(buf, Buffer.alloc(pad)); off += buf.length + pad; return views.length - 1 };
  const f32 = L => { const b = Buffer.alloc(L.length * 12); L.forEach((v, i) => v.forEach((x, k) => b.writeFloatLE(x, i * 12 + k * 4))); return b };
  parts.forEach(({ n, m, mat, nor }, i) => {
    const V = m.V.map(v => v.map(x => Math.fround(x / 100))), idx = []; for (const f of m.F) { idx.push(f[0], f[1], f[2]); if (f.length === 4) idx.push(f[0], f[2], f[3]) }
    const big = V.length > 65535, ib = Buffer.alloc(idx.length * (big ? 4 : 2)); idx.forEach((x, k) => big ? ib.writeUInt32LE(x, k * 4) : ib.writeUInt16LE(x, k * 2));
    const lo = [0, 1, 2].map(k => V.reduce((a, v) => Math.min(a, v[k]), 1e9)), hi = [0, 1, 2].map(k => V.reduce((a, v) => Math.max(a, v[k]), -1e9));
    acc.push({ bufferView: add(f32(V), 34962), componentType: 5126, count: V.length, type: "VEC3", min: lo, max: hi }, { bufferView: add(f32(nor), 34962), componentType: 5126, count: V.length, type: "VEC3" }, { bufferView: add(ib, 34963), componentType: big ? 5125 : 5123, count: idx.length, type: "SCALAR" });
    materials.push({ name: n, pbrMetallicRoughness: { baseColorFactor: [...lin(mat.c), mat.a], metallicFactor: 0, roughnessFactor: mat.r }, ...(mat.a < 1 ? { alphaMode: "BLEND" } : {}) });
    meshes.push({ name: n, primitives: [{ attributes: { POSITION: i * 3, NORMAL: i * 3 + 1 }, indices: i * 3 + 2, material: i }] }); nodes.push({ name: n, mesh: i });
  });
  const json = { asset: { version: "2.0", generator: "SKÅL & CO, scripts/ar.mjs" }, scene: 0, scenes: [{ name, nodes: nodes.map((_, i) => i) }], nodes, meshes, materials, accessors: acc, bufferViews: views, buffers: [{ byteLength: off }] };
  let j = Buffer.from(JSON.stringify(json)); j = Buffer.concat([j, Buffer.alloc((4 - j.length % 4) % 4, 32)]); const b = Buffer.concat(bin), h = Buffer.alloc(20), k = Buffer.alloc(8);
  h.writeUInt32LE(0x46546c67, 0); h.writeUInt32LE(2, 4); h.writeUInt32LE(28 + j.length + b.length, 8); h.writeUInt32LE(j.length, 12); h.writeUInt32LE(0x4e4f534a, 16); k.writeUInt32LE(b.length, 0); k.writeUInt32LE(0x004e4942, 4);
  return Buffer.concat([h, j, k, b]);
}

/* USD i textform. Meter, Y uppåt */
function usda(parts, name) {
  const n5 = x => { const s = (+x).toFixed(5).replace(/\.?0+$/, ""); return s === "-0" ? "0" : s }, n3 = x => { const s = (+x).toFixed(3).replace(/\.?0+$/, ""); return s === "-0" ? "0" : s }, tup = (L, f, k = 1) => L.map(v => `(${v.map(x => f(x * k)).join(", ")})`).join(", ");
  const mesh = ({ n, m, nor }) => { const V = m.V, lo = [0, 1, 2].map(k => V.reduce((a, v) => Math.min(a, v[k]), 1e9)), hi = [0, 1, 2].map(k => V.reduce((a, v) => Math.max(a, v[k]), -1e9));
    return `    def Mesh "${n}" (\n        prepend apiSchemas = ["MaterialBindingAPI"]\n    )\n    {\n        uniform bool doubleSided = 0\n        float3[] extent = [${tup([lo, hi], n5, .01)}]\n        int[] faceVertexCounts = [${m.F.map(f => f.length).join(", ")}]\n        int[] faceVertexIndices = [${m.F.map(f => f.join(", ")).join(", ")}]\n        rel material:binding = </Glas/Material/${n}>\n        normal3f[] normals = [${tup(nor, n3)}] (\n            interpolation = "vertex"\n        )\n        point3f[] points = [${tup(V, n5, .01)}]\n        uniform token subdivisionScheme = "none"\n    }\n` };
  const mat = ({ n, mat: q }) => `        def Material "${n}"\n        {\n            token outputs:surface.connect = </Glas/Material/${n}/Yta.outputs:surface>\n\n            def Shader "Yta"\n            {\n                uniform token info:id = "UsdPreviewSurface"\n                color3f inputs:diffuseColor = (${lin(q.c).join(", ")})\n                float inputs:metallic = 0\n                float inputs:roughness = ${q.r}\n                float inputs:opacity = ${q.a}\n                float inputs:ior = 1.5\n                float inputs:clearcoat = ${q.r < .1 ? 1 : 0}\n                float inputs:clearcoatRoughness = 0.02\n                token outputs:surface\n            }\n        }\n`;
  return `#usda 1.0\n(\n    defaultPrim = "Glas"\n    doc = "${name.replace(/["\\\n]/g, "")}"\n    metersPerUnit = 1\n    upAxis = "Y"\n)\n\ndef Xform "Glas" (\n    assetInfo = {\n        string name = "${name.replace(/["\\\n]/g, "")}"\n    }\n    kind = "component"\n)\n{\n${parts.map(mesh).join("\n")}\n    def Scope "Material"\n    {\n${parts.map(mat).join("\n")}    }\n}\n`;
}
/* USDZ är en zip utan komprimering, där filens innehåll börjar på en jämn 64-bytes gräns */
export function usdz(parts, name) {
  const data = Buffer.from(usda(parts, name)), fn = Buffer.from("glas.usda"), pad = (64 - (30 + fn.length + 4) % 64) % 64, ex = Buffer.alloc(4 + pad); ex.writeUInt16LE(0x1986, 0); ex.writeUInt16LE(pad, 2);
  const c = crc(data), date = 0x21, h = Buffer.alloc(30), d = Buffer.alloc(46), e = Buffer.alloc(22);
  h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(10, 4); h.writeUInt16LE(date, 12); h.writeUInt32LE(c, 14); h.writeUInt32LE(data.length, 18); h.writeUInt32LE(data.length, 22); h.writeUInt16LE(fn.length, 26); h.writeUInt16LE(ex.length, 28);
  d.writeUInt32LE(0x02014b50, 0); d.writeUInt16LE(10, 4); d.writeUInt16LE(10, 6); d.writeUInt16LE(date, 14); d.writeUInt32LE(c, 16); d.writeUInt32LE(data.length, 20); d.writeUInt32LE(data.length, 24); d.writeUInt16LE(fn.length, 28);
  const at = 30 + fn.length + ex.length + data.length; e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(1, 8); e.writeUInt16LE(1, 10); e.writeUInt32LE(46 + fn.length, 12); e.writeUInt32LE(at, 16);
  return Buffer.concat([h, fn, ex, data, d, fn, e]);
}

const dir = new URL("../docs/assets/ar/", import.meta.url); mkdirSync(dir, { recursive: true });
let kb = 0, nya = 0; const keep = new Set();
for (const p of P) {
  if (!(p.h > 0 && p.d > 0)) continue; /* Utan mått kan glaset inte visas i rätt storlek */
  const parts = build(spec3(p, ROLEOF[p.cat] || "vatten", 1), PROF[p.shape] || PROF.tumbler);
  for (const [ext, buf] of [["glb", glb(parts, p.name)], ["usdz", usdz(parts, p.name)]]) {
    const f = `${p.id}.${ext}`, u = new URL(f, dir); keep.add(f); kb += buf.length / 1024;
    if (!existsSync(u) || !readFileSync(u).equals(buf)) { writeFileSync(u, buf); nya++ }
  }
}
for (const f of readdirSync(dir)) if (/\.(glb|usdz)$/.test(f) && !keep.has(f)) rmSync(new URL(f, dir)); /* Glas som har utgått */
console.log(`docs/assets/ar: ${keep.size / 2} glas i verklig storlek (${kb.toFixed(0)} kB${nya ? `, ${nya} nya filer` : ""})`);
