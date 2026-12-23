import "frida-il2cpp-bridge";
import { ATLAS_B64, RECT } from "./fx_atlas";

/* ===== Efeitos do Flash na cidade =====
   Tudo num mesh só (uma textura-atlas com raios, rastro, brilho e faíscas), refeito a cada quadro
   em coordenadas do mundo, virado para a câmera.
   - brilho: faixa que segue o caminho por onde o boneco passou (some em ~1,4 s)
   - rastro: sua faixa de energia presa atrás do boneco, nunca passa do começo da reta atual
   - raios: nascem atrás do boneco, acendem rápido e somem devagar; dash forte = compridos e retos
   - faíscas: explosão de 16 quadros quando para de uma vez */

type V3 = [number, number, number];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const norm = (a: V3): V3 => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

function b64(s: string): Uint8Array {
    const t = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    const m = new Int16Array(256).fill(-1); for (let i = 0; i < 64; i++) m[t.charCodeAt(i)] = i;
    const out = new Uint8Array(Math.floor(s.length * 3 / 4)); let o = 0, buf = 0, bits = 0;
    for (let i = 0; i < s.length; i++) { const v = m[s.charCodeAt(i)]; if (v < 0) continue; buf = (buf << 6) | v; bits += 6; if (bits >= 8) { bits -= 8; out[o++] = (buf >> bits) & 255; } }
    return out.subarray(0, o);
}

export const FXCFG = { escala: 1.0, ligado: true };

const MAXV = 520, MAXT = 780;
let pronto = false, falhou = false, erros = 0;
let mesh: Il2Cpp.Object, aV: Il2Cpp.Array, aU: Il2Cpp.Array, aC: Il2Cpp.Array, aT: Il2Cpp.Array;
let log: (...a: any[]) => void = () => { };

type Ponto = { p: V3, t: number, f: number };
type Raio = { p: V3, d: V3, comp: number, alt: number, k: number, lado: number, t0: number, vida: number, flip: boolean };
type Estouro = { p: V3, t0: number, esc: number };
let pts: Ponto[] = [], raios: Raio[] = [], estouros: Estouro[] = [];
let ultimaPos: V3 | null = null, ultimoT = 0, segIni: V3 | null = null, segDir: V3 | null = null, velAnt = 0, proxRaio = 0;
let S = 1; // tamanho do boneco no mundo (altura)
let tremor = { flip: false, h: 1, a: 1, lado: 0 }, proxTremor = 0;
let forca = 0.6, medidoCh: Il2Cpp.Object | null = null;
export function setForca(f: number) { forca = Math.max(0.15, Math.min(1, f)); }

function dados(a: Il2Cpp.Array): NativePointer { return a.handle.add(0x20); }

export function iniciar(logf: (...a: any[]) => void) {
    log = logf;
    try {
        const core = Il2Cpp.domain.assembly("UnityEngine.CoreModule").image;
        const GameObject = core.class("UnityEngine.GameObject"), Mesh = core.class("UnityEngine.Mesh");
        const MeshFilter = core.class("UnityEngine.MeshFilter"), MeshRenderer = core.class("UnityEngine.MeshRenderer");
        const Material = core.class("UnityEngine.Material"), Shader = core.class("UnityEngine.Shader");
        const Texture2D = core.class("UnityEngine.Texture2D"), UObject = core.class("UnityEngine.Object");
        const IC = Il2Cpp.domain.assembly("UnityEngine.ImageConversionModule").image.class("UnityEngine.ImageConversion");

        // textura
        const png = b64(ATLAS_B64);
        const bytes = Il2Cpp.array(Il2Cpp.corlib.class("System.Byte"), png.length);
        dados(bytes).writeByteArray(png.slice().buffer as ArrayBuffer);
        const tex = Texture2D.alloc(); tex.method(".ctor", 2).invoke(2, 2);
        const ok = IC.method<boolean>("LoadImage", 2).invoke(tex, bytes);
        log("fx: textura carregada", ok, tex.method<number>("get_width").invoke(), "x", tex.method<number>("get_height").invoke());
        try { tex.method("set_wrapMode").invoke(1); } catch (e) { } // Clamp

        // shader aditivo (luz soma por cima do cenário)
        let sh: Il2Cpp.Object | null = null, nomeSh = "";
        for (const n of ["Legacy Shaders/Particles/Additive", "Particles/Additive", "Mobile/Particles/Additive", "Legacy Shaders/Particles/Alpha Blended", "Particles/Alpha Blended", "Sprites/Default", "Unlit/Transparent"]) {
            const s = Shader.method<Il2Cpp.Object>("Find").invoke(Il2Cpp.string(n));
            if (s && !s.isNull()) { sh = s; nomeSh = n; break; }
        }
        if (!sh) throw new Error("nenhum shader encontrado");
        log("fx: shader", nomeSh);
        const mat = Material.alloc(); mat.method(".ctor").overload("UnityEngine.Shader").invoke(sh);
        mat.method("set_mainTexture").invoke(tex);
        mat.method("set_renderQueue").invoke(3100);

        const go = GameObject.alloc(); go.method(".ctor").overload("System.String").invoke(Il2Cpp.string("TT2mod_FlashFX"));
        UObject.method("DontDestroyOnLoad").invoke(go);
        const mf = go.method<Il2Cpp.Object>("AddComponent", 1).invoke(MeshFilter.type.object);
        const mr = go.method<Il2Cpp.Object>("AddComponent", 1).invoke(MeshRenderer.type.object);
        mr.method("set_material").invoke(mat);
        try { mr.method("set_sortingOrder").invoke(500); } catch (e) { }
        mesh = Mesh.new(); mesh.method("MarkDynamic").invoke();
        mf.method("set_mesh").invoke(mesh);

        aV = Il2Cpp.array(core.class("UnityEngine.Vector3"), MAXV);
        aU = Il2Cpp.array(core.class("UnityEngine.Vector2"), MAXV);
        aC = Il2Cpp.array(core.class("UnityEngine.Color32"), MAXV);
        aT = Il2Cpp.array(Il2Cpp.corlib.class("System.Int32"), MAXT);
        for (const a of [aV, aU, aC, aT, bytes]) { try { (a as any).object.ref(true); } catch (e) { } }
        for (const o of [tex, mat, mesh, go]) { try { (o as any).ref(true); } catch (e) { } }
        pronto = true;
        log("fx: pronto");
    } catch (e) { falhou = true; log("fx: falhou ao iniciar", e); }
    return pronto;
}

function lerV3(v: any): V3 { return [v.field("x").value, v.field("y").value, v.field("z").value]; }

let camF: V3 = [0, 0, 1], camU: V3 = [0, 1, 0], camR: V3 = [1, 0, 0];
const Camera = () => Il2Cpp.domain.assembly("UnityEngine.CoreModule").image.class("UnityEngine.Camera");

export function medirBoneco(ch: Il2Cpp.Object) {
    try {
        const core = Il2Cpp.domain.assembly("UnityEngine.CoreModule").image;
        const Renderer = core.class("UnityEngine.Renderer"); const tipo = Renderer.type.object;
        let ymin = 1e9, ymax = -1e9, n = 0;
        const visitar = (t: Il2Cpp.Object, nivel: number) => {
            const r = t.method<Il2Cpp.Object>("GetComponent").overload("System.Type").invoke(tipo);
            if (r && !r.isNull()) {
                const b = r.method("get_bounds").invoke() as any;
                const c = lerV3(b.field("m_Center").value), e = lerV3(b.field("m_Extents").value);
                const lo = dot(sub(c, e), camU), hi = dot(add(c, e), camU);
                if (hi - lo > 0 && hi - lo < 1e4) { ymin = Math.min(ymin, lo); ymax = Math.max(ymax, hi); n++; }
            }
            if (nivel > 6) return;
            const k = t.method<number>("get_childCount").invoke();
            for (let i = 0; i < k; i++) visitar(t.method<Il2Cpp.Object>("GetChild").invoke(i), nivel + 1);
        };
        visitar(ch.method<Il2Cpp.Object>("get_transform").invoke(), 0);
        if (ymax > ymin) S = ymax - ymin;
        log("fx: altura do boneco no mundo", S.toFixed(3), "renderers", n);
    } catch (e) { log("fx: não consegui medir o boneco (usando 1)", e); }
}

const BATIDA = { seg: 50, some: 250 }; // ms: tempo no tamanho máximo e tempo para sumir
export function estouro() {
    if (!ultimaPos) return;
    estouros.push({ p: ultimaPos, t0: Date.now(), esc: 0.7 + forca * 0.4 });
}

function novoRaio(pos: V3, dirTras: V3, segLen: number) {
    const comp = Math.min(S * (1.0 + forca * 3.6) * (0.7 + Math.random() * 0.5), segLen);
    if (comp < S * 0.15) return;
    raios.push({ p: pos, d: dirTras, comp, alt: (0.55 - forca * 0.33) * (0.8 + Math.random() * 0.4), k: (Math.random() * 4) | 0,
        lado: (Math.random() + Math.random() - 1) * S * 0.24, t0: Date.now(), vida: 350 + Math.random() * 300, flip: Math.random() < 0.5 });
}

// chamado a cada quadro (LateUpdate do boneco)
export function quadro(ch: Il2Cpp.Object, ativo: boolean) {
    if (!pronto || falhou || !FXCFG.ligado) return;
    try {
        const agora = Date.now();
        const cam = Camera().method<Il2Cpp.Object>("get_main").invoke();
        if (cam && !cam.isNull()) {
            const tr = cam.method<Il2Cpp.Object>("get_transform").invoke();
            camF = lerV3(tr.method("get_forward").invoke()); camU = lerV3(tr.method("get_up").invoke()); camR = lerV3(tr.method("get_right").invoke());
        }
        if (!medidoCh || !medidoCh.equals(ch)) { medirBoneco(ch); medidoCh = ch; }
        const pos0 = lerV3(ch.method<Il2Cpp.Object>("get_transform").invoke().method("get_position").invoke());
        const pos = add(pos0, mul(camU, S * 0.22 * FXCFG.escala)); // meio do corpo
        const dt = ultimoT ? Math.max(1, agora - ultimoT) / 1000 : 0.016;
        const mov = ultimaPos ? sub(pos, ultimaPos) : [0, 0, 0] as V3;
        const vel = len(mov) / dt;
        const parado = vel < S * 0.3;

        if (ativo && !parado && ultimaPos) {
            const d = norm(mov);
            if (!segIni || !segDir || dot(d, segDir) < 0.82) { segIni = ultimaPos; segDir = d; } // virou: nova reta
            else segDir = norm(add(mul(segDir, 0.7), mul(d, 0.3)));
            pts.push({ p: pos, t: agora, f: 0.4 + forca * 0.6 });
            if (agora >= proxRaio) { novoRaio(pos, mul(segDir, -1), len(sub(pos, segIni))); proxRaio = agora + 90 - forca * 50; }
        }
        if (ativo && parado && velAnt > S * 3) estouro();
        if (parado || !ativo) { segIni = null; segDir = null; }
        velAnt = parado ? 0 : vel; ultimaPos = pos; ultimoT = agora;

        pts = pts.filter(p => agora - p.t < 1400);
        raios = raios.filter(r => agora - r.t0 < r.vida);
        estouros = estouros.filter(e => agora - e.t0 < BATIDA.seg + BATIDA.some);
        montar(agora, pos, ativo && !parado);
        erros = 0;
    } catch (e) {
        if (++erros <= 5) log("fx: erro no quadro", e);
        if (erros > 50) { falhou = true; log("fx: desligado depois de muitos erros"); }
    }
}

// ---- montagem do mesh ----
const V = new Float32Array(MAXV * 3), U = new Float32Array(MAXV * 2), C = new Uint8Array(MAXV * 4), T = new Int32Array(MAXT);
let nv = 0, nt = 0;
function vert(p: V3, u: number, v: number, a: number) {
    if (nv >= MAXV) return -1;
    V.set(p, nv * 3); U[nv * 2] = u; U[nv * 2 + 1] = v;
    const k = Math.max(0, Math.min(255, Math.round(a * 255))); C[nv * 4] = 255; C[nv * 4 + 1] = 255; C[nv * 4 + 2] = 255; C[nv * 4 + 3] = k;
    return nv++;
}
function tri(a: number, b: number, c: number) { if (nt + 3 > MAXT || a < 0 || b < 0 || c < 0) return; T[nt++] = a; T[nt++] = b; T[nt++] = c; }
function quad(o: V3, eixo: V3, lado: V3, r: number[], a: number, flipV = false) {
    // o = início, eixo = vetor do comprimento, lado = meia altura; r = [u0,v0,u1,v1]
    const v0 = flipV ? r[3] : r[1], v1 = flipV ? r[1] : r[3];
    const i0 = vert(sub(o, lado), r[0], v0, a), i1 = vert(add(o, lado), r[0], v1, a);
    const e = add(o, eixo);
    const i2 = vert(add(e, lado), r[2], v1, a), i3 = vert(sub(e, lado), r[2], v0, a);
    tri(i0, i1, i2); tri(i0, i2, i3);
}
function ladoDe(d: V3) { const s = cross(d, camF); return len(s) < 1e-4 ? camR : norm(s); }

function montar(agora: number, pos: V3, correndo: boolean) {
    nv = 0; nt = 0; const E = FXCFG.escala;
    // brilho do caminho: afina e some nas duas pontas (sem corte reto junto do boneco)
    if (pts.length >= 2) {
        const r = RECT.brilho, um = (r[0] + r[2]) / 2; let ant = -1, antB = -1;
        const dCab: number[] = new Array(pts.length); dCab[pts.length - 1] = 0;
        for (let i = pts.length - 2; i >= 0; i--) dCab[i] = dCab[i + 1] + len(sub(pts[i + 1].p, pts[i].p));
        const total = dCab[0], pontaCab = S * 0.12, pontaCauda = S * 1.2;
        const suave = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
        for (let i = 0; i < pts.length; i++) {
            const a = pts[Math.max(0, i - 1)].p, b = pts[Math.min(pts.length - 1, i + 1)].p;
            const s = ladoDe(norm(sub(b, a)));
            const idade = (agora - pts[i].t) / 1400;
            const ponta = suave(dCab[i] / pontaCab) * suave((total - dCab[i]) / pontaCauda);
            const al = Math.max(0, 1 - idade) * pts[i].f * ponta;
            const w = S * 0.14 * E * (0.6 + 0.6 * pts[i].f) * (0.5 + 0.5 * (1 - idade)) * (0.85 + 0.15 * ponta);
            const i0 = vert(sub(pts[i].p, mul(s, w)), um, r[1], al), i1 = vert(add(pts[i].p, mul(s, w)), um, r[3], al);
            if (ant >= 0) { tri(ant, antB, i1); tri(ant, i1, i0); }
            ant = i0; antB = i1;
        }
    }
    // rastro preso no boneco: tremula (vira, muda de altura e brilho) e começa sumido junto do corpo
    if (correndo && segIni && segDir) {
        const r = RECT.rastro; const segLen = len(sub(pos, segIni));
        const L = Math.min(segLen, S * (1.6 + forca * 3.2) * E);
        if (L > S * 0.1) {
            if (agora >= proxTremor) { tremor = { flip: Math.random() < 0.5, h: 0.8 + Math.random() * 0.4, a: 0.75 + Math.random() * 0.25, lado: (Math.random() - 0.5) * S * 0.08 }; proxTremor = agora + 55 + Math.random() * 40; }
            const h = Math.min(L * 0.07, S * 0.33) * tremor.h * E;
            const s = ladoDe(segDir), meio = mul(s, h), base = add(pos, mul(s, tremor.lado));
            const a = (0.55 + 0.45 * forca) * tremor.a, k = 0.3;
            const v0 = tremor.flip ? r[3] : r[1], v1 = tremor.flip ? r[1] : r[3], uk = r[0] + (r[2] - r[0]) * k;
            const pk = add(base, mul(segDir, -L * k)), pe = add(base, mul(segDir, -L));
            // trecho 1: do corpo até 30% (aparece aos poucos)
            const i0 = vert(sub(base, meio), r[0], v0, 0), i1 = vert(add(base, meio), r[0], v1, 0);
            const i2 = vert(add(pk, meio), uk, v1, a), i3 = vert(sub(pk, meio), uk, v0, a);
            tri(i0, i1, i2); tri(i0, i2, i3);
            // trecho 2: até o fim (a própria imagem já some)
            const i4 = vert(add(pe, meio), r[2], v1, a), i5 = vert(sub(pe, meio), r[2], v0, a);
            tri(i3, i2, i4); tri(i3, i4, i5);
        }
    }
    // raios
    for (const ra of raios) {
        const vida = (agora - ra.t0) / ra.vida;
        const al = (vida < 0.15 ? vida / 0.15 : Math.pow(1 - (vida - 0.15) / 0.85, 1.6)) * (0.75 + Math.random() * 0.25);
        const s = ladoDe(ra.d), r = RECT["raio" + ra.k];
        const h = ra.comp * (80 / 640) * ra.alt * 2.2 * 0.5;
        quad(add(ra.p, mul(s, ra.lado)), mul(ra.d, ra.comp), mul(s, h), r, al, ra.flip);
    }
    // faíscas
    for (const e of estouros) {
        // pancada: já nasce no quadro mais forte (7), segura um instante e some recolhendo
        const dtE = agora - e.t0, kE = Math.max(0, Math.min(1, (dtE - BATIDA.seg) / BATIDA.some));
        const q = dtE < BATIDA.seg ? 7 : Math.min(15, 8 + Math.floor(kE * 8));
        const r = RECT.faiscas, cw = (r[2] - r[0]) / 4, chh = (r[3] - r[1]) / 4;
        const fr = [r[0] + (q % 4) * cw, r[3] - ((q >> 2) + 1) * chh, r[0] + (q % 4 + 1) * cw, r[3] - (q >> 2) * chh];
        const s = S * 0.38 * e.esc * E * (1.12 - 0.3 * kE);
        quad(sub(e.p, mul(camR, s)), mul(camR, 2 * s), mul(camU, s), fr, 1);
    }
    // vértices sobrando ficam no mesmo ponto, invisíveis; triângulos sobrando = 0,0,0
    for (let i = nv; i < MAXV; i++) { V[i * 3] = pos[0]; V[i * 3 + 1] = pos[1]; V[i * 3 + 2] = pos[2]; C[i * 4 + 3] = 0; }
    T.fill(0, nt);
    dados(aV).writeByteArray(V.buffer as ArrayBuffer); dados(aU).writeByteArray(U.buffer as ArrayBuffer);
    dados(aC).writeByteArray(C.buffer as ArrayBuffer); dados(aT).writeByteArray(T.buffer as ArrayBuffer);
    mesh.method("set_vertices").invoke(aV); mesh.method("set_uv").invoke(aU);
    mesh.method("set_colors32").invoke(aC); mesh.method("set_triangles").invoke(aT);
    mesh.method("RecalculateBounds").invoke();
}

export function limpar() { pts = []; raios = []; estouros = []; ultimaPos = null; segIni = null; segDir = null; velAnt = 0; }
