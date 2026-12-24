import "frida-il2cpp-bridge";
import * as FX from "./fx";
declare const console: { log(...a: any[]): void };

/* ===== TT2 mod: Flash (v4) =====
   2 deslizes rápidos na mesma direção = liga o modo Flash (bem mais rápido).
   Com ele ligado, cada deslize continua no modo rápido, para qualquer lado.
   Tocar na tela (andar por toque) volta para a velocidade normal. */

const CFG = {
    janelaMs: 600,      // tempo máximo entre os 2 deslizes
    mesmoDeslizeMs: 80, // o jogo chama Move 2 vezes por deslize (~1 ms): conta como um só
    tolAngulo: 40,      // graus de tolerância para "mesma direção"
    velocidade: 5.25,   // multiplicador no modo Flash (3,5 da v1 + 50%)
    animacao: 2.2,      // pernas mais rápidas no modo Flash
};

let logFile: File | null = null;
function log(...a: any[]) {
    const s = new Date().toISOString().slice(11, 23) + " " + a.join(" ");
    console.log("[TT2mod] " + s);
    try { if (logFile) { logFile.write(s + "\n"); logFile.flush(); } } catch (e) { }
}

function angDiff(a: number, b: number) { const d = Math.abs(((a - b) % 360 + 540) % 360 - 180); return d; }

function getAt(col: any, i: number): any {
    if (col instanceof Il2Cpp.Array) return col.get(i);
    return (col as Il2Cpp.Object).method("get_Item").invoke(i);
}
function count(col: any): number {
    if (col instanceof Il2Cpp.Array) return col.length;
    return (col as Il2Cpp.Object).method<number>("get_Count").invoke();
}

Il2Cpp.perform(() => {
    try { logFile = new File(Il2Cpp.application.dataPath + "/tt2mod.log", "a"); } catch (e) { }
    log("===== mod Flash v6.0 (efeitos) + Arena v1 + Chip v1 + Chat v1 carregado. Unity", Il2Cpp.unityVersion, "log em", Il2Cpp.application.dataPath);

    const img = Il2Cpp.domain.assembly("Assembly-CSharp").image;
    const CityCharacter = img.class("CityCharacter");
    const CityController = img.class("CityController");

    let ultimo = 0, ultimoAng = 0, flashOn = false, velNormal = 0, fxOk = false, medido: Il2Cpp.Object | null = null;
    const forcaDe = (ms: number) => Math.max(0.3, Math.min(1, 1 - (ms - 80) / 520));
    let rastro: Il2Cpp.Object | null = null, chAtual: Il2Cpp.Object | null = null;

    function setRastro(ch: Il2Cpp.Object, ligado: boolean) {
        try {
            if (!rastro) { const v = ch.field("flashSaleParticle").value as Il2Cpp.Object; if (v && !v.isNull()) rastro = v; }
            if (!rastro) return;
            const k = rastro.class.name;
            if (k === "GameObject") rastro.method("SetActive").invoke(ligado);
            else if (k === "ParticleSystem") rastro.method(ligado ? "Play" : "Stop").invoke();
            else rastro.method<Il2Cpp.Object>("get_gameObject").invoke().method("SetActive").invoke(ligado);
        } catch (e) { log("rastro erro", e); }
    }
    // Não usa SetMoveSpeed (ele mata o movimento atual e o boneco trava): muda o campo moveSpeed,
    // que vale para os próximos trechos, e acelera o trecho atual pelo timeScale do tween.
    function acelerarTweens(ch: Il2Cpp.Object, escala: number) {
        for (const f of ["moveTween", "moveTween2"]) {
            try {
                const t = ch.field(f).value as Il2Cpp.Object;
                if (t && !t.isNull()) t.field("timeScale").value = escala;
            } catch (e) { log("tween", f, e); }
        }
    }
    let animOrig: number | null = null;
    function velAnimacao(ch: Il2Cpp.Object, rapido: boolean) {
        try {
            const an = ch.field("animator").value as Il2Cpp.Object;
            if (!an || an.isNull()) return;
            const setT = an.class.tryMethod("set_timeScale") ? "timeScale" : an.class.tryMethod("set_speed") ? "speed" : "";
            if (!setT) { log("animação: não sei acelerar", an.class.name); return; }
            if (rapido) {
                if (animOrig === null) animOrig = an.method<number>("get_" + setT).invoke();
                an.method("set_" + setT).invoke((animOrig || 1) * CFG.animacao);
            } else if (animOrig !== null) { an.method("set_" + setT).invoke(animOrig); animOrig = null; }
        } catch (e) { log("animação erro", e); }
    }
    function ligar(ch: Il2Cpp.Object) {
        if (flashOn && chAtual && chAtual.equals(ch)) return;
        velNormal = ch.field<number>("baseMoveSpeed").value || ch.field<number>("moveSpeed").value;
        flashOn = true; chAtual = ch;
        ch.field("moveSpeed").value = velNormal * CFG.velocidade;
        acelerarTweens(ch, CFG.velocidade);
        velAnimacao(ch, true);
        if (!fxOk) setRastro(ch, true);
        log(`Flash ligado (vel ${velNormal.toFixed(2)} -> ${(velNormal * CFG.velocidade).toFixed(2)})`);
    }
    function desligar(motivo: string) {
        if (!flashOn) return;
        flashOn = false;
        if (fxOk && motivo.startsWith("toque")) FX.estouro();
        try { if (chAtual) { chAtual.field("moveSpeed").value = velNormal; acelerarTweens(chAtual, 1); velAnimacao(chAtual, false); setRastro(chAtual, false); } } catch (e) { log("desligar erro", e); }
        log("Flash desligado: " + motivo);
    }

    let ultimaChamada = 0;
    function estado(ch: Il2Cpp.Object) {
        try {
            const mv = ch.method<boolean>("get_IsMoving").invoke();
            const t = ch.field("moveTween").value as Il2Cpp.Object;
            const ts = t && !t.isNull() ? t.field<number>("timeScale").value.toFixed(2) : "-";
            return `movendo=${mv} vel=${ch.field<number>("moveSpeed").value.toFixed(2)} base=${ch.field<number>("baseMoveSpeed").value.toFixed(2)} tween.ts=${ts}`;
        } catch (e) { return "estado? " + e; }
    }
    CityCharacter.method("Move").implementation = function (this: Il2Cpp.Object, ang: number, doDeslize: boolean) {
        if (doDeslize) {
            const agora = Date.now();
            const novoDeslize = agora - ultimaChamada > CFG.mesmoDeslizeMs;
            ultimaChamada = agora;
            if (novoDeslize) {
                log(`deslize ang ${ang.toFixed(0)} (desde o anterior ${agora - ultimo} ms) flash=${flashOn} ${estado(this)}`);
                if (!flashOn && agora - ultimo < CFG.janelaMs && angDiff(ang, ultimoAng) < CFG.tolAngulo) {
                    FX.setForca(forcaDe(agora - ultimo));
                    try { ligar(this); log("depois de ligar: " + estado(this)); } catch (e) { log("ligar erro", e); }
                } else if (flashOn) {
                    if (agora - ultimo < CFG.janelaMs) FX.setForca(forcaDe(agora - ultimo));
                    try { const alvo = velNormal * CFG.velocidade; if (Math.abs(this.field<number>("moveSpeed").value - alvo) > 0.01) { this.field("moveSpeed").value = alvo; log("velocidade reposta"); } } catch (e) { log("repor erro", e); }
                }
                ultimo = agora; ultimoAng = ang;
            }
        }
        const r = this.method("Move").invoke(ang, doDeslize);
        if (flashOn && doDeslize) { acelerarTweens(this, CFG.velocidade); velAnimacao(this, true); }
        return r;
    };

    // andar por toque = volta ao normal
    // (ignora toques logo depois de um deslize, caso o jogo conte o fim do deslize como toque)
    const tocou = (m: string) => { if (Date.now() - ultimo > 350) desligar(m); };
    CityCharacter.method("MoveToTappedPoint").implementation = function (this: Il2Cpp.Object, p: any) {
        tocou("toque para andar");
        return this.method("MoveToTappedPoint").invoke(p);
    };
    CityController.method("HandleSingleTap").implementation = function (this: Il2Cpp.Object, p: any) {
        tocou("toque na tela");
        return this.method("HandleSingleTap").invoke(p);
    };
    // personagem novo (troca de cena) começa no normal
    CityCharacter.method("Start").implementation = function (this: Il2Cpp.Object) {
        flashOn = false; rastro = null; chAtual = null; FX.limpar();
        return this.method("Start").invoke();
    };


    // ===== Batalhas: música e cenário =====
    // Arquivo opcional /storage/emulated/0/Android/data/com.turner.ttgfigures2/files/tt2mod_config.json
    //   {"musica": "nbts" | "original", "cenario": "aleatorio" | "nbts"}
    // Padrão: música "A Noite Vai Brilhar" em todos os cenários, cenário aleatório.
    const ARQ_CFG = "/storage/emulated/0/Android/data/com.turner.ttgfigures2/files/tt2mod_config.json";
    const ARENA = { musica: "nbts", cenario: "aleatorio" } as { musica: string, cenario: string };
    const ARENA_FX = { efeitos: true };
    const CARGA = { animacao: 3, cidadeDireto: false, turbo: true };
    try {
        const IOFile = Il2Cpp.corlib.class("System.IO.File");
        if (IOFile.method<boolean>("Exists").invoke(Il2Cpp.string(ARQ_CFG))) {
            const txt = IOFile.method<Il2Cpp.String>("ReadAllText", 1).invoke(Il2Cpp.string(ARQ_CFG)).content || "";
            const j = JSON.parse(txt);
            if (typeof j.musica === "string") ARENA.musica = j.musica.toLowerCase();
            if (typeof j.cenario === "string") ARENA.cenario = j.cenario.toLowerCase();
            if (j.efeitos === false) ARENA_FX.efeitos = false;
            if (typeof j.tamanhoEfeitos === "number") FX.FXCFG.escala = j.tamanhoEfeitos;
            if (j.carregamento && typeof j.carregamento === "object") Object.assign(CARGA, j.carregamento);
            log("config lida:", JSON.stringify(ARENA));
        } else log("sem tt2mod_config.json; padrão:", JSON.stringify(ARENA));
    } catch (e) { log("config erro (usando padrão)", e); }
    try {
        const BAD = img.class("BattleArenaDatabase");
        const MUSICA_NBTS = "Audio/Music/music_nbts";
        const NBTS_UID = 4;
        const ajustar = (arena: Il2Cpp.Object | null, de: string) => {
            if (!arena || arena.isNull()) return;
            try {
                const nome = arena.field<Il2Cpp.String>("_arenaName").value.content;
                if (ARENA.musica === "nbts") {
                    arena.field("_battleThemePath").value = Il2Cpp.string(MUSICA_NBTS);
                    arena.field("_overrideResultsMusic").value = true;
                }
                log("batalha:", de, "→", nome, "| música:", arena.field<Il2Cpp.String>("_battleThemePath").value.content);
            } catch (e) { log("ajustar arena erro", e); }
        };
        BAD.method("GetRandomArena").implementation = function (this: Il2Cpp.Object) {
            let r: Il2Cpp.Object;
            if (ARENA.cenario === "nbts") r = this.method<Il2Cpp.Object>("GetArenaByUID").invoke(NBTS_UID);
            else r = this.method<Il2Cpp.Object>("GetRandomArena").invoke();
            ajustar(r, "aleatória");
            return r;
        };
        BAD.method("GetArenaByUID").implementation = function (this: Il2Cpp.Object, uid: number) {
            const r = this.method<Il2Cpp.Object>("GetArenaByUID").invoke(uid);
            ajustar(r, "uid " + uid);
            return r;
        };
        log("ganchos de batalha prontos: GetRandomArena, GetArenaByUID");
    } catch (e) { log("ganchos de batalha erro", e); }


    // ===== Chip de resistência a paralisia: 50% → 100% =====
    try {
        const Slot = img.class("CharacterModChipSlot");
        const meio = (v: number) => Math.abs(v - 0.5) < 0.001;
        Slot.method("ProcessStunResistanceChanceEffect").implementation = function (this: Il2Cpp.Object, ef: Il2Cpp.Object, reverso: boolean, args: any) {
            try {
                const p = ef.field<number>("probability").value, fv = ef.field<number>("floatValue").value, iv = ef.field<number>("intValue").value;
                log("chip paralisia: antes probability", p, "floatValue", fv, "intValue", iv, "reverso", reverso);
                if (meio(p)) ef.field("probability").value = 1.0;
                if (meio(fv)) ef.field("floatValue").value = 1.0;
                if (Math.abs(fv - 50) < 0.001) ef.field("floatValue").value = 100.0;
                if (iv === 50) ef.field("intValue").value = 100;
            } catch (e) { log("chip paralisia: erro ao ler efeito", e); }
            const r = this.method("ProcessStunResistanceChanceEffect").invoke(ef, reverso, args);
            try {
                const ch = this.field<Il2Cpp.Object>("_character").value;
                let v = ch.method<number>("get_stunResistanceChance").invoke();
                if (v < 0) { ch.method("set_stunResistanceChance").invoke(0); v = 0; }
                log("chip paralisia: resistência do boneco agora", v);
            } catch (e) { }
            return r;
        };
        log("gancho do chip de paralisia pronto");
    } catch (e) { log("gancho do chip erro", e); }


    // ===== Telas de carregamento =====
    // 1) Abertura: o jogo pede a skin padrão (a do Robin); se o save já tem um Titã, usa a tela dele.
    // 2) Animação da tela mais rápida (CARGA.animacao) e carregamento com prioridade alta.
    // 3) Opcional, desligado: cidade para cidade sem a tela (fica preta; modo que o próprio jogo usa antes das batalhas).
    // tt2mod_config.json: "carregamento": {"animacao": 3, "cidadeDireto": false, "turbo": true}
    try {
        const SU = img.tryClass("SaveUtility") || Il2Cpp.domain.assembly("Assembly-CSharp-firstpass").image.class("SaveUtility");
        const temSkin = SU.method<boolean>("HasKey", 1);
        const LSC = img.class("LoadingScreenCover");
        const icall = (n: string, r: any, a: any[]) => { const h = Il2Cpp.exports.resolveInternalCall(Memory.allocUtf8String(n)); return h.isNull() ? null : new NativeFunction(h, r, a) as any; };
        const ajustes = [["UnityEngine.Application::", "backgroundLoadingPriority", 4], ["UnityEngine.QualitySettings::", "asyncUploadTimeSlice", 12]]
            .map(([c, n, v]) => ({ n, v, get: icall(`${c}get_${n}`, "int", []), set: icall(`${c}set_${n}`, "void", ["int"]), antes: null as number | null }));
        const turbo = (liga: boolean) => {
            if (!CARGA.turbo) return;
            for (const a of ajustes) try {
                if (!a.get || !a.set) continue;
                if (liga) { if (a.antes === null) a.antes = a.get(); a.set(a.v); }
                else if (a.antes !== null) { a.set(a.antes); a.antes = null; }
            } catch (e) { log("carregamento: turbo", a.n, e); }
        };
        const texto = (s: any) => { try { return s && !s.isNull() ? s.content || "" : ""; } catch (e) { return ""; } };
        const cidade = (n: string) => /^City_/i.test(n);
        let t0 = 0, rota = "";
        LSC.method("LoadScene").implementation = function (this: any, cena: any, mostrar: boolean, anterior: any, padrao: boolean, espera: any) {
            let p = padrao, m = mostrar;
            try {
                if (p && temSkin.invoke(Il2Cpp.string("GAME_SKIN_NAME"))) p = false;
                const de = texto(LSC.method("get_prevScene").invoke()), para = texto(cena);
                if (m && CARGA.cidadeDireto && cidade(de) && cidade(para) && (!espera || espera.isNull())) m = false;
                t0 = Date.now(); rota = `${de || "?"} -> ${para}${m ? "" : " (sem tela)"}`;
                turbo(true);
            } catch (e) { log("carregamento erro", e); }
            return LSC.method("LoadScene").invoke(cena, m, anterior, p, espera);
        } as any;
        LSC.method("Start").implementation = function (this: any) {
            try { const an = this.field("animator").value; if (an && !an.isNull() && CARGA.animacao > 0) an.method("set_speed").invoke(CARGA.animacao); } catch (e) { log("carregamento: animação", e); }
            return this.method("Start").invoke();
        } as any;
        LSC.method("OnDestroy").implementation = function (this: any) {
            try { turbo(false); if (t0) log(`carregamento: ${rota} levou ${((Date.now() - t0) / 1000).toFixed(1)} s`); t0 = 0; } catch (e) { }
            return this.method("OnDestroy").invoke();
        } as any;
        log("ganchos de carregamento prontos", ajustes.map(a => `${a.n}=${a.get ? a.get() : "?"}`).join(" "), JSON.stringify(CARGA));
    } catch (e) { log("ganchos de carregamento erro", e); }

    // ===== efeitos do Flash (raios, rastro, faíscas) =====
    try {
        // A Unity só deixa criar textura/mesh na thread principal: inicia no primeiro LateUpdate do boneco.
        let fxTentou = false;
        CityCharacter.method("LateUpdate").implementation = function (this: Il2Cpp.Object) {
            const r = this.method("LateUpdate").invoke();
            if (!fxTentou && ARENA_FX.efeitos) { fxTentou = true; fxOk = FX.iniciar(log); log("efeitos:", fxOk ? "ligados" : "desligados (usando o rastro antigo do jogo)"); }
            if (fxOk && chAtual && this.equals(chAtual)) FX.quadro(this, flashOn);
            return r;
        };
        log("efeitos: vão iniciar no primeiro quadro da cidade");
    } catch (e) { log("efeitos erro", e); }

    // ===== Online: chat dos amigos (pedidos de amizade, convites de batalha, status online) =====
    // Bug do jogo: TT2NetChat só olha se o ChatClient EXISTE, não se está conectado. Quando a conexão cai
    // (app em segundo plano, troca de rede, voltar para a tela de título) ele nunca reconecta, e os pedidos
    // e o status "online" somem até fechar o jogo. Além disso só conectava depois da 1ª partida online.
    // Correção: a cada poucos segundos, se o chat caiu ou nunca conectou, cria um cliente novo e conecta.
    // tt2mod_config.json: "chat": false desliga.
    try {
        let chatLigado = true;
        try {
            const IOF = Il2Cpp.corlib.class("System.IO.File");
            if (IOF.method<boolean>("Exists").invoke(Il2Cpp.string(ARQ_CFG))) {
                const j = JSON.parse(IOF.method<Il2Cpp.String>("ReadAllText", 1).invoke(Il2Cpp.string(ARQ_CFG)).content || "{}");
                if (j.chat === false) chatLigado = false;
            }
        } catch (e) { }
        const Chat = img.class("TT2NetChat");
        const PlayerC = img.class("Player");
        const num = (v: any): number => typeof v === "number" ? v : Number((v as Il2Cpp.ValueType).field("value__").value);
        const NOME_ESTADO = ["Uninitialized", "ConnectingToNameServer", "ConnectedToNameServer", "Authenticating", "Authenticated",
            "DisconnectingFromNameServer", "ConnectingToFrontEnd", "ConnectedToFrontEnd", "DisconnectingFromFrontEnd",
            "QueuedComingFromFrontEnd", "Disconnecting", "Disconnected"];
        let proxima = 0, falhas = 0, ultimoEstado = -2, desdeInicio = 0;
        const meuId = (): string | null => {
            try {
                const pl = PlayerC.method<Il2Cpp.Object>("get_instance").invoke();
                if (!pl || pl.isNull()) return null;
                const pv = pl.method<Il2Cpp.Object>("get_pvpData").invoke();
                if (!pv || pv.isNull()) return null;
                const id = pv.field<Il2Cpp.String>("playerID").value;
                const t = id && !id.isNull() ? id.content : null;
                return t && t.length > 3 ? t : null;
            } catch (e) { return null; }
        };
        if (chatLigado) Chat.method("Update").implementation = function (this: Il2Cpp.Object) {
            const r = this.method("Update").invoke();
            const agora = Date.now();
            if (agora < proxima) return r;
            proxima = agora + 3000;
            try {
                const cc = this.field<Il2Cpp.Object>("chatClient").value;
                const estado = (!cc || cc.isNull()) ? -1 : num(cc.method("get_State").invoke());
                if (estado !== ultimoEstado) { log("chat: estado", estado < 0 ? "sem cliente" : NOME_ESTADO[estado] || estado); ultimoEstado = estado; desdeInicio = agora; }
                if (estado === 7) { falhas = 0; return r; }                 // ConnectedToFrontEnd = tudo certo
                const caiu = estado === 11 || estado === -1 || (estado === 0 && agora - desdeInicio > 15000);
                if (!caiu) return r;                                       // ainda conectando
                const id = meuId();
                if (!id) return r;                                         // save ainda não carregou
                const espera = Math.min(60000, 3000 * Math.pow(2, falhas));
                if (falhas > 0 && agora - desdeInicio < espera) return r;
                falhas++;
                log(`chat: reconectando (tentativa ${falhas}) como ${id}`);
                this.field("chatClient").value = NULL;                      // senão o Connect do jogo não faz nada
                this.method("Connect").invoke(Il2Cpp.string(id));
                desdeInicio = agora;
            } catch (e) { log("chat: erro", e); }
            return r;
        };
        log("chat dos amigos:", chatLigado ? "reconexão automática ligada" : "desligado pela config");
    } catch (e) { log("chat erro", e); }

    log("ganchos prontos: Move, MoveToTappedPoint, HandleSingleTap, Start");
});
