// Rådgivaren: en liten server som låter glassommelieren svara med riktig AI. Körs hos Cloudflare (Workers), se radgivare/README.md.
// npm run radgivare bygger den till radgivare/worker.js, en enda fil att klistra in. Den behöver inte bytas när glas eller priser ändras:
// sortimentet och reglerna hämtas från sajten själv (docs/assets/radgivare.json, byggs av npm run build).
//
// Inställningar hos Cloudflare (Settings, Variables and Secrets):
//   ANTHROPIC_API_KEY  Secret. Nyckeln ligger bara där, aldrig i repot eller på sajten
//   MODELL             Text. Namnet på modellen
//   SAJT               Text. Sajtens adress, med / sist
// Frågan, svaret och kundens adress skrivs aldrig i loggen och sparas inte här.
import Anthropic from "@anthropic-ai/sdk";

const MAXFRAGA = 500, MAXTUR = 900, TURER = 12, MAXTEXT = 20000, KVAR = 5 * 60e3;
const MINUT = 8, TIMME = 60; // så många frågor får en och samma besökare ställa
const ID = /^[a-z]{2,17}$/, DATUM = /^[a-zåäö0-9 ]{3,30}$/i;
const obj = x => !!x && typeof x === "object" && !Array.isArray(x);

/* Sortimentet och reglerna från sajten. Svarar sajten inte gäller det som hämtades sist */
let data = null, hamtad = 0;
async function underlag(env) {
  if (data && Date.now() - hamtad < KVAR) return data;
  try {
    const r = await fetch(new URL("assets/radgivare.json?t=" + Math.floor(Date.now() / KVAR), env.SAJT), { cf: { cacheTtl: 300 }, signal: AbortSignal.timeout(6000) }), j = r.ok ? await r.json() : null;
    if (obj(j) && typeof j.system === "string" && obj(j.glas) && Array.isArray(j.sidor)) { data = j; hamtad = Date.now(); }
  } catch (e) { console.error("underlaget gick inte att hämta"); }
  return data;
}

/* Hur många frågor en besökare har ställt. Ligger bara i minnet och töms av sig själv */
const fragor = new Map();
function forManga(vem) {
  const nu = Date.now(), L = (fragor.get(vem) || []).filter(t => nu - t < 36e5);
  const full = L.length >= TIMME || L.filter(t => nu - t < 6e4).length >= MINUT;
  if (!full) L.push(nu);
  fragor.set(vem, L);
  if (fragor.size > 5000) for (const [k, v] of fragor) if (!v.some(t => nu - t < 36e5)) fragor.delete(k);
  return full;
}

/* Det webbläsaren skickar är skrivet av vem som helst. Bara det vi väntar oss släpps vidare */
function las(j, glas) {
  if (!obj(j) || typeof j.fraga !== "string") return null;
  const fraga = j.fraga.trim().slice(0, MAXFRAGA); if (!fraga) return null;
  const tur = (Array.isArray(j.samtal) ? j.samtal : []).slice(-TURER).filter(x => obj(x) && typeof x.t === "string" && x.t.trim()).map(x => ({ role: x.r === "s" ? "assistant" : "user", content: x.t.trim().slice(0, MAXTUR) }));
  while (tur.length && tur[0].role !== "user") tur.shift();
  const ids = L => (Array.isArray(L) ? L : []).filter(i => typeof i === "string" && ID.test(i) && glas[i]).slice(0, 60);
  const korg = Object.entries(obj(j.korg) ? j.korg : {}).filter(([i, n]) => ID.test(i) && glas[i] && Number.isInteger(n) && n > 0 && n <= 99).slice(0, 40);
  const lev = Object.entries(obj(j.lev) ? j.lev : {}).filter(([k, d]) => /^[A-C]$/.test(k) && typeof d === "string" && DATUM.test(d));
  return { fraga, tur, korg, hemma: ids(j.hemma), slut: ids(j.slut), lev, en: j.en === true };
}
const laget = x => ["Varukorgen: " + (x.korg.map(([i, n]) => `${i} ${n} paket`).join(", ") || "tom"),
  x.hemma.length ? "Glas kunden redan har hemma: " + x.hemma.join(", ") : "",
  x.slut.length ? "Slut i lager just nu: " + x.slut.join(", ") : "",
  x.lev.length ? "Framme senast om kunden beställer nu: " + x.lev.map(([k, d]) => `leveransgrupp ${k} ${d}`).join(", ") : "",
  x.en ? "Kunden läser sajten på engelska. Svara på enkel engelska, om kunden inte skriver på svenska." : "Svara på svenska, om kunden inte skriver på ett annat språk."].filter(Boolean).join("\n");

const schema = sidor => ({ type: "object", additionalProperties: false, required: ["svar", "korg", "sida"], properties: {
  svar: { type: "string", description: "Svaret till kunden. Ett glas visas med [[id]] på en egen rad." },
  korg: { type: "array", description: "Nytt antal förpackningar för de glas kunden nyss bad om att köpa, ändra eller ta bort. 0 tar bort glaset. Tom lista om varukorgen inte ska ändras.",
    items: { type: "object", additionalProperties: false, required: ["id", "paket"], properties: { id: { type: "string" }, paket: { type: "integer" } } } },
  sida: { type: "string", enum: ["", ...sidor], description: "Den sida på sajten som hjälper kunden vidare, eller tom." } } });

/* Det modellen skriver kontrolleras också: okända glas, för många paket och glas som är slut kommer aldrig fram till kunden */
function tvatta(j, x, d) {
  if (!obj(j) || typeof j.svar !== "string") return null;
  const har = Object.fromEntries(x.korg), sett = new Set();
  const svar = j.svar.replace(/\[\[([^\]]*)\]\]/g, (m, i) => d.glas[i] && !sett.has(i) && sett.size < 4 ? (sett.add(i), m) : "").replace(/\s+[–—]\s+/g, ", ").replace(/\n{3,}/g, "\n\n").trim().slice(0, 1600);
  const korg = new Map();
  for (const r of (Array.isArray(j.korg) ? j.korg : []).slice(0, 12)) {
    if (!obj(r) || !d.glas[r.id] || !Number.isInteger(r.paket) || r.paket < 0) continue;
    const n = Math.min(r.paket, d.max); if (n > (har[r.id] || 0) && (x.slut.includes(r.id) || d.glas[r.id].slut)) continue;
    if (n !== (har[r.id] || 0)) korg.set(r.id, n);
  }
  return svar ? { ok: true, svar, korg: [...korg].map(([id, paket]) => ({ id, paket })), sida: d.sidor.includes(j.sida) ? j.sida : "" } : null;
}

async function svara(x, d, env) {
  const ai = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, baseURL: env.BAS || undefined, timeout: 12000, maxRetries: 1 });
  const r = await ai.messages.create({
    model: env.MODELL, max_tokens: 4000,
    /* Reglerna och sortimentet är lika för alla kunder, så de sparas hos AI-tjänsten mellan frågorna. Det gör svaren snabbare och billigare */
    system: [{ type: "text", text: d.system, cache_control: { type: "ephemeral" } }],
    output_config: { effort: env.ANSTRANGNING || "low", format: { type: "json_schema", schema: schema(d.sidor) } },
    messages: [...x.tur, { role: "user", content: [{ type: "text", text: "<laget>\n" + laget(x) + "\n</laget>" }, { type: "text", text: x.fraga }] }],
  });
  const u = r.usage || {}; console.log(JSON.stringify({ slut: r.stop_reason, in: u.input_tokens, lasta: u.cache_read_input_tokens, sparade: u.cache_creation_input_tokens, ut: u.output_tokens }));
  if (r.stop_reason !== "end_turn") return null; // avböjt, avklippt eller i fel form: sajtens egna svar tar över
  const t = r.content.filter(b => b.type === "text").pop(); if (!t) return null;
  let j; try { j = JSON.parse(t.text); } catch (e) { return null; }
  return tvatta(j, x, d);
}

export default {
  async fetch(req, env) {
    const sajt = env.SAJT && URL.canParse(env.SAJT) ? new URL(env.SAJT).origin : "", fran = req.headers.get("Origin") || "";
    const ok = !!sajt && fran === sajt;
    const ut = (j, status = 200) => new Response(JSON.stringify(j), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", Vary: "Origin", ...(ok ? { "Access-Control-Allow-Origin": sajt } : {}) } });
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: ok ? { "Access-Control-Allow-Origin": sajt, "Access-Control-Allow-Methods": "POST", "Access-Control-Allow-Headers": "Content-Type", Vary: "Origin" } : {} });
    /* npm run lansering frågar så här om allt är ifyllt */
    if (req.method === "GET") { const d = sajt ? await underlag(env) : null; return ut({ ok: !!(d && env.ANTHROPIC_API_KEY && env.MODELL), nyckel: !!env.ANTHROPIC_API_KEY, modell: !!env.MODELL, sajt, glas: d ? Object.keys(d.glas).length : 0 }); }
    if (req.method !== "POST") return ut({ ok: false, fel: "metod" }, 405);
    if (!ok) return ut({ ok: false, fel: "sajt" }, 403); // bara frågor från sajten
    if (!env.ANTHROPIC_API_KEY || !env.MODELL) return ut({ ok: false, fel: "ej klar" }, 503);
    const vem = req.headers.get("CF-Connecting-IP") || "okänd";
    if (forManga(vem) || env.GRANS && !(await env.GRANS.limit({ key: vem })).success) return ut({ ok: false, fel: "många" }, 429);
    const text = await req.text(); if (text.length > MAXTEXT) return ut({ ok: false, fel: "lång" }, 413);
    let j; try { j = JSON.parse(text); } catch (e) { return ut({ ok: false, fel: "form" }, 400); }
    const d = await underlag(env); if (!d) return ut({ ok: false, fel: "underlag" }, 503);
    const x = las(j, d.glas); if (!x) return ut({ ok: false, fel: "form" }, 400);
    try { const s = await svara(x, d, env); return s ? ut(s) : ut({ ok: false, fel: "inget svar" }, 502); }
    catch (e) {
      /* Felet skrivs i loggen utan frågan. Kunden får sajtens egna svar i stället */
      if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) { console.error("nyckeln godkänns inte"); return ut({ ok: false, fel: "nyckel" }, 503); }
      if (e instanceof Anthropic.NotFoundError) { console.error("modellen finns inte: kontrollera MODELL"); return ut({ ok: false, fel: "modell" }, 503); }
      if (e instanceof Anthropic.RateLimitError) { console.error("taket hos AI-tjänsten är nått"); return ut({ ok: false, fel: "upptagen" }, 503); }
      if (e instanceof Anthropic.APIConnectionError) { console.error("AI-tjänsten svarar inte"); return ut({ ok: false, fel: "nät" }, 504); }
      if (e instanceof Anthropic.APIError) { console.error("fel från AI-tjänsten: " + e.status); return ut({ ok: false, fel: "ai" }, 502); }
      console.error("fel: " + (e && e.name)); return ut({ ok: false, fel: "okänt" }, 500);
    }
  },
};
