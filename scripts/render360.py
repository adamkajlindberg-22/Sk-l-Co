"""Renderar en 360-snurr av ett glas med Blender Cycles (ljuset räknas som i en riktig kamera).
Glasets form kommer från PROF i src/js/03-product.js och måtten från P i 01-core.js.
Kör: blender -b -P scripts/render360.py -- --id bourgogne (eller python med bpy: python scripts/render360.py --id bourgogne) [--frames 36] [--samples 64] [--size 880] [--only 0] [--force]
Alla glas som saknar bilder: npm run render360 (scripts/render360-all.sh)
PNG-bilderna hamnar i media/360/{id}/ (ignoreras av git). Gör sedan WebP: python3 scripts/render360-webp.py {id}"""
import bpy, bmesh, math, sys, json, os, argparse, re, subprocess
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
ap = argparse.ArgumentParser()
ap.add_argument("--id", required=True)
ap.add_argument("--frames", type=int, default=36)
ap.add_argument("--samples", type=int, default=64)
ap.add_argument("--size", type=int, default=880)  # bredd, höjden blir 5:4
ap.add_argument("--only", type=int, default=-1)   # rendera bara en bild (för prov)
ap.add_argument("--out", default="")
ap.add_argument("--force", action="store_true")  # rendera om bilder som redan finns
a = ap.parse_args(argv)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# Läs produktdata och profiler ur källkoden med node, så att de bara finns på ett ställe
js = r"""
const fs=require('fs');const c=fs.readFileSync('src/js/01-core.js','utf8');const i=c.indexOf('const P=[');const e=c.indexOf('\n];',i);
const P=new Function('return '+c.slice(i+8,e+2))();const s=fs.readFileSync('src/js/03-product.js','utf8');const j=s.indexOf('const PROF=');const k=s.indexOf('\n};',j);
const PROF=new Function('return '+s.slice(j+11,k+3))();console.log(JSON.stringify({P,PROF}))"""
data = json.loads(subprocess.check_output(["node", "-e", js], cwd=ROOT))
p = next((x for x in data["P"] if x["id"] == a.id), None)
if not p: raise SystemExit(f"Hittar inget glas med id {a.id} i P")
for k in ("shape", "h", "d", "mat", "drinks"):
    if not p.get(k): raise SystemExit(f"{a.id} saknar {k} i P, det behövs för att bygga glaset")
prof = data["PROF"].get(p["shape"])
if not prof:
    print(f"OBS: formen {p['shape']} finns inte i PROF, använder tumbler. Lägg till en profil i 03-product.js", flush=True)
    prof = data["PROF"]["tumbler"]
CM = 0.01
H, R = p["h"] * CM, p["d"] / 2 * CM

# ---------- form ----------
def catmull(pts, n=10):
    """Rundar en polylinje (centripetal Catmull-Rom), första och sista punkten ligger kvar."""
    if len(pts) < 3: return pts
    P = [pts[0]] + pts + [pts[-1]]
    out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = [Vector(v) for v in P[i - 1:i + 3]]
        for s in range(n):
            t = s / n; t2, t3 = t * t, t * t * t
            v = 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
            out.append((max(0.0, v.x), v.y))
    out.append(pts[-1]); return out

b = prof["b"]
raw = [(r * R, y * H) for r, y in prof["pts"]]
k0 = max(0, b - 1)
outer = raw[:k0] + catmull(raw[k0:], 12)
stone = p["mat"].startswith("Stengods")
wall = (0.32 if stone else 0.13) * CM if p["shape"] not in ("karaff",) else 0.25 * CM

def offset_in(poly, t):
    """Väggens insida: flytta varje punkt inåt längs normalen."""
    res = []
    for i, (x, y) in enumerate(poly):
        a0 = Vector(poly[max(0, i - 1)]); a1 = Vector(poly[min(len(poly) - 1, i + 1)])
        d = (a1 - a0).normalized(); n = Vector((d.y, -d.x))  # pekar utåt för en profil som går uppåt
        if n.x < 0: n = -n
        q = Vector((x, y)) - n * t
        res.append((q.x, q.y))
    return res

bowl = outer[k0:] if k0 > 0 else outer
inner = offset_in(bowl, wall)
base_t = (0.08 * H) if k0 == 0 else wall * 1.5  # tjock botten på glas utan fot
# Insidans botten: skär bort punkter som korsar axeln eller ligger under botten
ybot = (bowl[0][1] + base_t)
inner = [(max(0.0, x), max(y, ybot)) for x, y in inner if y >= ybot - 1e-6]
if not inner or inner[0][0] > 0.0005: inner = [(0.0, ybot)] + inner
inner[0] = (0.0, inner[0][1])

section = [(0.0, 0.0)] + outer + list(reversed(inner))
# Fot och stjälk är massiva: sektionen går från axeln, ut längs utsidan, tillbaka längs insidan till axeln

def lathe(name, sec, steps=160):
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    ring = []
    for s in range(steps):
        a_ = 2 * math.pi * s / steps; c_, s_ = math.cos(a_), math.sin(a_)
        ring.append([bm.verts.new((x * c_, x * s_, y)) for x, y in sec])
    n = len(sec)
    for s in range(steps):
        A, B = ring[s], ring[(s + 1) % steps]
        for i in range(n):
            j = (i + 1) % n
            vs = [A[i], A[j], B[j], B[i]]
            try: bm.faces.new(vs)
            except ValueError: pass
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob)
    for f in me.polygons: f.use_smooth = True
    me.validate(); me.update()
    ob.modifiers.new("ws", "WEIGHTED_NORMAL").keep_sharp = True
    return ob

# ---------- scen ----------
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = "CYCLES"
cy = sc.cycles
cy.device = "CPU"; cy.samples = a.samples; cy.use_denoising = True
try: cy.denoiser = "OPENIMAGEDENOISE"
except TypeError: cy.use_denoising = False; cy.samples = a.samples * 4  # Blender utan OIDN: fler strålar i stället
cy.max_bounces = 16; cy.transmission_bounces = 16; cy.glossy_bounces = 8; cy.diffuse_bounces = 3; cy.transparent_max_bounces = 16
cy.caustics_reflective = True; cy.caustics_refractive = True; cy.blur_glossy = 0.6
sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"
sc.render.resolution_x = a.size; sc.render.resolution_y = int(a.size * 1.25); sc.render.film_transparent = False
sc.render.image_settings.file_format = "PNG"

def mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; return m, m.node_tree.nodes, m.node_tree.links

# Glas
gm, gn, gl = mat("glas")
bs = gn["Principled BSDF"]
tint = (1, 1, 1, 1)
if p.get("colors"):
    h_ = p["colors"][0].lstrip("#"); c = [int(h_[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    tint = (c[0] ** 0.6, c[1] ** 0.6, c[2] ** 0.6, 1)
if stone:
    bs.inputs["Base Color"].default_value = (0.20, 0.15, 0.11, 1)
    bs.inputs["Roughness"].default_value = 0.35
    bs.inputs["Coat Weight"].default_value = 0.6
else:
    bs.inputs["Base Color"].default_value = tint
    bs.inputs["Transmission Weight"].default_value = 1.0
    bs.inputs["Roughness"].default_value = 0.0
    bs.inputs["IOR"].default_value = 1.52 if "ristall" in p["mat"] else 1.5
glass = lathe("glas", section); glass.data.materials.append(gm)

# Dryck
LIQ = {"vin": ((0.85, 0.012, 0.05), 26, 1.34), "champagne": ((0.95, 0.80, 0.42), 6, 1.34), "whisky": ((0.75, 0.33, 0.06), 18, 1.36),
       "cocktail": ((0.92, 0.86, 0.62), 4, 1.35), "vatten": ((0.95, 0.99, 1.0), 0.3, 1.33), "kaffe": ((0.16, 0.07, 0.03), 400, 1.34),
       "te": ((0.70, 0.36, 0.08), 22, 1.34), "ol": ((0.92, 0.55, 0.10), 12, 1.34), "dessert": ((0.75, 0.40, 0.12), 40, 1.4), "karaff": ((0.85, 0.012, 0.05), 26, 1.34)}
dk = "vin" if p["shape"] == "vitt" else p["drinks"][0]
col, dens, ior = LIQ.get(dk, LIQ["vatten"])
if p["shape"] == "vitt": col, dens = (0.93, 0.80, 0.40), 8

def fill_y(frac):
    ys = [y for _, y in inner]; y0, y1 = ys[0], ys[-1]; N = 200; tot = 0; acc = []
    def r_at(y):
        for (r0, a0), (r1, a1) in zip(inner, inner[1:]):
            if a0 <= y <= a1: return r0 if a1 == a0 else r0 + (r1 - r0) * (y - a0) / (a1 - a0)
        return inner[-1][0]
    for i in range(N):
        y = y0 + (y1 - y0) * (i + .5) / N; tot += r_at(y) ** 2; acc.append(tot)
    goal = frac * tot; i = next((n for n, v in enumerate(acc) if v >= goal), N - 1)
    return y0 + (y1 - y0) * (i + 1) / N, r_at

POUR = {"vin": .33, "karaff": .55, "champagne": .7, "whisky": .25, "cocktail": .8, "vatten": .7, "kaffe": .75, "te": .75, "ol": .85, "dessert": .5}
yf, r_at = fill_y(POUR.get(dk, .6))
gap = 0.0003
liq_sec = [(0.0, inner[0][1] + gap)] + [(max(0, x - gap), y + gap) for x, y in inner if y < yf] + [(max(0, r_at(yf) - gap), yf), (0.0, yf)]
liq = lathe("dryck", liq_sec)
lm, ln, ll = mat("dryck")
lb = ln["Principled BSDF"]
lb.inputs["Transmission Weight"].default_value = 1.0; lb.inputs["Roughness"].default_value = 0.0; lb.inputs["IOR"].default_value = ior
lb.inputs["Base Color"].default_value = (1, 1, 1, 1)
va = ln.new("ShaderNodeVolumeAbsorption"); va.inputs["Color"].default_value = (*col, 1); va.inputs["Density"].default_value = dens
ll.new(va.outputs[0], ln["Material Output"].inputs["Volume"])
liq.data.materials.append(lm)

# Ett tomt glas till vänster och bakom, som på produktbilderna. Ger djup när man går runt.
twin = glass.copy(); twin.data = glass.data; bpy.context.collection.objects.link(twin)
off = max(R * 2.3, 0.07)
twin.location = (-off * 0.75, off * 0.85, 0)
glass.location = liq.location = (off * 0.25, -off * 0.2, 0)

# Sten: grov skiffer
bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=max(0.17, off * 2.2), depth=0.04, location=(0, 0, -0.02))
st = bpy.context.object; st.name = "sten"
bv = st.modifiers.new("bv", "BEVEL"); bv.width = 0.006; bv.segments = 3
rm = st.modifiers.new("rm", "REMESH"); rm.mode = "VOXEL"; rm.voxel_size = 0.0025
dis = st.modifiers.new("dis", "DISPLACE"); tx = bpy.data.textures.new("st", "CLOUDS"); tx.noise_scale = 0.03; tx.noise_depth = 4; dis.texture = tx; dis.strength = 0.005; dis.mid_level = 0.6
st.modifiers.new("sm", "SMOOTH").iterations = 2
sm, sn, sl = mat("sten"); sb = sn["Principled BSDF"]
noise = sn.new("ShaderNodeTexNoise"); noise.inputs["Scale"].default_value = 60; noise.inputs["Detail"].default_value = 12
ramp = sn.new("ShaderNodeValToRGB"); ramp.color_ramp.elements[0].color = (0.018, 0.016, 0.015, 1); ramp.color_ramp.elements[1].color = (0.07, 0.06, 0.052, 1)
sl.new(noise.outputs["Fac"], ramp.inputs["Fac"]); sl.new(ramp.outputs["Color"], sb.inputs["Base Color"])
bump = sn.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.35; sl.new(noise.outputs["Fac"], bump.inputs["Height"]); sl.new(bump.outputs["Normal"], sb.inputs["Normal"])
sb.inputs["Roughness"].default_value = 0.82; sb.inputs["Specular IOR Level"].default_value = 0.25
st.data.materials.append(sm)
for f in st.data.polygons: f.use_smooth = True

# Bakgrund: varm, rökig bärnstensglöd som i kvällsljusbilderna
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes["Background"]; bg.inputs["Color"].default_value = (0.09, 0.05, 0.028, 1); bg.inputs["Strength"].default_value = 0.8
bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=1.6, location=(0, 0, 0.3))
dome = bpy.context.object; dome.name = "kupol"
for f in dome.data.polygons: f.use_smooth = True
dm, dn, dl = mat("kupol"); em = dn.new("ShaderNodeEmission")
tc = dn.new("ShaderNodeTexCoord"); grad = dn.new("ShaderNodeTexGradient"); grad.gradient_type = "SPHERICAL"
mp = dn.new("ShaderNodeMapping"); mp.inputs["Location"].default_value = (0.0, 0.0, -0.25); mp.inputs["Scale"].default_value = (0.5, 0.5, 0.9)
smoke = dn.new("ShaderNodeTexNoise"); smoke.inputs["Scale"].default_value = 2.5; smoke.inputs["Detail"].default_value = 6
mix = dn.new("ShaderNodeMath"); mix.operation = "MULTIPLY"
cr = dn.new("ShaderNodeValToRGB"); cr.color_ramp.elements[0].color = (0.03, 0.016, 0.009, 1); cr.color_ramp.elements[1].position = 0.85; cr.color_ramp.elements[1].color = (0.55, 0.22, 0.07, 1)
dl.new(tc.outputs["Object"], mp.inputs["Vector"]); dl.new(mp.outputs["Vector"], grad.inputs["Vector"]); dl.new(tc.outputs["Object"], smoke.inputs["Vector"])
dl.new(grad.outputs["Fac"], mix.inputs[0]); dl.new(smoke.outputs["Fac"], mix.inputs[1]); dl.new(mix.outputs[0], cr.inputs["Fac"])
dl.new(cr.outputs["Color"], em.inputs["Color"]); em.inputs["Strength"].default_value = 0.8
dl.new(em.outputs[0], dn["Material Output"].inputs["Surface"])
dome.data.materials.append(dm)
dome.visible_shadow = False

# Ljus: mjuk huvudljuskälla, två smala ljuslister bakom för glasets kanter, ett svagt ovanljus
def area(name, loc, size, power, color=(1, 0.86, 0.7), shape="RECTANGLE", sy=None):
    l = bpy.data.lights.new(name, "AREA"); l.energy = power; l.color = color; l.shape = shape; l.size = size
    if sy: l.size_y = sy
    o = bpy.data.objects.new(name, l); sc.collection.objects.link(o); o.location = loc
    d = Vector((0, 0, H * 0.45)) - Vector(loc); o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    o.visible_camera = False; lights.append(o)
    return o
lights = []
area("nyckel", (-0.55, -0.45, 0.6), 0.7, 9)
area("list_v", (-0.42, 0.32, 0.18), 0.015, 0.8, (1, 0.8, 0.6), sy=0.6)
area("list_h", (0.42, 0.3, 0.18), 0.015, 1.4, (1, 0.72, 0.45), sy=0.6)
area("ovan", (0.0, 0.0, 0.9), 0.6, 2, (1, 0.9, 0.8))
area("lada", (0.55, -0.35, 0.3), 0.18, 5, (1, 0.88, 0.72), sy=0.9)

# Duk bakom glasen som följer kameran. Glöden står kvar bakom glasen (vinet lyser rubinrött),
# röken hämtar mönstret från rummet och glider förbi när man går runt.
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, 0))
duk = bpy.context.object; duk.name = "duk"; duk.scale = (2.2, 1.5, 1); duk.rotation_euler = (math.pi / 2, 0, 0)
km, kn, kl = mat("duk"); kn.remove(kn["Principled BSDF"]); ke = kn.new("ShaderNodeEmission")
ktc = kn.new("ShaderNodeTexCoord"); kg = kn.new("ShaderNodeTexGradient"); kg.gradient_type = "QUADRATIC_SPHERE"
kmp = kn.new("ShaderNodeMapping"); kmp.inputs["Location"].default_value = (-0.08, -0.12, 0); kmp.inputs["Scale"].default_value = (2.3, 2.6, 1)
ksm = kn.new("ShaderNodeTexNoise"); ksm.inputs["Scale"].default_value = 3.0; ksm.inputs["Detail"].default_value = 8; ksm.inputs["Roughness"].default_value = 0.6
ksr = kn.new("ShaderNodeMapRange"); ksr.inputs["From Min"].default_value = 0.35; ksr.inputs["From Max"].default_value = 0.7; ksr.inputs["To Min"].default_value = 0.3
kmul = kn.new("ShaderNodeMath"); kmul.operation = "MULTIPLY"
kcr = kn.new("ShaderNodeValToRGB"); kcr.color_ramp.elements[0].color = (0.01, 0.006, 0.004, 1)
kcr.color_ramp.elements[1].position = 0.95; kcr.color_ramp.elements[1].color = (0.6, 0.25, 0.08, 1)
ktc2 = kn.new("ShaderNodeTexCoord"); kl.new(ktc2.outputs["Object"], kmp.inputs["Vector"]); kl.new(kmp.outputs["Vector"], kg.inputs["Vector"])
kl.new(ktc.outputs["Object"], ksm.inputs["Vector"]); ktc.object = dome
kl.new(ksm.outputs["Fac"], ksr.inputs["Value"]); kl.new(kg.outputs["Fac"], kmul.inputs[0]); kl.new(ksr.outputs["Result"], kmul.inputs[1])
kl.new(kmul.outputs[0], kcr.inputs["Fac"]); kl.new(kcr.outputs["Color"], ke.inputs["Color"]); ke.inputs["Strength"].default_value = 1.0
kl.new(ke.outputs[0], kn["Material Output"].inputs["Surface"]); duk.data.materials.append(km); duk.visible_shadow = False

# Kamera i bana runt glasen
cam_d = bpy.data.cameras.new("cam"); cam_d.lens = 70; cam_d.dof.use_dof = True; cam_d.dof.aperture_fstop = 4
cam = bpy.data.objects.new("cam", cam_d); sc.collection.objects.link(cam); sc.camera = cam
pivot = bpy.data.objects.new("pivot", None); sc.collection.objects.link(pivot); pivot.location = (0, 0, H * 0.42)
# Avstånd så att det fyllda glaset tar ungefär 58 procent av bildens höjd (70 mm, 36 mm sensor på höjden).
# Låga breda glas begränsas av bredden (högst 55 procent av bildens bredd). Det tomma glaset bakom får gärna skäras av i kanten, som på ett foto.
dist = max(H / 0.58, 2 * R / 0.44) / (2 * math.tan(math.atan(18 / 70)))
cam.parent = pivot; cam.location = (0, -dist, dist * 0.2)
for o in lights: o.parent = pivot; o.location.z -= H * 0.42
duk.parent = pivot; duk.location = (0.06, dist * 0.9, 0.05); duk.scale = (dist * 2.2, dist * 1.8, 1)
tr = cam.constraints.new("TRACK_TO"); tr.target = pivot; tr.track_axis = "TRACK_NEGATIVE_Z"; tr.up_axis = "UP_Y"
cam_d.dof.focus_object = glass

out = a.out or os.path.join(ROOT, "media", "360", a.id)
os.makedirs(out, exist_ok=True)
frames = [a.only] if a.only >= 0 else range(a.frames)
for f in frames:
    pivot.rotation_euler = (0, 0, 2 * math.pi * f / a.frames)
    sc.render.filepath = os.path.join(out, f"{f:02d}.png")
    if a.only < 0 and not a.force and os.path.exists(sc.render.filepath): continue  # fortsätt där en avbruten körning slutade
    bpy.ops.render.render(write_still=True)
    print("klar", f, flush=True)
