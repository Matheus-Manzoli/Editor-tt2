import "frida-il2cpp-bridge";
import { ATLAS, Q } from "./mago_atlas";

/* ===== Solano, o Relojoeiro (personagem original) =====
   Botões na lateral da cidade. O sol liga/desliga o personagem.
   Esfera: aperta e toca no alvo. Apaga prédios e NPCs do caminho e liga as ruas pelo buraco.
   Voo: segura o dedo para onde quer ir; aperta de novo para pousar na rua mais próxima.
   Teleporte: aperta e toca no lugar. Domínio: congela NPCs em volta e borra o cenário.
   Nada vai para o save: desligar o personagem (ou trocar de cena) reconstrói tudo. */

export const MCFG = { ligado: true, lado: "direita", raio: 1.0, velocidadeVoo: 8, alturaVoo: 3.2, segundosDominio: 9, desfoque: true };

type V3 = [number, number, number];
type O = Il2Cpp.Object;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const lim = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const suave = (x: number) => { x = lim(x, 0, 1); return x * x * (3 - 2 * x); };
const dxz = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[2] - b[2]);
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

let log: (...a: any[]) => void = () => { };
let core: Il2Cpp.Image, asm: Il2Cpp.Image, V3c: Il2Cpp.Class, UObj: Il2Cpp.Class, InputC: Il2Cpp.Class, CameraC: Il2Cpp.Class;
const v3 = (p: V3) => { const m = Memory.alloc(12); m.writeFloat(p[0]); m.add(4).writeFloat(p[1]); m.add(8).writeFloat(p[2]); return new Il2Cpp.ValueType(m, V3c.type); };
const rd = (v: any): V3 => { const h = v.handle as NativePointer; return [h.readFloat(), h.add(4).readFloat(), h.add(8).readFloat()]; };
const nulo = (o: any) => !o || o.isNull();
// objeto da Unity ainda existe? (mexer num objeto destruído derruba o jogo)
const vivo = (o: any) => { try { return !nulo(o) && !(o.field("m_CachedPtr").value as NativePointer).isNull(); } catch (e) { return false; } };
const tr = (o: O) => o.method<O>("get_transform").invoke();
const pos = (o: O) => rd(tr(o).method("get_position").invoke());
const go = (o: O) => o.method<O>("get_gameObject").invoke();
const nome = (o: O) => { try { return o.method<Il2Cpp.String>("get_name").invoke().content || ""; } catch (e) { return ""; } };
const alca = (o: any) => { try { return (o.object || o).ref(false); } catch (e) { return null; } };
function achar(c: Il2Cpp.Class): { lista: O[], h: any } {
    const a = UObj.method<any>("FindObjectsOfType", 1).invoke(c.type.object) as Il2Cpp.Array<O>;
    const h = alca(a), lista: O[] = [];
    for (let i = 0; i < a.length; i++) { const o = a.get(i); if (vivo(o)) lista.push(o); }
    return { lista, h };
}
function percorrer(t: O, f: (t: O) => void, nivel = 0) {
    f(t); if (nivel > 7) return;
    const n = t.method<number>("get_childCount").invoke();
    for (let i = 0; i < n; i++) percorrer(t.method<O>("GetChild").invoke(i), f, nivel + 1);
}

// ---------- malha com atlas ----------
class Malha {
    V: Float32Array; U: Float32Array; C: Uint8Array; T: Int32Array; n = 0;
    aV: any; aU: any; aC: any; aT: any; mesh!: O; obj!: O;
    constructor(public q: number, mat: O, nomeObj: string, ordem: number, camada: number) {
        this.V = new Float32Array(q * 12); this.U = new Float32Array(q * 8); this.C = new Uint8Array(q * 16); this.T = new Int32Array(q * 6);
        for (let i = 0; i < q; i++) this.T.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
        const MF = core.class("UnityEngine.MeshFilter"), MR = core.class("UnityEngine.MeshRenderer");
        this.obj = core.class("UnityEngine.GameObject").alloc(); this.obj.method(".ctor").overload("System.String").invoke(Il2Cpp.string(nomeObj));
        this.obj.method("set_layer").invoke(camada);
        const mf = this.obj.method<O>("AddComponent", 1).invoke(MF.type.object), mr = this.obj.method<O>("AddComponent", 1).invoke(MR.type.object);
        mr.method("set_material").invoke(mat); mr.method("set_sortingOrder").invoke(ordem);
        this.mesh = core.class("UnityEngine.Mesh").new(); this.mesh.method("MarkDynamic").invoke(); mf.method("set_mesh").invoke(this.mesh);
        this.aV = Il2Cpp.array(V3c, q * 4); this.aU = Il2Cpp.array(core.class("UnityEngine.Vector2"), q * 4);
        this.aC = Il2Cpp.array(core.class("UnityEngine.Color32"), q * 4); this.aT = Il2Cpp.array(Il2Cpp.corlib.class("System.Int32"), q * 6);
        this.aT.handle.add(0x20).writeByteArray(this.T.buffer as ArrayBuffer);
        for (const o of [this.obj, this.mesh, this.aV, this.aU, this.aC, this.aT]) guardados.push(alca(o));
    }
    // cantos: baixo-esq, cima-esq, cima-dir, baixo-dir
    quad(a: V3, b: V3, c: V3, d: V3, r: number[], alfa: number, cor: V3 = [1, 1, 1]) {
        if (this.n >= this.q || alfa <= 0.003) return;
        const i = this.n++;
        this.V.set([...a, ...b, ...c, ...d], i * 12);
        this.U.set([r[0], r[1], r[0], r[3], r[2], r[3], r[2], r[1]], i * 8);
        const k = [cor[0] * 255, cor[1] * 255, cor[2] * 255, lim(alfa, 0, 1) * 255];
        for (let j = 0; j < 4; j++) this.C.set(k, i * 16 + j * 4);
    }
    // quadro virado para a câmera
    face(p: V3, w: number, h: number, r: number[], alfa: number, giro = 0, flip = false, cor?: V3) {
        const c = Math.cos(giro), s = Math.sin(giro);
        const x = mul(add(mul(camR, c), mul(camU, s)), w / 2), y = mul(add(mul(camU, c), mul(camR, -s)), h / 2);
        const q = flip ? [r[2], r[1], r[0], r[3]] : r;
        this.quad(sub(sub(p, x), y), add(sub(p, x), y), add(add(p, x), y), sub(add(p, x), y), q, alfa, cor);
    }
    // quadro deitado no chão
    chao(p: V3, w: number, h: number, r: number[], alfa: number, giro = 0) {
        const c = Math.cos(giro), s = Math.sin(giro), x: V3 = [c * w / 2, 0, s * w / 2], y: V3 = [-s * h / 2, 0, c * h / 2];
        this.quad(sub(sub(p, x), y), add(sub(p, x), y), add(add(p, x), y), sub(add(p, x), y), r, alfa);
    }
    faixa(a: V3, b: V3, larg: number, r: number[], alfa: number) {
        const d = sub(b, a), n: V3 = [d[1] * camF[2] - d[2] * camF[1], d[2] * camF[0] - d[0] * camF[2], d[0] * camF[1] - d[1] * camF[0]];
        const l = Math.hypot(...n) || 1, s = mul(n, larg / 2 / l);
        this.quad(sub(a, s), add(a, s), add(b, s), sub(b, s), r, alfa);
    }
    enviar(ref: V3) {
        const n = this.n;
        for (let i = n * 4; i < this.q * 4; i++) this.V.set(ref, i * 3); // sobra: triângulos vazios
        this.aV.handle.add(0x20).writeByteArray(this.V.buffer); this.aU.handle.add(0x20).writeByteArray(this.U.buffer); this.aC.handle.add(0x20).writeByteArray(this.C.buffer);
        const m = this.mesh;
        m.method("set_vertices").invoke(this.aV); m.method("set_uv").invoke(this.aU); m.method("set_colors32").invoke(this.aC); m.method("set_triangles").invoke(this.aT);
        m.method("RecalculateBounds").invoke(); this.n = 0;
    }
}

// ---------- estado ----------
const guardados: any[] = [];
let iniciado = false, falhou = false, erros = 0;
let mundo: Malha, hud: Malha, borrao: Malha | null = null, camBorrao: O | null = null, rt: O | null = null;
let camF: V3 = [0, 0, 1], camU: V3 = [0, 1, 0], camR: V3 = [1, 0, 0], camP: V3 = [0, 0, 0];
let ativo = false, heroi: O | null = null, ctrl: O | null = null;
let S = 1, pe = 0, chaoY = 0;
let refsCena: any[] = [];
type Nó = { o: O, p: V3 };
let nos: Nó[] = [];
type Alvo = { o: O, c: V3, e: V3, n: string, morto: boolean };
let alvos: Alvo[] = [], fila: O[] = [], ignorar = new Set<string>();
let camadas: { g: O, l: number }[] = [];
let mira: "" | "esfera" | "tp" = "", voando = false, pousando: { de: V3, t0: number, no: Nó } | null = null, altura = 0, pv: V3 = [0, 0, 0];
let ultT = 0, posAnt: V3 | null = null, flip = false, andando = false, magiaAte = 0;
let segurando = false, consumido = false, bloqueioAte = 0;
type Esfera = { p: V3, d: V3, de: V3, no: Nó, inicio: O | null, total: number, feito: number, y0: number, npcs: { o: O, p: V3 }[], mortos: number, predios: number, marca: number };
let esfera: Esfera | null = null, recarga = 0;
let npcsMortos: O[] = [], ligacoes: [O, O][] = [];
type Part = { p: V3, v: V3, t0: number, vida: number, tam: number, r: string, cor?: V3, g: number, giro: number };
let parts: Part[] = [], entulho: { p: V3, t: number, r: string, giro: number }[] = [], crateras: V3[] = [];
let aneis: { p: V3, t0: number, max: number, chao: boolean }[] = [];
let dominio: { p: V3, t0: number, fim: number, r: number, anim: { o: O, m: string, v: number }[] } | null = null;

export const estaAtivo = () => ativo;
export function bloqueia() { return ativo && (voando || !!pousando || mira !== "") || Date.now() < bloqueioAte; }

export function iniciar(logf: (...a: any[]) => void) {
    log = logf;
    core = Il2Cpp.domain.assembly("UnityEngine.CoreModule").image; asm = Il2Cpp.domain.assembly("Assembly-CSharp").image;
    V3c = core.class("UnityEngine.Vector3"); UObj = core.class("UnityEngine.Object"); InputC = core.class("UnityEngine.Input"); CameraC = core.class("UnityEngine.Camera");
}

function decod(s: string): ArrayBuffer {
    const t = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/", m = new Int16Array(128).fill(-1);
    for (let i = 0; i < 64; i++) m[t.charCodeAt(i)] = i;
    const lim2 = s.replace(/=+$/, "").length, out = new Uint8Array(Math.floor(lim2 * 3 / 4)); let o = 0, b = 0, n = 0;
    for (let i = 0; i < lim2; i++) { b = (b << 6 | m[s.charCodeAt(i)]) & 0xffffff; n += 6; if (n >= 8) { n -= 8; out[o++] = b >> n & 255; } }
    return out.buffer as ArrayBuffer;
}

let shader: O;
function material(tex: O, fila: number) {
    const m = core.class("UnityEngine.Material").alloc(); m.method(".ctor").overload("UnityEngine.Shader").invoke(shader);
    m.method("set_mainTexture").invoke(tex); m.method("set_renderQueue").invoke(fila); guardados.push(alca(m)); return m;
}
let camadaFx = 0;
function montarRecursos(cam: O) {
    const png = decod(ATLAS), bytes = Il2Cpp.array(Il2Cpp.corlib.class("System.Byte"), png.byteLength) as any;
    guardados.push(alca(bytes)); bytes.handle.add(0x20).writeByteArray(png);
    const tex = core.class("UnityEngine.Texture2D").alloc(); tex.method(".ctor", 2).invoke(2, 2); guardados.push(alca(tex));
    const ok = Il2Cpp.domain.assembly("UnityEngine.ImageConversionModule").image.class("UnityEngine.ImageConversion").method<boolean>("LoadImage", 2).invoke(tex, bytes);
    let qual = "";
    for (const n of ["tk2d/BlendVertexColor", "Sprites/Default", "Legacy Shaders/Particles/Alpha Blended", "Particles/Alpha Blended", "Mobile/Particles/Alpha Blended"]) {
        const s = core.class("UnityEngine.Shader").method<O>("Find").invoke(Il2Cpp.string(n)); if (!nulo(s)) { shader = s; qual = n; break; }
    }
    if (!qual) throw new Error("nenhum shader com transparência");
    guardados.push(alca(shader));
    const masc = cam.method<number>("get_cullingMask").invoke();
    camadaFx = masc & 2 ? 1 : 0;
    mundo = new Malha(520, material(tex, 3100), "TT2mod_Solano", 510, camadaFx);
    hud = new Malha(12, material(tex, 3200), "TT2mod_SolanoHud", 900, camadaFx);
    for (const m of [mundo, hud]) UObj.method("DontDestroyOnLoad").invoke(m.obj);
    log("solano: pronto. textura", ok, "shader", qual, "camadas da câmera 0x" + (masc >>> 0).toString(16));
}

function lerCamera(): O | null {
    const cam = CameraC.method<O>("get_main").invoke(); if (!vivo(cam)) return null;
    const t = tr(cam);
    camF = rd(t.method("get_forward").invoke()); camU = rd(t.method("get_up").invoke()); camR = rd(t.method("get_right").invoke()); camP = rd(t.method("get_position").invoke());
    return cam;
}
const vpMundo = (cam: O, u: number, v: number, d: number) => rd(cam.method("ViewportToWorldPoint", 1).invoke(v3([u, v, d])));
function noChao(cam: O, u: number, v: number): V3 | null {
    const a = vpMundo(cam, u, v, 5), b = vpMundo(cam, u, v, 10), d = sub(b, a);
    if (Math.abs(d[1]) < 1e-5) return null;
    const k = (chaoY - a[1]) / d[1], p = add(a, mul(d, k));
    if (dot(sub(p, camP), camF) <= 0) return null; // tocou no céu
    return p;
}

// ---------- ligar / desligar ----------
function medir(ch: O) {
    const RT = core.class("UnityEngine.MeshRenderer").type.object; let lo = 1e9, hi = -1e9;
    percorrer(tr(ch), t => {
        const r = t.method<O>("GetComponent").overload("System.Type").invoke(RT); if (nulo(r)) return;
        const b = (r.method("get_bounds").invoke() as any).handle as NativePointer;
        const f = [0, 1, 2, 3, 4, 5].map(i => b.add(i * 4).readFloat()), c: V3 = [f[0], f[1], f[2]], e = Math.abs(camU[0]) * f[3] + Math.abs(camU[1]) * f[4] + Math.abs(camU[2]) * f[5];
        if (e > 0 && e < 1e3) { lo = Math.min(lo, dot(c, camU) - e); hi = Math.max(hi, dot(c, camU) + e); }
    });
    if (hi > lo) { S = hi - lo; pe = lo - dot(pos(ch), camU); }
    log("solano: altura do boneco", S.toFixed(3), "pé", pe.toFixed(3));
}
function esconder(ch: O, cam: O) {
    const masc = cam.method<number>("get_cullingMask").invoke(); let livre = -1;
    for (let i = 31; i >= 8; i--) if (!(masc & (1 << i))) { livre = i; break; }
    if (livre < 0) { log("solano: sem camada livre, o Titã fica visível"); return; }
    percorrer(tr(ch), t => { const g = go(t); ignorar.add(t.handle.toString()); refsCena.push(alca(g)); camadas.push({ g, l: g.method<number>("get_layer").invoke() }); g.method("set_layer").invoke(livre); });
}
function ligar(ch: O, cam: O) {
    const p = pos(ch); chaoY = p[1]; ativo = true; medir(ch); esconder(ch, cam);
    ctrl = ch.method<O>("get_cityController").invoke();
    const a = achar(asm.class("PathNode")); refsCena.push(a.h);
    nos = a.lista.filter(o => o.method<boolean>("get_isActive").invoke() && !o.field<boolean>("loadScene").value).map(o => ({ o, p: pos(o) }));
    const b = achar(core.class("UnityEngine.Renderer")); refsCena.push(b.h); fila = b.lista; alvos = [];
    anel(p, S * 1.6); poeira(p, 14);
    log("solano: ligado. ruas", nos.length, "renderers", fila.length, "chão y", chaoY.toFixed(2));
}
function indexar(q: number) {
    while (q-- > 0 && fila.length) {
        const o = fila.pop()!; if (!vivo(o)) continue;
        try {
            if (!o.method<boolean>("get_enabled").invoke() || ignorar.has(tr(o).handle.toString())) continue;
            const h = (o.method("get_bounds").invoke() as any).handle as NativePointer, f = [0, 1, 2, 3, 4, 5].map(i => h.add(i * 4).readFloat());
            const n = nome(o), tam = Math.max(f[3], f[5]) * 2;
            if (f[4] * 2 < S * 0.5 || tam < S * 0.15) continue; // chão, ruas, pinturas
            if (/ground|terrain|road|street|sidewalk|sky|ocean|water|cloud|TT2mod|icon|landmark|waypoint|collision/i.test(n)) continue;
            if (tam > S * 26) { log("solano: grande demais, não destrói:", n, (tam / S).toFixed(1)); continue; }
            alvos.push({ o, c: [f[0], f[1], f[2]], e: [f[3], f[4], f[5]], n, morto: false });
        } catch (e) { log("solano: índice", e); }
        if (!fila.length) log("solano: dá para destruir", alvos.length, "objetos");
    }
}
function reconstruir() {
    for (const a of alvos) if (a.morto && vivo(a.o)) a.o.method("set_enabled").invoke(true);
    for (const n of npcsMortos) if (vivo(n)) n.method("SetActive").invoke(true);
    for (const [a, b] of ligacoes) if (vivo(a) && vivo(b)) { a.method("RemoveConnectedNode").invoke(b); b.method("RemoveConnectedNode").invoke(a); }
}
function esquecer() {
    for (const h of refsCena) try { h && h.free(); } catch (e) { }
    refsCena = []; nos = []; alvos = []; fila = []; ignorar.clear(); camadas = []; npcsMortos = []; ligacoes = [];
    mira = ""; voando = false; pousando = null; altura = 0; esfera = null; parts = []; entulho = []; crateras = []; aneis = []; dominio = null; posAnt = null; ativo = false; ctrl = null;
}
function desligar(ch: O) {
    fimDominio();
    if (voando || pousando) { const n = noPerto(pos(ch)); if (n) irPara(ch, n); }
    for (const c of camadas) if (vivo(c.g)) c.g.method("set_layer").invoke(c.l);
    reconstruir(); esquecer(); log("solano: desligado, cidade reconstruída");
}
// troca de cena: os objetos antigos já não valem
export function cenaNova() { try { fimDominio(); } catch (e) { } esquecer(); heroi = null; }

// ---------- movimento ----------
function noPerto(p: V3, longeDe?: V3, minimo = 0): Nó | null {
    let m: Nó | null = null, d = 1e9;
    for (const n of nos) { if (!vivo(n.o) || (longeDe && dxz(n.p, longeDe) < minimo)) continue; const k = dxz(n.p, p); if (k < d) { d = k; m = n; } }
    return m;
}
function parar(ch: O) { if (ch.method<boolean>("get_IsMoving").invoke()) ch.method("StopMove").invoke(false, false); }
function irPara(ch: O, n: Nó) { parar(ch); ch.method("SetPosition").invoke(n.o); ch.method("UpdateCurrentNode").invoke(n.o); chaoY = pos(ch)[1]; }
function porEm(ch: O, p: V3) { tr(ch).method("set_position").invoke(v3(p)); }

function teleportar(ch: O, alvo: V3) {
    const de = pos(ch); anel(de, S * 1.5); poeira(de, 12);
    if (voando) { pv = limitar([alvo[0], 0, alvo[2]]); porEm(ch, [pv[0], chaoY + altura, pv[2]]); }
    else { const n = noPerto(alvo); if (!n) return; irPara(ch, n); }
    const pa = pos(ch); anel(pa, S * 2); poeira(pa, 18); posAnt = pa; magiaAte = Date.now() + 350;
    log("solano: teleporte", de.map(x => x.toFixed(1)), "->", pa.map(x => x.toFixed(1)));
}
function limitar(p: V3): V3 {
    if (!nos.length) return p; let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const n of nos) { a = Math.min(a, n.p[0]); b = Math.max(b, n.p[0]); c = Math.min(c, n.p[2]); d = Math.max(d, n.p[2]); }
    const m = S * 4; return [lim(p[0], a - m, b + m), p[1], lim(p[2], c - m, d + m)];
}
function voar(ch: O) {
    if (pousando) return;
    if (!voando) { parar(ch); const p = pos(ch); chaoY = p[1]; pv = p; altura = 0; voando = true; anel(p, S * 1.8); poeira(p, 16); log("solano: voo"); }
    else { const n = noPerto(pv); if (!n) return; voando = false; pousando = { de: pos(ch), t0: Date.now(), no: n }; }
}

// ---------- esfera ----------
function disparar(ch: O, alvo: V3) {
    const de = pos(ch), no = noPerto(alvo, de, S * 1.5); if (!no) return;
    if (!voando) parar(ch);
    indexar(1e9); // garante a lista completa
    const npcs: { o: O, p: V3 }[] = [];
    for (const c of ["CityNPC", "CityEntityNPC"]) {
        const a = achar(asm.class(c)); refsCena.push(a.h);
        for (const o of a.lista) npcs.push({ o: go(o), p: pos(o) });
    }
    const d = sub(no.p, de); d[1] = 0; const total = Math.hypot(d[0], d[2]) || 1;
    esfera = { p: de, d: mul(d, 1 / total), de, no, inicio: voando ? null : ch.method<O>("get_CurrentNode").invoke(), total, feito: 0, y0: de[1] - chaoY, npcs, mortos: 0, predios: 0, marca: 0 };
    flip = dot(d, camR) < 0; magiaAte = Date.now() + 700; recarga = Date.now() + 1200; tremer(0.12); anel(de, S * 1.4);
}
const raioEsfera = () => S * 0.95 * MCFG.raio;
function andarEsfera(dt: number) {
    const e = esfera!; const R = raioEsfera(); let falta = Math.min(e.total - e.feito, S * 13 * dt);
    while (falta > 1e-6) {
        const passo = Math.min(falta, R * 0.6); falta -= passo; e.feito += passo;
        const k = e.feito / e.total; e.p = add(e.de, mul(e.d, e.feito)); e.p[1] = chaoY + e.y0 * (1 - suave(k)) + R * 0.75;
        for (const a of alvos) {
            if (a.morto || Math.hypot(Math.max(Math.abs(e.p[0] - a.c[0]) - a.e[0], 0), Math.max(Math.abs(e.p[2] - a.c[2]) - a.e[2], 0)) > R) continue;
            a.morto = true; if (!vivo(a.o)) continue;
            a.o.method("set_enabled").invoke(false); e.predios++;
            const m: V3 = [lim(e.p[0], a.c[0] - a.e[0], a.c[0] + a.e[0]), chaoY, lim(e.p[2], a.c[2] - a.e[2], a.c[2] + a.e[2])];
            poeira(m, 7, true); if (a.e[1] > S * 0.8) tremer(0.1);
            for (let i = 0; i < 3 && entulho.length < 70; i++) { const l = Math.random() < 0.5 ? -1 : 1, q = rnd(R * 0.7, R * 1.5) * l; entulho.push({ p: [m[0] - e.d[2] * q, chaoY, m[2] + e.d[0] * q], t: S * rnd(0.3, 0.65), r: "pedra" + (Math.random() * 3 | 0), giro: rnd(-0.4, 0.4) }); }
        }
        for (const n of e.npcs) {
            if (!n.o || dxz(n.p, e.p) > R * 1.05) continue;
            if (vivo(n.o)) { n.o.method("SetActive").invoke(false); refsCena.push(alca(n.o)); npcsMortos.push(n.o); e.mortos++; poeira(n.p, 14); }
            n.p = [1e9, 0, 1e9];
        }
        if (e.feito > e.marca) { e.marca = e.feito + R * 1.1; if (crateras.length < 60) crateras.push([e.p[0], chaoY + S * 0.02, e.p[2]]); }
    }
    parts.push({ p: add(e.p, [rnd(-R, R) * 0.4, rnd(-R, R) * 0.4, rnd(-R, R) * 0.4]), v: [0, S * 0.5, 0], t0: Date.now(), vida: 420, tam: R * 0.8, r: "brilho", cor: [0.3, 1, 0.5], g: 0, giro: 0 });
    if (e.feito >= e.total - 1e-4) {
        anel(e.p, S * 3.2); anel([e.p[0], chaoY + S * 0.05, e.p[2]], S * 4, true); poeira(e.p, 26, true); tremer(0.25);
        const abriu = abrirCaminho(e); log(`solano: esfera fez ${(e.total / S).toFixed(1)} alturas, ${e.predios} objetos, ${e.mortos} NPCs, ${abriu} ligações novas`); esfera = null;
    }
}
// liga os nós de rua que ficaram dentro do buraco: o próprio jogo passa a andar por ali
function abrirCaminho(e: Esfera) {
    if (nulo(e.inicio) || !vivo(e.inicio)) { const n = noPerto(e.de); if (!n || dxz(n.p, e.de) > S * 3) return 0; e.inicio = n.o; }
    const R = raioEsfera(), meio = nos.map(n => { const v = sub(n.p, e.de), t = v[0] * e.d[0] + v[2] * e.d[2]; return { n, t, l: Math.abs(v[0] * e.d[2] - v[2] * e.d[0]) }; })
        .filter(x => x.l < R && x.t > S * 0.3 && x.t < e.total - S * 0.3 && vivo(x.n.o)).sort((a, b) => a.t - b.t).map(x => x.n.o);
    const cadeia = [e.inicio!, ...meio, e.no.o].filter((o, i, a) => i === 0 || !o.equals(a[i - 1])); let q = 0;
    for (let i = 1; i < cadeia.length; i++) {
        const a = cadeia[i - 1], b = cadeia[i]; if (!vivo(a) || !vivo(b)) continue;
        const ab = a.method<boolean>("IsNodeConnectedOrBackup").invoke(b), ba = b.method<boolean>("IsNodeConnectedOrBackup").invoke(a);
        if (ab || ba) continue;
        a.method("AddConnectedNode").overload("PathNode").invoke(b);
        if (!b.method<boolean>("IsNodeConnectedOrBackup").invoke(a)) b.method("AddConnectedNode").overload("PathNode").invoke(a);
        ligacoes.push([a, b]); q++;
    }
    return q;
}

// ---------- domínio ----------
function abrirDominio(ch: O) {
    if (dominio) return;
    const p = pos(ch), c: V3 = [p[0], chaoY, p[2]], r = S * 7, anim: { o: O, m: string, v: number }[] = [];
    const AE = asm.class("AEController").type.object; let AN: O | null = null;
    try { AN = Il2Cpp.domain.assembly("UnityEngine.AnimationModule").image.class("UnityEngine.Animator").type.object; } catch (e) { }
    let q = 0;
    for (const cl of ["CityNPC", "CityEntityNPC"]) {
        const a = achar(asm.class(cl)); refsCena.push(a.h);
        for (const n of a.lista) {
            if (dxz(pos(n), c) > r) continue; q++;
            percorrer(tr(n), t => {
                for (const [tipo, m] of [[AE, "timeScale"], [AN, "speed"]] as [O | null, string][]) {
                    if (!tipo) continue; const k = t.method<O>("GetComponent").overload("System.Type").invoke(tipo);
                    if (nulo(k) || !k.class.tryMethod("set_" + m) || !k.class.tryMethod("get_" + m)) continue;
                    if (anim.some(x => x.o.equals(k))) continue;
                    refsCena.push(alca(k)); anim.push({ o: k, m, v: k.method<number>("get_" + m).invoke() }); k.method("set_" + m).invoke(0.001);
                }
            });
        }
    }
    const t0 = Date.now(); dominio = { p: c, t0, fim: t0 + MCFG.segundosDominio * 1000, r, anim };
    magiaAte = t0 + 900; tremer(0.4); anel(c, r * 2.2, true); anel(p, S * 5);
    log("solano: domínio aberto,", q, "NPCs congelados");
    if (MCFG.desfoque) try { ligarBorrao(); } catch (e) { log("solano: sem desfoque", e); soltarBorrao(); }
}
function fimDominio() {
    if (!dominio) return; const d = dominio; dominio = null;
    for (const a of d.anim) if (vivo(a.o)) a.o.method("set_" + a.m).invoke(a.v);
    soltarBorrao(); log("solano: domínio fechado");
}
// segunda câmera desenha a cidade numa textura pequena; esticada na tela, fica borrada
const NX = 12, NY = 7;
function ligarBorrao() {
    const cam = lerCamera(); if (!cam) return;
    if (!rt || !vivo(rt)) {
        const w = cam.method<number>("get_pixelWidth").invoke(), h = cam.method<number>("get_pixelHeight").invoke();
        rt = core.class("UnityEngine.RenderTexture").alloc(); rt.method(".ctor").overload("System.Int32", "System.Int32", "System.Int32").invoke(144, Math.max(48, Math.round(144 * h / w)), 16); guardados.push(alca(rt));
        UObj.method("DontDestroyOnLoad").invoke(rt);
    }
    if (!borrao || !vivo(borrao.obj)) borrao = new Malha(NX * NY * 3, material(rt, 3050), "TT2mod_Borrao", 400, camadaFx);
    const g = core.class("UnityEngine.GameObject").alloc(); g.method(".ctor").overload("System.String").invoke(Il2Cpp.string("TT2mod_CamBorrao"));
    camBorrao = g.method<O>("AddComponent", 1).invoke(CameraC.type.object); refsCena.push(alca(camBorrao)); refsCena.push(alca(g));
    borrao.obj.method("SetActive").invoke(true);
}
function soltarBorrao() {
    if (borrao && vivo(borrao.obj)) borrao.obj.method("SetActive").invoke(false);
    if (camBorrao && vivo(camBorrao)) { camBorrao.method("set_targetTexture").invoke(NULL as any); go(camBorrao).method("SetActive").invoke(false); }
    camBorrao = null;
}
function quadroBorrao(cam: O, forca: number, t: number) {
    if (!borrao || !camBorrao || !vivo(camBorrao) || !rt) return;
    camBorrao.method("CopyFrom").invoke(cam); camBorrao.method("set_targetTexture").invoke(rt); camBorrao.method("set_depth").invoke(-60);
    camBorrao.method("set_cullingMask").invoke(cam.method<number>("get_cullingMask").invoke() & ~(camadaFx ? 2 : 0));
    const tc = tr(camBorrao), d = cam.method<number>("get_nearClipPlane").invoke() * 1.6 + 0.02;
    tc.method("set_position").invoke(v3(camP));
    const o = vpMundo(cam, 0, 0, d), X = sub(vpMundo(cam, 1, 0, d), o), Y = sub(vpMundo(cam, 0, 1, d), o);
    const P = (i: number, j: number) => add(o, add(mul(X, i / NX), mul(Y, j / NY)));
    for (let k = 0; k < 3; k++) {
        const w = 0.006 + k * 0.004, on = (i: number, j: number) => [lim(i / NX + Math.sin(t * 2.6 + j * 1.3 + k * 2.1) * w * forca, 0, 1), lim(j / NY + Math.cos(t * 2.1 + i * 1.1 + k * 2.1) * w * forca, 0, 1)];
        for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) {
            const n = borrao.n; borrao.quad(P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), [0, 0, 1, 1], [0.8, 0.5, 0.35][k] * forca, [0.62, 0.92, 0.74]);
            if (borrao.n > n) borrao.U.set([...on(i, j), ...on(i, j + 1), ...on(i + 1, j + 1), ...on(i + 1, j)], n * 8);
        }
    }
    borrao.enviar(o);
}

// ---------- enfeites ----------
function anel(p: V3, max: number, chao = false) { aneis.push({ p: chao ? p : add(p, mul(camU, pe + S * 0.5)), t0: Date.now(), max, chao }); }
function poeira(p: V3, n: number, pedra = false) {
    for (let i = 0; i < n && parts.length < 170; i++) {
        const a = Math.random() * 6.283, v = rnd(0.8, 3.2) * S, ped = pedra && i % 2 === 0;
        parts.push({ p: add(p, [0, S * 0.3, 0]), v: [Math.cos(a) * v, rnd(1.5, 4.5) * S, Math.sin(a) * v], t0: Date.now(), vida: rnd(450, 950), tam: S * (ped ? rnd(0.15, 0.35) : rnd(0.2, 0.6)), r: ped ? "pedra" + i % 3 : "brilho", cor: ped ? undefined : pedra ? [0.75, 0.75, 0.72] : [0.35, 1, 0.55], g: ped ? 9 * S : 3 * S, giro: rnd(-6, 6) });
    }
}
function tremer(f: number) {
    try {
        const c = asm.class("CameraShake").method<O>("get_instance").invoke(); if (!vivo(c)) return;
        c.method("SetPositionIntensity").overload("System.Single", "System.Single", "System.Single").invoke(f * S, f * S, 0);
    } catch (e) { }
}

// ---------- botões ----------
const BOT: [string, string][] = [["i_modo", "modo"], ["i_esfera", "esfera"], ["i_voo", "voo"], ["i_tp", "tp"], ["i_dominio", "dominio"]];
const TAM = 0.115; // altura do botão em fração da tela
function centro(i: number, asp: number): [number, number] { const x = (TAM * 0.68) / asp; return [MCFG.lado === "esquerda" ? x : 1 - x, 0.74 - i * TAM * 1.1]; }
function apertar(b: string, ch: O, cam: O) {
    if (b === "modo") { ativo ? desligar(ch) : ligar(ch, cam); return; }
    if (b === "voo") { mira = ""; voar(ch); }
    else if (b === "dominio") { mira = ""; abrirDominio(ch); }
    else if (b === "esfera") { if (!esfera && Date.now() > recarga) mira = mira === "esfera" ? "" : "esfera"; }
    else if (b === "tp") { if (!pousando) mira = mira === "tp" ? "" : "tp"; }
}
let dedo: [number, number] | null = null;
function entrada(ch: O, cam: O, asp: number) {
    const baixo = InputC.method<boolean>("GetMouseButton").invoke(0), agora = Date.now(); dedo = null;
    if (!baixo) { if (segurando && consumido) bloqueioAte = agora + 350; segurando = consumido = false; return; }
    const m = rd(InputC.method("get_mousePosition").invoke()), v = rd(cam.method("ScreenToViewportPoint").invoke(v3(m)));
    if (!segurando) {
        segurando = true;
        for (let i = 0; i < (ativo ? BOT.length : 1); i++) { const c = centro(i, asp); if (Math.hypot((v[0] - c[0]) * asp, v[1] - c[1]) < TAM * 0.55) { consumido = true; bloqueioAte = agora + 700; apertar(BOT[i][1], ch, cam); return; } }
        if (mira) {
            consumido = true; const p = noChao(cam, v[0], v[1]), qual = mira; mira = ""; bloqueioAte = agora + 700;
            if (p) { chaoMira = p; miraAte = agora + 500; qual === "esfera" ? disparar(ch, p) : teleportar(ch, p); }
            return;
        }
    }
    if (consumido) bloqueioAte = agora + 350; else dedo = [v[0], v[1]];
}
let chaoMira: V3 | null = null, miraAte = 0;

// ---------- quadro ----------
export function quadro(ch: O) {
    if (!MCFG.ligado || falhou) return;
    try {
        const cam = lerCamera(); if (!cam) return;
        if (!iniciado) { montarRecursos(cam); iniciado = true; }
        if (!heroi || !heroi.equals(ch)) heroi = ch;
        const agora = Date.now(), dt = ultT ? lim((agora - ultT) / 1000, 0.001, 0.08) : 0.016; ultT = agora;
        const pode = ch.method<boolean>("get_AllowInput").invoke();
        const d = cam.method<number>("get_nearClipPlane").invoke() * 1.3 + 0.015;
        const o = vpMundo(cam, 0, 0, d), X = sub(vpMundo(cam, 1, 0, d), o), Y = sub(vpMundo(cam, 0, 1, d), o), asp = Math.hypot(...X) / Math.hypot(...Y);
        if (pode) entrada(ch, cam, asp); else { dedo = null; mira = ""; }
        if (ativo) {
            indexar(25);
            if (voando) {
                altura += (S * MCFG.alturaVoo - altura) * Math.min(1, dt * 4);
                if (dedo) { const q = noChao(cam, dedo[0], dedo[1]); if (q) { const v = sub(q, pv), l = Math.hypot(v[0], v[2]); if (l > S * 0.4) pv = limitar(add(pv, mul([v[0] / l, 0, v[2] / l], Math.min(l, S * MCFG.velocidadeVoo * dt)))); } }
                porEm(ch, [pv[0], chaoY + altura + Math.sin(agora / 380) * S * 0.12, pv[2]]);
            } else if (pousando) {
                const k = suave((agora - pousando.t0) / 550), a = pousando.de, b = pousando.no.p;
                porEm(ch, [a[0] + (b[0] - a[0]) * k, a[1] + (chaoY - a[1]) * k, a[2] + (b[2] - a[2]) * k]);
                if (k >= 1) { const n = pousando.no; pousando = null; irPara(ch, n); anel(pos(ch), S * 1.6); poeira(pos(ch), 10, true); log("solano: pousou"); }
            }
            if (esfera) andarEsfera(dt);
            if (dominio && agora > dominio.fim) fimDominio();
            const p = pos(ch), mv = posAnt ? sub(p, posAnt) : [0, 0, 0] as V3, h = Math.hypot(mv[0], mv[2]) / dt;
            andando = h > S * 0.25; const lado = dot(mv, camR); if (Math.abs(lado) > S * 0.2 * dt) flip = lado < 0; posAnt = p;
            if (!voando && !pousando) chaoY = p[1];
            desenhar(agora, p);
            if (dominio) quadroBorrao(cam, suave((agora - dominio.t0) / 350) * suave((dominio.fim - agora) / 600), agora / 1000);
        }
        mundo.enviar(camP);
        if (pode) for (let i = 0; i < (ativo ? BOT.length : 1); i++) {
            const c = centro(i, asp), id = BOT[i][1], lig = id === mira || id === "voo" && voando || id === "dominio" && !!dominio, esp = id === "esfera" && (agora < recarga || !!esfera);
            const w = TAM * (lig ? 0.56 + Math.sin(agora / 110) * 0.03 : 0.5), cp = add(o, add(mul(X, c[0]), mul(Y, c[1])));
            const x = mul(X, w / asp), y = mul(Y, w);
            hud.quad(sub(sub(cp, x), y), add(sub(cp, x), y), add(add(cp, x), y), sub(add(cp, x), y), Q[BOT[i][0]], esp ? 0.35 : i === 0 && !ativo ? 0.7 : 0.95, lig ? [1, 1, 0.75] : [1, 1, 1]);
        }
        hud.enviar(o); erros = 0;
    } catch (e) { if (++erros <= 5) log("solano: erro no quadro", e, (e as any).stack || ""); if (erros > 40) { falhou = true; log("solano: desligado depois de muitos erros"); } }
}

function desenhar(agora: number, p: V3) {
    const M = mundo, t = agora / 1000;
    for (const c of crateras) M.chao(c, raioEsfera() * 2.6, raioEsfera() * 2.6, Q.cratera, 0.9);
    if (dominio) {
        const a = suave((agora - dominio.t0) / 450), f = suave((dominio.fim - agora) / 600) * a, r = dominio.r * a, c = add(dominio.p, [0, S * 0.04, 0]);
        M.chao(c, r * 2, r * 2, Q.mostrador, f, t * 0.12);
        for (const [v, k] of [[1.1, 0.8], [-0.25, 0.55]]) { const g = t * v; M.chao(add(c, [Math.cos(g) * r * k / 2, S * 0.03, Math.sin(g) * r * k / 2]), r * k, S * 0.7, Q.ponteiro, f, g); }
        for (let i = 0; i < 12; i++) for (let j = 0; j < 7; j++) { // meridianos
            const g = i * Math.PI / 6 + t * 0.2, P = (k: number): V3 => { const b = k / 7 * Math.PI / 2; return add(dominio!.p, [Math.cos(g) * Math.cos(b) * r, Math.sin(b) * r * 0.75, Math.sin(g) * Math.cos(b) * r]); };
            M.faixa(P(j), P(j + 1), S * 0.28, Q.faixa, f * (0.45 + 0.3 * Math.sin(t * 5 + j - i)));
        }
        if (Math.random() < 0.5 && parts.length < 170) { const g = Math.random() * 6.283, q = Math.sqrt(Math.random()) * r; parts.push({ p: add(dominio.p, [Math.cos(g) * q, 0, Math.sin(g) * q]), v: [0, S * rnd(0.6, 1.6), 0], t0: agora, vida: 1300, tam: S * 0.22, r: "brilho", cor: [0.95, 0.85, 0.45], g: 0, giro: 0 }); }
    }
    for (const e of entulho) M.face(add(e.p, mul(camU, e.t * 0.35)), e.t, e.t, Q[e.r], 1, e.giro);
    if (voando || pousando) M.chao([p[0], chaoY + S * 0.05, p[2]], S * 0.9, S * 0.9, Q.cratera, 0.45);
    if (agora < miraAte && chaoMira) M.chao(add(chaoMira, [0, S * 0.06, 0]), S * 1.6, S * 1.6, Q.mira, (miraAte - agora) / 500, t * 3);
    // personagem: célula 256x320, pé em y=304
    const pose = agora < magiaAte ? "magia" : voando || pousando ? "voo" : andando && (agora / 130 | 0) % 2 ? "b" : "a";
    const alt = S * 1.2, bal = pose === "a" && !andando ? Math.sin(t * 2.4) * 0.012 : 0, h = alt * (1 + bal);
    M.face(add(p, mul(camU, pe + h * (0.5 - 16 / 320))), alt * 0.8, h, Q["b_" + pose], 1, voando && andando ? (flip ? 0.16 : -0.16) : 0, flip);
    parts = parts.filter(q => agora - q.t0 < q.vida);
    for (const q of parts) {
        const s = (agora - q.t0) / 1000, k = (agora - q.t0) / q.vida, c: V3 = [q.p[0] + q.v[0] * s, Math.max(chaoY, q.p[1] + q.v[1] * s - q.g * s * s / 2), q.p[2] + q.v[2] * s];
        M.face(c, q.tam, q.tam, Q[q.r], 1 - k * k, q.giro * s, false, q.cor);
    }
    if (esfera) { const R = raioEsfera() * (1 + Math.sin(t * 22) * 0.05), k = Math.min(1, esfera.feito / (S * 1.2)); M.face(esfera.p, R * 3.4 * k, R * 3.4 * k, Q.esfera, 1, t * 5); M.face(esfera.p, R * 2.9 * k, R * 2.9 * k, Q.anel, 0.7, 0); }
    aneis = aneis.filter(a => agora - a.t0 < 520);
    for (const a of aneis) { const k = (agora - a.t0) / 520, w = a.max * (1 - (1 - k) ** 3); a.chao ? M.chao(a.p, w, w, Q.anel, 1 - k) : M.face(a.p, w, w, Q.anel, 1 - k); }
}
