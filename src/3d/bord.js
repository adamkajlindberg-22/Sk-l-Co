/* 3D-bordet i Dukningsstudion och 3D-glaset i Glasguiden.
   Byggs med npm run 3d till docs/assets/bord3d.js och hämtas först när vyn öppnas (042-3d.js).
   Glasen ritas ur produktens form (PROF), höjd och diameter. Allt i centimeter.
   Inga bilder hämtas: trä, marmor, linne, ljus och bakgrund ritas här. */
import {
  ACESFilmicToneMapping, AdditiveBlending, BackSide, BoxGeometry, BufferGeometry, CanvasTexture, CapsuleGeometry, CatmullRomCurve3, CircleGeometry,
  Color, ConeGeometry, CustomBlending, CylinderGeometry, DoubleSide, DynamicDrawUsage, EquirectangularReflectionMapping, Float32BufferAttribute, Group,
  InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, OneFactor, OneMinusSrcAlphaFactor,
  PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, PointLight, Points, PointsMaterial, Quaternion, Raycaster, RepeatWrapping, RingGeometry,
  Scene, SphereGeometry, SpotLight, Sprite, SpriteMaterial, SRGBColorSpace, TorusGeometry, Vector2, Vector3, WebGLRenderer
} from "three";

const V2 = (x, y) => new Vector2(x, y), ease = t => 1 - Math.pow(1 - t, 3), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/* Samma slump varje gång, så att bordet inte ändras mellan två besök */
function rng(seed) { let s = seed; return () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x6d2b79f5 | 0) >>> 0) / 4294967296 }

/* ---------- Texturer ---------- */
function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}
const mix = (a, b, t) => "#" + new Color(a).lerp(new Color(b), t).getHexString();
function woodTex(col) {
  const r = rng(7);
  return canvasTex(1024, 1024, (g, w, h) => {
    const dark = mix(col, "#000", .55), light = mix(col, "#ffd9a8", .28);
    for (let p = 0; p < 6; p++) {
      const y = p * h / 6; g.fillStyle = mix(col, p % 2 ? "#000" : "#ffd9a8", .03 + r() * .05); g.fillRect(0, y, w, h / 6);
      g.save(); g.beginPath(); g.rect(0, y, w, h / 6); g.clip();
      for (let i = 0; i < 240; i++) {
        g.strokeStyle = r() < .6 ? dark : light; g.globalAlpha = .04 + r() * .13; g.lineWidth = .5 + r() * 2;
        const yy = y + r() * h / 6, b = r() * 12 - 6; g.beginPath(); g.moveTo(0, yy); g.bezierCurveTo(w * .33, yy + b, w * .66, yy - b, w, yy); g.stroke();
      }
      g.restore(); g.globalAlpha = .7; g.fillStyle = mix(col, "#000", .8); g.fillRect(0, y, w, 2.5); g.globalAlpha = 1;
    }
  });
}
function marbleTex(col) {
  const r = rng(11);
  return canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = col; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) {
      let x = r() * w, y = r() * h, a = .6 + r() * .5; g.strokeStyle = mix(col, "#2a2622", .55); g.globalAlpha = .06 + r() * .2; g.lineWidth = .6 + r() * 3.4; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 40; k++) { a += (r() - .5) * .7; x += Math.cos(a) * 30; y += Math.sin(a) * 30; g.lineTo(x, y) } g.stroke();
    }
    g.globalAlpha = 1;
  });
}
function clothTex(col) {
  const r = rng(3);
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = col; g.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 2) { g.globalAlpha = .03 + r() * .06; g.fillStyle = r() < .5 ? "#000" : "#fff"; g.fillRect(i, 0, 1, h); g.fillRect(0, i, w, 1) } g.globalAlpha = 1;
  });
}
function roomTex(night) {
  const r = rng(21);
  return canvasTex(1536, 768, (g, w, h) => {
    const blob = (x, y, q, c) => { for (const dx of [-w, 0, w]) { const d = g.createRadialGradient(x + dx, y, 0, x + dx, y, q); d.addColorStop(0, c); d.addColorStop(1, c.replace(/[\d.]+\)$/, "0)")); g.fillStyle = d; g.fillRect(0, 0, w, h) } };
    if (night) {
      g.fillStyle = "#0d0907"; g.fillRect(0, 0, w, h);
      [[200, 380, 380, .5], [620, 400, 460, .62], [1010, 370, 360, .46], [1380, 400, 420, .55]].forEach(([x, y, q, a]) => blob(x, y, q, `rgba(132,70,32,${a})`));
      for (let i = 0; i < 70; i++) {
        const x = r() * w, y = 318 + r() * 125, q = 4 + r() * 13, d = g.createRadialGradient(x, y, q * .3, x, y, q), a = .1 + r() * .22;
        d.addColorStop(0, `rgba(255,190,118,${a})`); d.addColorStop(.86, `rgba(255,172,96,${a * .8})`); d.addColorStop(1, "rgba(255,160,80,0)"); g.fillStyle = d; g.fillRect(x - q, y - q, q * 2, q * 2);
      }
      const f = g.createLinearGradient(0, h * .57, 0, h * .7); f.addColorStop(0, "rgba(10,7,5,0)"); f.addColorStop(1, "rgba(10,7,5,1)"); g.fillStyle = f; g.fillRect(0, h * .57, w, h * .43);
    } else {
      const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, "#e9e0d2"); f.addColorStop(.52, "#dccfbc"); f.addColorStop(.56, "#b9a78f"); f.addColorStop(1, "#8f7d67"); g.fillStyle = f; g.fillRect(0, 0, w, h);
      [[330, 260, 260, .85], [1120, 250, 280, .8]].forEach(([x, y, q, a]) => blob(x, y, q, `rgba(255,252,244,${a})`));
      /* Ett ljust rum bakom bordet: höga fönster mot en trädgård, i samma oskärpa som kvällens ljus */
      for (let i = 0; i < 7; i++) {
        const x = i * w / 7 + 24, b = 128, y = 120, q = 330, e = g.createLinearGradient(x - 14, 0, x + b + 14, 0);
        e.addColorStop(0, "rgba(255,252,244,0)"); e.addColorStop(.16, "rgba(252,240,214,.95)"); e.addColorStop(.84, "rgba(252,240,214,.95)"); e.addColorStop(1, "rgba(255,252,244,0)"); g.fillStyle = e; g.fillRect(x - 14, y, b + 28, q);
        for (let k = 0; k < 70; k++) {
          const cx = x + 10 + r() * (b - 20), cy = 330 + r() * 108, c = 7 + r() * 15, a = .14 + r() * .3, t = ["142,156,104", "172,180,132", "112,130,84", "236,200,140"][k % 4], d = g.createRadialGradient(cx, cy, c * .4, cx, cy, c);
          d.addColorStop(0, `rgba(${t},${a})`); d.addColorStop(.8, `rgba(${t},${a * .7})`); d.addColorStop(1, `rgba(${t},0)`); g.fillStyle = d; g.fillRect(cx - c, cy - c, c * 2, c * 2);
        }
      }
      const v = g.createLinearGradient(0, 440, 0, 500); v.addColorStop(0, "rgba(214,199,176,0)"); v.addColorStop(1, "rgba(196,180,156,1)"); g.fillStyle = v; g.fillRect(0, 440, w, 328);
    }
  });
}

/* Dagsljuset faller in genom ett spröjsat fönster. Ritas litet och skalas upp, så att kanterna blir mjuka */
function windowTex() {
  const r = rng(17), s = document.createElement("canvas"); s.width = s.height = 72; const q = s.getContext("2d");
  q.fillStyle = "#4a4238"; q.fillRect(0, 0, 72, 72); q.save(); q.translate(36, 36); q.rotate(-.2); q.fillStyle = "#fff";
  for (let i = -3; i < 3; i++) for (let k = -3; k < 3; k++) q.fillRect(i * 13 + (i % 2 ? 0 : 1.5), k * 15, 11, 13.4);
  q.fillStyle = "#4a4238"; for (let i = 0; i < 46; i++) { q.globalAlpha = .2 + r() * .3; q.beginPath(); q.ellipse(-30 + r() * 26, -32 + r() * 30, 3.4, 1.2, r() * 6, 0, 6.3); q.fill() }
  q.restore();
  return canvasTex(512, 512, (g, w, h) => { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(s, 0, 0, w, h); g.globalAlpha = .5; g.drawImage(s, -5, -5, w + 10, h + 10) });
}

/* ---------- Ljusmiljö att spegla i glaset ---------- */
function envFor(renderer, night) {
  const e = new Scene(), add = (x, y, z, w, h, c, i) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(i), side: DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m) };
  if (night) {
    e.background = new Color(.014, .009, .006);
    add(-9, 4, -3, 1.6, 9, "#ffb066", 9); add(9, 4, -4, 1.2, 9, "#ff9a50", 9); add(0, 9, -7, 12, 1, "#ffc890", 5); add(-6, 3, 8, 1, 6, "#ffe6c8", 3); add(7, 3, 8, .8, 6, "#ffc890", 3.4); add(0, -6, 0, 14, 14, "#3a1d0e", .5);
    for (let i = 0; i < 16; i++) add(Math.sin(i * 2.4) * 10, 1 + (i % 4), Math.cos(i * 1.7) * 10, .35, .35, "#ffc27a", 22);
  } else {
    e.background = new Color(.62, .57, .5);
    add(-9, 4, 1, 5, 9, "#fffaf0", 5); add(8, 5, -6, 4, 8, "#fff6e8", 3.4); add(0, 10, 0, 9, 9, "#fffaf2", 1.6); add(0, -6, 0, 18, 18, "#8c7458", .7); add(9, 2, 7, .8, 8, "#3a3028", 1);
  }
  const g = new PMREMGenerator(renderer), t = g.fromScene(e, .01).texture; g.dispose(); return t;
}

/* ---------- Glasen ---------- */
/* Glaset blandas så att speglingarna läggs ovanpå det som står bakom. Lättare än äkta brytning, och drycken syns alltid */
function glassMat(tint, night, stem) {
  const o = tint ? .46 : stem ? (night ? .13 : .2) : night ? .05 : .025;
  const m = new MeshPhysicalMaterial({ color: tint || (night ? "#1c1712" : "#23211e"), roughness: .03, ior: 1.6, envMapIntensity: night ? (stem ? 3 : 2) : .9, side: DoubleSide, transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor });
  const edge = night ? `vec3(.95,.7,.46)*(k*.2${stem ? "+.075" : ""})` : stem ? "vec3(.78,.75,.7)*(k*.34+.085)" : "vec3(.34,.31,.27)*k*.2";
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", `float k=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.8);outgoingLight=outgoingLight*(${tint ? ".62" : night ? ".55" : ".6"}+k*${night ? "1." : ".6"})${night || tint ? "" : "*smoothstep(.1,.7,dot(outgoingLight,vec3(.34)))"}+${edge};diffuseColor.a=clamp(${o}+k*${night ? ".34" : ".42"},0.,1.);\n#include <opaque_fragment>`) };
  m.customProgramCacheKey = () => "g" + o + night + !!tint; return m;
}
const LIQ = {
  rott: ["#5a0511", 1], vitt: ["#d8b04a", .5], rose: ["#d9756c", .55], bubbel: ["#dca244", .56], vatten: ["#b9c4c2", .2], drink: ["#d98a3c", .7], whisky: ["#a9560f", .8], ol: ["#cf7d14", .84], kaffe: ["#170b05", 1], te: ["#9a4710", .76], dessert: ["#ecd9b8", 1]
};
function liquidMat(kind, night) {
  const [c, o] = LIQ[kind] || LIQ.vatten, solid = kind === "dessert";
  return new MeshPhysicalMaterial({ color: c, roughness: solid ? .7 : .08, clearcoat: solid ? .2 : night || o < 1 ? 1 : .3, clearcoatRoughness: .05, envMapIntensity: solid ? .6 : night ? .9 : o < 1 ? .4 : .22, transparent: o < 1, opacity: o, emissive: c, emissiveIntensity: o < 1 ? (night ? .32 : .1) : night ? .08 : .02, depthWrite: o === 1 });
}
const lathe = (pts, n) => new LatheGeometry(pts, n || 64);
/* Delarna i ett glas: [geometri, material, ritordning]. g = {shape,h,d,ribs,tint,ceramic,kind,fill}, prof ur PROF */
function glassParts(g, prof, night, hi) {
  const N = hi ? 128 : 44, max = Math.max(...prof.pts.map(p => p[0])), R = g.d / 2 / max, stem = prof.b >= 3, H = g.h, parts = [];
  const pts = prof.pts.map(([r, y]) => V2(Math.max(r * R, stem ? .4 : 0), Math.max(.09, y * H)));
  const smooth = new CatmullRomCurve3(pts.map(p => new Vector3(p.x, p.y, 0)), false, "centripetal").getPoints(Math.round((stem ? 84 : g.shape === "karaff" ? 70 : 26) * (hi ? 1 : .6))).map(v => V2(Math.max(stem ? .3 : .03, v.x), clamp(v.y, 0, H))); /* kurvan går annars nästan ihop i stjälken */
  const rAt = y => { for (let i = 1; i < smooth.length; i++) { const a = smooth[i - 1], b = smooth[i]; if (y >= a.y && y <= b.y) return b.y === a.y ? b.x : a.x + (b.x - a.x) * (y - a.y) / (b.y - a.y) } return smooth[smooth.length - 1].x };
  const body = g.ceramic ? new MeshPhysicalMaterial({ color: "#40342b", roughness: .5, clearcoat: .5, clearcoatRoughness: .4, side: DoubleSide }) : glassMat(g.tint, night);
  /* Stjälken är massivt glas och syns mer än kupan */
  const cut = stem ? prof.pts[prof.b][1] * H : 0; if (stem && !g.tint) parts.push([lathe(smooth.filter(p => p.y <= cut + .15), N), glassMat(null, night, true), 3]);
  let outer = lathe(stem ? (g.tint ? smooth : smooth.filter(p => p.y >= cut - .25)) : [V2(.03, .09), ...smooth], g.ribs ? (hi ? 288 : 120) : N);
  if (g.ribs) {
    const p = outer.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = 1 + .024 * Math.cos(Math.atan2(z, x) * 24) * clamp(y / H * 8, 0, 1) * clamp((1 - y / H) * 9, 0, 1); p.setX(i, x * f); p.setZ(i, z * f) } outer.computeVertexNormals();
  }
  outer.userData.hit = true; parts.push([outer, body, g.ceramic ? 0 : 3]);
  const top = smooth[smooth.length - 1].x, rim = new TorusGeometry(top, g.ceramic ? .16 : .07, 6, N); rim.rotateX(Math.PI / 2); rim.translate(0, H, 0); parts.push([rim, body, g.ceramic ? 0 : 3]);
  const base = stem ? prof.pts[prof.b][1] * H : g.shape === "karaff" ? .3 : Math.min(1, H * .09);
  const dw = g.shape === "dubbel", wall = g.ceramic ? .5 : dw ? .8 : .14, y0 = dw ? H * .17 : base;
  if (dw) { const inn = smooth.filter(p => p.y > y0).map(p => V2(Math.max(.03, p.x - .72 * (1 - Math.pow(p.y / H, 6))), p.y)); parts.push([lathe([V2(.03, y0), V2(inn[0].x * .7, y0 + .1), ...inn], N), body, 3]) }
  if (g.ceramic) { const inn = smooth.filter(p => p.y > .6).map(p => V2(Math.max(.03, p.x - .45), p.y)); parts.push([lathe([V2(.03, .6), ...inn], N), body, 0]) }
  if (g.kind && g.fill) {
    const y1 = clamp(g.fill * H, y0 + .4, H * .96), n = 22, L = [V2(.02, y0)];
    for (let i = 0; i <= n; i++) { const y = y0 + (y1 - y0) * i / n; L.push(V2(Math.max(.03, rAt(y) - wall), y)) }
    if (g.kind === "dessert") { const r = rAt(y1) - wall; for (let i = 1; i <= 8; i++) { const a = i / 8 * Math.PI / 2; L.push(V2(Math.max(.02, r * Math.cos(a)), y1 + r * .42 * Math.sin(a))) } } else L.push(V2(.02, y1));
    const liq = lathe(L, N); liq.userData.base = y0; parts.push([liq, liquidMat(g.kind, night), 1]);
    if (g.kind === "ol") { const f = [V2(.02, y1)]; for (let i = 0; i <= 6; i++) { const y = y1 + H * .07 * i / 6; f.push(V2(rAt(y) - wall + (i === 6 ? -.25 : 0), y)) } f.push(V2(.02, y1 + H * .078)); const fo = lathe(f, N); fo.userData.base = y0; parts.push([fo, new MeshStandardMaterial({ color: "#f0e2c6", roughness: .9 }), 2]) }
  }
  if (g.shape === "kaffe" || g.shape === "te") {
    const h = new TorusGeometry(H * .27, .42, 10, 28, Math.PI * 1.15); h.rotateZ(-Math.PI / 2 - .25); h.translate(rAt(H * .55) + .1, H * .52, 0); parts.push([h, body, g.ceramic ? 0 : 3]);
    const s = lathe([V2(.03, .15), V2(g.d * .45, .15), V2(g.d * .62, .45), V2(g.d * .78, 1.05), V2(g.d * .77, 1.15), V2(g.d * .6, .6), V2(.03, .4)], N); s.translate(0, -.1, 0); parts.push([s, body, g.ceramic ? 0 : 3]);
  }
  const shade = new CircleGeometry(smooth[0].x * 1.3 + .4, 36); shade.rotateX(-Math.PI / 2); shade.translate(0, .04, 0);
  const soft = canvasTex(64, 64, q => { const d = q.createRadialGradient(32, 32, 8, 32, 32, 32); d.addColorStop(0, "rgba(0,0,0,1)"); d.addColorStop(.62, "rgba(0,0,0,.75)"); d.addColorStop(1, "rgba(0,0,0,0)"); q.fillStyle = d; q.fillRect(0, 0, 64, 64) });
  parts.push([shade, new MeshBasicMaterial({ map: soft, color: "#000", transparent: true, opacity: night ? .4 : .26, depthWrite: false }), 0]);
  return parts;
}

/* ---------- Rendering som bara arbetar när något händer ---------- */
function stage(el, { reduced, alpha, fov }) {
  const r = new WebGLRenderer({ antialias: true, alpha: !!alpha, powerPreference: "high-performance" });
  r.toneMapping = ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.type = PCFShadowMap; r.shadowMap.autoUpdate = false;
  const c = r.domElement; c.className = "t3-c"; el.append(c);
  const cam = new PerspectiveCamera(fov, 1, 1, 1600), S = { r, c, cam, scene: new Scene(), until: 0, dirty: true, seen: true, dead: false, step: () => {} };
  /* Skärpan: full när bilden står still. Medan den rör sig sänks den stegvis bara om skärmen inte hinner med */
  const full = Math.min(devicePixelRatio || 1, 2), born = performance.now();
  let ratio = full, move = full, raf = 0, last = 0, slow = 0, count = 0, n = 0, sena = 0, sharp = 0, foljd = false;
  const skarp = v => { if (v !== ratio) { ratio = v; r.setPixelRatio(v); /* Ytan töms när den byter storlek */ S.dirty = true } };
  let lw = 0, lh = 0;
  const size = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; r.setPixelRatio(ratio); r.setSize(w, h, false); if (w !== lw || h !== lh) { lw = w; lh = h; cam.aspect = w / h; cam.updateProjectionMatrix(); S.resize && S.resize() } S.wake() };
  const loop = t => {
    const cont = foljd; raf = 0; foljd = false; if (S.dead || !S.seen) return;
    const gap = t - last, dt = last ? Math.min(100, gap) : 16; last = t;
    const busy = t < S.until, turn = busy || S.held; if (turn) skarp(move);
    S.step(t, dt, busy); if (busy || S.dirty) { S.dirty = false; r.render(S.scene, cam) }
    /* Är minst hälften av tio bilder sena hinner telefonen inte med. Enstaka hack, som när glasen byggs, räknas inte */
    if (turn && cont && t - born > 600) { if (gap > 21) sena++; if (++n === 10) { if (sena > 4 && move > 1) move = Math.max(1, move * .8); n = sena = 0 } }
    if (full > move || ratio < full) { clearTimeout(sharp); sharp = setTimeout(() => { if (S.dead || S.held || performance.now() < S.until || ratio === full) return; skarp(full); S.wake() }, 160) }
    if (busy) { slow += dt; if (++count === 24) { if (slow / 24 > 80) { /* Går det för trögt hoppar vi till slutläget i stället för att stanna halvvägs */ S.until = 0; S.rush && S.rush(t); S.dirty = true } slow = count = 0 } }
    /* S.step kan redan ha bett om nästa bild. Två varv åt gången fördubblas annars för varje bild */
    /* Så länge fingret ligger kvar går klockan vidare, så att ett långsamt finger inte tas för en långsam telefon */
    if (t < S.until || S.dirty || S.held) { foljd = true; if (!raf) raf = requestAnimationFrame(loop) } else if (!raf) last = 0;
  };
  S.wake = ms => { S.dirty = true; if (ms && !reduced) S.until = Math.max(S.until, performance.now() + ms); if (!raf && !S.dead && S.seen) raf = requestAnimationFrame(loop) };
  const ro = new ResizeObserver(size); ro.observe(el);
  const io = new IntersectionObserver(es => { S.seen = es[es.length - 1].isIntersecting; if (S.seen) S.wake() }, { rootMargin: "200px" }); io.observe(el);
  S.dispose = () => { S.dead = true; clearTimeout(sharp); ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); r.dispose(); r.forceContextLoss(); c.remove() };
  c.addEventListener("webglcontextlost", e => { e.preventDefault(); if (!S.dead) { S.dead = true; S.lost && S.lost() } });
  size(); return S;
}
const free = o => o.traverse(x => { if (x.geometry) x.geometry.dispose(); if (x.material) [].concat(x.material).forEach(m => { m.map && m.map.dispose(); m.dispose() }) });

/* ---------- Bordet ---------- */
export function createTable(el, opt) {
  const { reduced, prof, onPick, onLost } = opt, S = stage(el, { reduced, fov: 32 }), { scene, cam, r, c } = S;
  S.lost = onLost; r.shadowMap.enabled = true;
  const env = {}, room = {}, rootG = new Group(); let sun = null; scene.add(rootG);
  let state = null, W = 200, D = 112, insts = [], seats = [], flames = [], known = new Set(), born = 0, ring = null;
  const view = { az: .5, pol: 1.17, dist: 150, x: 0, y: 7, z: 0 }; let goal = null, from = null, t0 = 0, mode = "side";
  const setCam = () => { const s = Math.sin(view.pol); cam.position.set(view.x + view.dist * s * Math.sin(view.az), view.y + view.dist * Math.cos(view.pol), view.z + view.dist * s * Math.cos(view.az)); cam.lookAt(view.x, view.y, view.z) };
  const fit = () => { const tan = Math.tan(cam.fov * Math.PI / 360); return Math.max((D / 2 + 6) / tan, (W / 2 + 8) / (tan * cam.aspect)) };
  function preset(k) {
    const narrow = cam.aspect < 1.15;
    if (k === "top") return { az: 0, pol: .012, dist: fit() + 8, x: 0, y: 0, z: 0 };
    if (k === "seat") { const s = seats[0] || { x: 0, z: D / 2 - 17 }; return { az: 0, pol: 1.08, dist: narrow ? 104 : 92, x: s.x + (narrow ? 4 : 6), y: 7, z: s.z - 20 } }
    return { az: .52, pol: 1.2, dist: clamp(118 + W * .13, 130, 190) * (narrow ? 1.12 : 1), x: 0, y: 7, z: 0 };
  }
  function go(k, quick) { mode = k; const p = preset(k); /* kortaste vägen runt */ while (view.az - p.az > Math.PI) view.az -= 2 * Math.PI; while (p.az - view.az > Math.PI) view.az += 2 * Math.PI; if (quick || reduced) { Object.assign(view, p); goal = null; setCam(); S.wake() } else { from = { ...view }; goal = p; t0 = performance.now(); S.wake(1100) } }

  /* Placering: glasen till höger om tallriken, vattnet närmast, dessert och kaffe till vänster */
  function layout() {
    const n = state.guests, per = Math.ceil(n / 2); W = Math.max(per * 62 + 24, 130); seats = [];
    for (let i = 0; i < n; i++) { const near = i % 2 === 0, k = i >> 1, cnt = near ? per : n - per; seats.push({ x: (k - (cnt - 1) / 2) * 62, z: (near ? 1 : -1) * (D / 2 - 18), dir: near ? 1 : -1 }) }
    const G = state.items.filter(x => !["karaff", "kaffe", "dessert"].includes(x.role)), rows = G.length > 3 ? [G.slice(0, Math.ceil(G.length / 2)), G.slice(Math.ceil(G.length / 2))] : [G], pos = {};
    rows.forEach((row, ri) => { let x = ri ? 11 : 5; row.forEach((g, i) => { x += i ? g.d / 2 + 1.3 : 0; pos[g.role] = [x, 20.5 + ri * 11 + (i % 2 ? 1.6 : 0)]; x += g.d / 2 }) });
    pos.dessert = [-9, 20]; pos.kaffe = [-20, pos.dessert && state.items.some(x => x.role === "dessert") ? 12 : 17];
    const gaps = []; for (let i = 0; i <= per; i++) gaps.push((i - per / 2) * 62); const mid = gaps.slice(1, -1).sort((a, b) => Math.abs(a) - Math.abs(b)); if (!mid.length) mid.push(0);
    return { pos, mid, per };
  }
  const M = new Matrix4(), Q = new Quaternion(), Y = new Vector3(0, 1, 0);
  function put(parts, spots, key, item) {
    parts.forEach(([geo, mat, order]) => {
      const m = new InstancedMesh(geo, mat, spots.length); m.instanceMatrix.setUsage(DynamicDrawUsage); m.renderOrder = order; m.frustumCulled = false; m.castShadow = !!(item && item.ceramic) || !item; m.receiveShadow = !item;
      m.userData = { spots, key, item, hit: !!geo.userData.hit }; rootG.add(m); insts.push(m);
    });
  }
  function place(t) {
    const now = t - born; let busy = false;
    insts.forEach(m => { const { spots, key } = m.userData, fresh = !known.has(key); spots.forEach((s, i) => { let k = 1; if (fresh && !reduced) { k = clamp((now - 60 - (s.o || i) * 28) / 520, 0, 1); if (k < 1) busy = true; k = ease(k) } Q.setFromAxisAngle(Y, s.r || 0); M.compose(new Vector3(s.x, (s.y || 0) + (1 - k) * 7, s.z), Q, new Vector3(1, 1, 1).multiplyScalar(Math.max(.001, k))); m.setMatrixAt(i, M) }); m.instanceMatrix.needsUpdate = true; if (!fresh || now > 60) m.boundingSphere = null });
    if (!busy) insts.forEach(m => known.add(m.userData.key)); return busy;
  }
  function build() {
    free(rootG); rootG.clear(); insts = []; flames = []; ring = null;
    const night = state.light !== "dag", { pos, mid, per } = layout();
    env[night] = env[night] || envFor(r, night); scene.environment = env[night]; scene.environmentIntensity = night ? 1 : .72;
    if (!room[night]) { room[night] = roomTex(night); room[night].mapping = EquirectangularReflectionMapping } scene.background = room[night]; scene.backgroundRotation.y = .6; r.toneMappingExposure = night ? 1.05 : .82;
    /* Bordsskivan */
    const kind = state.top, tex = (kind === "marmor" ? marbleTex : kind === "linne" ? clothTex : woodTex)(state.topColor); tex.wrapS = tex.wrapT = RepeatWrapping; tex.repeat.set(kind === "linne" ? W / 40 : W / 150, kind === "linne" ? D / 40 : 1);
    const topM = new MeshPhysicalMaterial(kind === "linne" ? { map: tex, roughness: .95, sheen: .5, envMapIntensity: .5 } : kind === "marmor" ? { map: tex, roughness: .22, clearcoat: .6, clearcoatRoughness: .1, envMapIntensity: .6 } : { map: tex, roughness: .46, clearcoat: .22, clearcoatRoughness: .5, envMapIntensity: .5 });
    const top = new Mesh(new BoxGeometry(W, 4, D), topM); top.position.y = -2; top.receiveShadow = true; rootG.add(top);
    /* Tallrik, servett och bestick */
    const pal = state.palette, metal = new MeshStandardMaterial({ color: pal.gold ? "#c9a56a" : "#d4d2cd", metalness: 1, roughness: .24 }), cer = q => new MeshPhysicalMaterial({ color: q, roughness: .46, clearcoat: .45, clearcoatRoughness: .3, side: DoubleSide });
    const dish = q => lathe([V2(.03, .15), V2(q * .6, .12), V2(q * .7, .3), V2(q * .99, 1.2), V2(q, 1.27), V2(q, 1.35), V2(q * .992, 1.41), V2(q * .975, 1.41), V2(q * .7, .62), V2(q * .62, .5), V2(.03, .5)], 80);
    const seatSpots = (dx, f, y, rot) => seats.map((s, i) => ({ x: s.x + s.dir * dx, z: s.z - s.dir * f, y, r: (s.dir > 0 ? 0 : Math.PI) + (rot || 0), o: i }));
    put([[dish(13.6), cer(pal.under), 0]], seatSpots(0, 0, 0), "under"); put([[dish(10.3), cer(pal.plate), 0]], seatSpots(0, 0, .75), "plate");
    const nap = new BoxGeometry(6.4, .55, 19, 6, 1, 10); { const p = nap.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + Math.sin(p.getX(i) * .8) * .12 + Math.pow(Math.abs(p.getZ(i)) / 9.5, 2) * .75); nap.computeVertexNormals() }
    put([[nap, new MeshStandardMaterial({ color: pal.napkin, roughness: .95 }), 0]], seatSpots(0, 0, 1.75), "nap");
    const flat = (g, y) => { g.rotateX(Math.PI / 2); g.scale(1, .5, 1); g.translate(0, y, 0); return g }, handle = () => flat(new CapsuleGeometry(.34, 13.5, 5, 12), .3);
    const at = (g, z) => { g.translate(0, 0, z); return g };
    const blade = new BoxGeometry(1.5, .16, 9.4, 1, 1, 6); { const p = blade.attributes.position; for (let i = 0; i < p.count; i++) if (p.getZ(i) < -3 && p.getX(i) < 0) p.setX(i, p.getX(i) + (-p.getZ(i) - 3) * .6) } blade.translate(.1, .3, -9.6);
    put([[at(handle(), 2), metal, 0], [blade, metal, 0]], seatSpots(16.8, 0, 0), "knife");
    const tines = []; for (let i = -1.5; i <= 1.5; i++) { const g = new CapsuleGeometry(.13, 4, 3, 6); g.rotateX(Math.PI / 2); g.translate(i * .52, .5, -9.4); tines.push([g, metal, 0]) } const palm = new SphereGeometry(1.1, 18, 10); palm.scale(1, .22, 1.35); palm.translate(0, .42, -6.4);
    put([[at(handle(), 1.6), metal, 0], [palm, metal, 0], ...tines], seatSpots(-16.8, 0, 0), "fork");
    /* Glasen */
    state.items.forEach((g, gi) => {
      let spots; if (g.role === "karaff") spots = Array.from({ length: g.need }, (_, i) => ({ x: (g.need > 1 ? mid[i % mid.length] : mid[0]), z: 0, o: 2 }));
      else { const [dx, f] = pos[g.role]; spots = seatSpots(dx, f, g.shape === "kaffe" || g.shape === "te" ? .1 : 0, g.role === "kaffe" ? .5 : 0).map((s, i) => ({ ...s, o: i + gi })) }
      put(glassParts(g, prof(g.shape), night, false), spots, g.role + g.id, g);
    });
    /* Placeringskort på servetten: ett vikt kort med namnet på båda sidor */
    (state.names || []).slice(0, seats.length).forEach((n, i) => {
      const s = seats[i], tex = canvasTex(512, 264, (g, w, h) => { g.fillStyle = "#f7f0e2"; g.fillRect(0, 0, w, h); g.strokeStyle = "#c49a5e"; g.lineWidth = 3; g.strokeRect(16, 16, w - 32, h - 32); let q = 104; do { g.font = `${q}px Fraunces, Georgia, serif`; q -= 4 } while (g.measureText(n).width > w - 84 && q > 30); g.fillStyle = "#2a211b"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(n, w / 2, h / 2 + 6) });
      const mat = new MeshStandardMaterial({ map: tex, roughness: .9, side: DoubleSide, envMapIntensity: .6 }), kort = new Group();
      [0, Math.PI].forEach(a => { const g = new PlaneGeometry(9.2, 4.74); g.rotateX(-.4); g.translate(0, 2.18, .92); g.rotateY(a); const m = new Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; kort.add(m) });
      kort.position.set(s.x, 2.2, s.z); kort.rotation.y = s.dir > 0 ? 0 : Math.PI; rootG.add(kort);
    });
    /* Ljus, och kvistar när tillfället eller stilen är grön */
    const taken = state.items.some(x => x.role === "karaff") ? mid.slice(0, state.items.find(x => x.role === "karaff").need) : [], clear = x => taken.every(t => Math.abs(t - x) > 14), rand = rng(5), waxC = pal.candle, wax = new MeshPhysicalMaterial({ color: waxC, roughness: .55, emissive: night ? "#ff8a30" : "#000", emissiveIntensity: .12 });
    const cand = []; for (let i = 0; i < per; i++) { const x0 = (i - (per - 1) / 2) * 62; [[-6, -2, 17], [1.5, 2.2, 12], [8, -1.4, 21]].forEach(([dx, z, h]) => { if (clear(x0 + dx)) cand.push([x0 + dx, z, h]) }) }
    const cg = new CylinderGeometry(1.05, 1.05, 1, 24); cg.translate(0, .5, 0); const cm = new InstancedMesh(cg, wax, cand.length), foot = lathe([V2(.03, 0), V2(3.2, 0), V2(3.4, .5), V2(1.6, .8), V2(1.5, 1.8), V2(1.05, 1.8)], 32), fm = new InstancedMesh(foot, metal, cand.length);
    cand.forEach(([x, z, h], i) => { cm.setMatrixAt(i, M.compose(new Vector3(x, 1, z), Q.identity(), new Vector3(1, h, 1))); fm.setMatrixAt(i, M.compose(new Vector3(x, 0, z), Q, new Vector3(1, 1, 1))) }); cm.castShadow = fm.castShadow = true; rootG.add(cm, fm);
    if (night) {
      const glow = canvasTex(128, 128, g => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, "rgba(255,196,120,.7)"); q.addColorStop(.22, "rgba(255,150,70,.2)"); q.addColorStop(1, "rgba(255,110,40,0)"); g.fillStyle = q; g.fillRect(0, 0, 128, 128) });
      const fg = new SphereGeometry(.52, 14, 14), fmt = new MeshBasicMaterial({ color: new Color("#ffca80").multiplyScalar(2.6) });
      cand.forEach(([x, z, h], i) => { const f = new Mesh(fg, fmt); f.scale.set(.75, 2.2, .75); f.position.set(x, h + 2.1, z); const s = new Sprite(new SpriteMaterial({ map: glow, blending: AdditiveBlending, depthWrite: false, transparent: true })); s.scale.set(19, 19, 1); s.position.copy(f.position); s.renderOrder = 4; rootG.add(f, s); flames.push([f, s, i]) });
      /* Högst fyra lampor, annars blir det tungt på mobilen */
      const L = Math.min(4, Math.max(2, per)); for (let i = 0; i < L; i++) { const p = new PointLight("#ffa65c", 340, 190, 1.65); p.position.set((i - (L - 1) / 2) * (W * .8 / L), 21, 0); rootG.add(p) }
      const k = new SpotLight("#ffd3a0", 17000, 420, .7, .9, 1.9); k.position.set(-80, 130, 70); k.target.position.set(0, 0, 0); shadow(k); rootG.add(k, k.target);
    } else { const k = new SpotLight("#ffe6bd", 128000, 700, .8, .6, 1.9); k.map = sun = sun || windowTex(); k.position.set(-150, 150, 60); k.target.position.set(0, 0, 0); shadow(k); rootG.add(k, k.target) }
    if (state.green) {
      const lg = new SphereGeometry(1, 8, 6); lg.scale(.62, .1, 1.9); const N = Math.round(W * 2.1), leaf = new InstancedMesh(lg, new MeshStandardMaterial({ roughness: .75, color: "#fff" }), N), c1 = new Color(state.green.leaf), c2 = new Color(mix(state.green.leaf, "#d8e0a0", .3)); let k = 0;
      for (let i = 0; i < N; i++) { const x = (rand() - .5) * W * .84; if (!clear(x)) continue; const z = (rand() + rand() - 1) * 5.4; Q.setFromAxisAngle(new Vector3(rand() - .5, 1.4, rand() - .5).normalize(), rand() * 6.28); leaf.setMatrixAt(k, M.compose(new Vector3(x, .5 + rand() * 1.7 * (1 - Math.abs(z) / 7), z), Q, new Vector3(1, 1, 1).multiplyScalar(.7 + rand() * .7))); leaf.setColorAt(k++, c1.clone().lerp(c2, rand())) } leaf.count = k; leaf.castShadow = leaf.receiveShadow = true; rootG.add(leaf);
      const B = Math.round(W * .3), bm = new InstancedMesh(new SphereGeometry(state.green.size, 12, 10), new MeshPhysicalMaterial({ color: "#fff", roughness: .4, clearcoat: .4 }), B), cs = state.green.dots.map(x => new Color(x)); k = 0; for (let i = 0; i < B; i++) { const x = (rand() - .5) * W * .8; if (!clear(x)) continue; bm.setMatrixAt(k, M.compose(new Vector3(x, 1.7 + rand(), (rand() - .5) * 6), Q.identity(), new Vector3(1, state.green.size > .7 ? .55 : 1, 1))); bm.setColorAt(k++, cs[i % cs.length]) } bm.count = k; bm.castShadow = true; rootG.add(bm);
    }
    born = performance.now(); const live = new Set(insts.map(m => m.userData.key)); known.forEach(k => { if (!live.has(k)) known.delete(k) });
    if (reduced) insts.forEach(m => known.add(m.userData.key));
    place(born); r.shadowMap.needsUpdate = true;
  }
  function shadow(k) { k.castShadow = true; k.shadow.mapSize.set(1024, 1024); k.shadow.radius = 5; k.shadow.bias = -.0004; k.shadow.normalBias = .35; k.shadow.camera.near = 40; k.shadow.camera.far = 500 }

  let drift = reduced ? 0 : performance.now() + 9000, placing = false, glid = 0, fart = 0, fartT = 0;
  S.step = (t, dt) => {
    if (goal) { const k = clamp((t - t0) / 1000, 0, 1), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; for (const q in goal) view[q] = from[q] + (goal[q] - from[q]) * e; if (k === 1) goal = null }
    else if (t < drift && mode === "side") view.az += dt * .000055;
    /* Bordet glider vidare en kort stund när man släpper, i stället för att tvärstanna */
    else if (glid) { view.az += glid * dt; glid *= Math.exp(-dt / 240); if (Math.abs(glid) < .00006) glid = 0; else S.wake(60) }
    if (placing) { placing = place(t); r.shadowMap.needsUpdate = true; if (placing) S.wake(120) }
    flames.forEach(([f, s, i]) => { const q = reduced ? 1 : 1 + Math.sin(t * .011 + i * 2.1) * .06 + Math.sin(t * .023 + i) * .04; f.scale.y = 2.2 * q; s.material.opacity = .92 * q });
    setCam();
  };
  S.rush = () => { if (goal) t0 = -1e9 };
  S.resize = () => { if (state) { Object.assign(view, preset(mode)); goal = null; setCam() } };

  /* Vrid med finger eller mus. Sidan går fortfarande att scrolla uppåt och nedåt på mobil */
  const P = new Map(); let moved = 0, pinch = 0; const stop = () => { drift = 0; goal = null; glid = 0 };
  c.addEventListener("pointerdown", e => { P.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; pinch = 0; fart = 0; if (glid) stop(); S.held = true; try { c.setPointerCapture(e.pointerId) } catch (x) {} });
  c.addEventListener("pointermove", e => {
    const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; P.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy); if (moved < 5) return; stop();
    if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom(pinch / d); pinch = d; return }
    const nu = e.timeStamp, d = Math.max(4, nu - fartT); fartT = nu; fart = d > 90 ? 0 : fart * .7 - dx * .0062 / d * .3;
    view.az -= dx * .0062; view.pol = clamp(view.pol - dy * .0045, .012, 1.42); S.wake();
  });
  const up = e => { const had = P.delete(e.pointerId); pinch = 0; if (!P.size) { S.held = false; if (had && moved >= 5 && !reduced && e.type === "pointerup" && e.timeStamp - fartT < 60 && Math.abs(fart) > .0002) glid = clamp(fart, -.005, .005); S.wake(glid ? 60 : 0) } if (had && e.type === "pointerup" && moved < 5) pick(e) }; c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
  c.addEventListener("wheel", e => { if (!e.ctrlKey) return; e.preventDefault(); stop(); zoom(1 + e.deltaY * .004) }, { passive: false });
  const zoom = f => { view.dist = clamp(view.dist * f, 46, 420); S.wake() };
  const ray = new Raycaster();
  function pick(e) {
    const b = c.getBoundingClientRect(); ray.setFromCamera(V2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam);
    const h = ray.intersectObjects(insts.filter(m => m.userData.hit), false)[0]; if (!h) { mark(null); onPick(null); return }
    mark(h.object.userData.spots[h.instanceId], h.object.userData.item); onPick(h.object.userData.item.role);
  }
  function mark(s, g) { if (ring) { rootG.remove(ring); free(ring); ring = null } if (s) { const q = Math.max(3.4, g.d * .5) + .9; ring = new Mesh(new RingGeometry(q, q + .4, 60), new MeshBasicMaterial({ color: "#e0b878", transparent: true, opacity: .95, side: DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.set(s.x, .12, s.z); ring.renderOrder = 1; rootG.add(ring) } S.wake() }

  return {
    set(next) { const g = state && state.guests !== next.guests; state = next; build(); placing = !reduced; if (!S.started) { S.started = 1; Object.assign(view, preset("side")); if (!reduced) { view.dist *= 1.35; view.pol = 1.02; view.az = 1.1; go("side") } } else if (g) go(mode); setCam(); S.wake(Math.max(900, drift - performance.now())) },
    view: k => { stop(); go(k) },
    turn: a => { stop(); if (mode === "top") go("side"); from = { ...view }; goal = { ...view, az: view.az + a }; t0 = performance.now(); if (reduced) { Object.assign(view, goal); goal = null; setCam(); S.wake() } else S.wake(1100) },
    key: (dx, dy, z) => { stop(); view.az += dx; view.pol = clamp(view.pol + dy, .012, 1.42); if (z) view.dist = clamp(view.dist * z, 46, 420); setCam(); S.wake() },
    mark: role => { const m = role && insts.find(x => x.userData.hit && x.userData.item.role === role); mark(m ? m.userData.spots[0] : null, m && m.userData.item) },
    /* En bild i fast storlek av det man ser, för att spara eller skicka */
    async photo(w, h) { const a = cam.aspect, sz = r.getSize(new Vector2()), pr = r.getPixelRatio(); mark(null); r.setPixelRatio(1); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); setCam(); r.render(scene, cam); const o = document.createElement("canvas"); o.width = w; o.height = h; o.getContext("2d").drawImage(c, 0, 0); r.setPixelRatio(pr); r.setSize(sz.x, sz.y, false); cam.aspect = a; cam.updateProjectionMatrix(); S.wake(); return o },
    info: () => ({ az: view.az, pol: view.pol, dist: view.dist, mode, names: (state && state.names || []).slice(0, seats.length), calls: r.info.render.calls, tris: r.info.render.triangles, items: insts.filter(m => m.userData.hit).map(m => [m.userData.item.role, m.userData.item.id, m.count]) }),
    dispose: () => { free(rootG); S.dispose() }
  };
}

/* ---------- Ett ensamt glas (Glasguiden) ---------- */
export function createGlass(el, { reduced, prof, onLost }) {
  const S = stage(el, { reduced, alpha: true, fov: 26 }), { scene, cam, r } = S, G = new Group(), env = {}; S.lost = onLost; scene.add(G); r.shadowMap.enabled = false;
  let born = 0, liquids = [], bub = null, H = 20;
  const stone = lathe([V2(.03, -2.4), V2(9, -2.4), V2(9.6, -1.6), V2(9.4, -.2), V2(8.9, 0), V2(.03, 0)], 72); { const p = stone.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < -.1) { const a = Math.atan2(p.getZ(i), p.getX(i)), f = 1 + Math.sin(a * 5 + 1) * .008 + Math.sin(a * 11) * .007 + Math.sin(a * 23 + p.getY(i)) * .005; p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f) } stone.computeVertexNormals() }
  const slab = new Mesh(stone, new MeshStandardMaterial({ map: canvasTex(256, 256, (g, w, h) => { const q = rng(13); g.fillStyle = "#8d8a88"; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.globalAlpha = .05 + q() * .16; g.fillStyle = q() < .55 ? "#000" : "#fff"; g.fillRect(q() * w, q() * h, 1 + q() * 7, 1 + q() * 2) } g.globalAlpha = 1 }), color: "#4b4e55", roughness: .72 })); scene.add(slab);
  const lamp = new PointLight("#ffcfa0", 1500, 120, 1.7); lamp.position.set(-16, 26, 16); scene.add(lamp);
  const frame = () => { const f = Math.max(H + 7, 23 / Math.min(1, cam.aspect * 1.35)); cam.position.set(Math.sin(S.a || 0) * 14, H * .5 + 13, f / 2 / Math.tan(cam.fov * Math.PI / 360) * 1.06); cam.lookAt(0, H * .47 - .6, 0) };
  S.resize = frame;
  S.rush = t => { born = Math.min(born, t - 1100) };
  S.step = t => {
    const k = reduced ? 1 : clamp((t - born) / 1100, 0, 1), e = ease(k); S.a = reduced ? .25 : Math.sin((t - born) / 2600) * .5; const s = reduced ? 1 : ease(clamp((t - born) / 420, 0, 1)); G.scale.setScalar(.9 + s * .1);
    liquids.forEach(([m, y]) => { m.scale.y = Math.max(.02, e); m.position.y = y * (1 - m.scale.y); m.visible = e > .02 });
    if (bub) { const p = bub.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i) + .035 * (1 + i % 3 * .4); if (y > bub.userData.y1) y = bub.userData.y0; p.setY(i, y) } p.needsUpdate = true; bub.visible = k === 1 } frame();
  };
  return {
    show(g, light) {
      const night = light !== "dag"; env[night] = env[night] || envFor(r, night); scene.environment = env[night]; r.toneMappingExposure = night ? 1.05 : .9; slab.material.color.set(night ? "#4b4e55" : "#e6d8c2"); lamp.intensity = night ? 1500 : 900;
      free(G); G.clear(); liquids = []; bub = null; H = g.h;
      glassParts(g, prof(g.shape), night, true).forEach(([geo, mat, o]) => { const m = new Mesh(geo, mat); m.renderOrder = o; if ("base" in geo.userData) liquids.push([m, geo.userData.base]); G.add(m) });
      if (g.kind === "bubbel" && !reduced) { const pr = prof(g.shape), y0 = pr.pts[pr.b][1] * g.h + 1, y1 = g.fill * g.h, q = rng(4), a = []; for (let i = 0; i < 46; i++) { const an = q() * 6.28, d = q() * g.d * .24; a.push(Math.cos(an) * d, y0 + q() * (y1 - y0), Math.sin(an) * d) } const bg = new BufferGeometry(); bg.setAttribute("position", new Float32BufferAttribute(a, 3)); bub = new Points(bg, new PointsMaterial({ color: "#fff0c8", size: .16, transparent: true, opacity: .8, depthWrite: false })); bub.userData = { y0, y1 }; bub.renderOrder = 2; G.add(bub) }
      born = performance.now(); S.step(born); S.wake(9000);
    },
    info: () => ({ calls: r.info.render.calls, tris: r.info.render.triangles }),
    dispose: () => { free(G); S.dispose() }
  };
}
