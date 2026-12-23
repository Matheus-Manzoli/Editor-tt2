import "frida-il2cpp-bridge";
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
    log("===== mod Flash v4 + Arena v1 + Chip v1 carregado. Unity", Il2Cpp.unityVersion, "log em", Il2Cpp.application.dataPath);

    const img = Il2Cpp.domain.assembly("Assembly-CSharp").image;
    const CityCharacter = img.class("CityCharacter");
    const CityController = img.class("CityController");

    let ultimo = 0, ultimoAng = 0, flashOn = false, velNormal = 0;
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
    function ligar(ch: Il2Cpp.Object) {
        if (flashOn && chAtual && chAtual.equals(ch)) return;
        velNormal = ch.field<number>("baseMoveSpeed").value || ch.field<number>("moveSpeed").value;
        flashOn = true; chAtual = ch;
        ch.field("moveSpeed").value = velNormal * CFG.velocidade;
        acelerarTweens(ch, CFG.velocidade);
        setRastro(ch, true);
        log(`Flash ligado (vel ${velNormal.toFixed(2)} -> ${(velNormal * CFG.velocidade).toFixed(2)})`);
    }
    function desligar(motivo: string) {
        if (!flashOn) return;
        flashOn = false;
        try { if (chAtual) { chAtual.field("moveSpeed").value = velNormal; acelerarTweens(chAtual, 1); setRastro(chAtual, false); } } catch (e) { log("desligar erro", e); }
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
                    try { ligar(this); log("depois de ligar: " + estado(this)); } catch (e) { log("ligar erro", e); }
                } else if (flashOn) {
                    try { const alvo = velNormal * CFG.velocidade; if (Math.abs(this.field<number>("moveSpeed").value - alvo) > 0.01) { this.field("moveSpeed").value = alvo; log("velocidade reposta"); } } catch (e) { log("repor erro", e); }
                }
                ultimo = agora; ultimoAng = ang;
            }
        }
        const r = this.method("Move").invoke(ang, doDeslize);
        if (flashOn && doDeslize) acelerarTweens(this, CFG.velocidade);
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
        flashOn = false; rastro = null; chAtual = null;
        return this.method("Start").invoke();
    };


    // ===== Batalhas: música e cenário =====
    // Arquivo opcional /storage/emulated/0/Android/data/com.turner.ttgfigures2/files/tt2mod_config.json
    //   {"musica": "nbts" | "original", "cenario": "aleatorio" | "nbts"}
    // Padrão: música "A Noite Vai Brilhar" em todos os cenários, cenário aleatório.
    const ARQ_CFG = "/storage/emulated/0/Android/data/com.turner.ttgfigures2/files/tt2mod_config.json";
    const ARENA = { musica: "nbts", cenario: "aleatorio" } as { musica: string, cenario: string };
    try {
        const IOFile = Il2Cpp.corlib.class("System.IO.File");
        if (IOFile.method<boolean>("Exists").invoke(Il2Cpp.string(ARQ_CFG))) {
            const txt = IOFile.method<Il2Cpp.String>("ReadAllText", 1).invoke(Il2Cpp.string(ARQ_CFG)).content || "";
            const j = JSON.parse(txt);
            if (typeof j.musica === "string") ARENA.musica = j.musica.toLowerCase();
            if (typeof j.cenario === "string") ARENA.cenario = j.cenario.toLowerCase();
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


    // ===== Chip Super Stun Resistor: 100% fora do online =====
    // O jogo lê a chance em Character.get_stunResistanceChance na hora de paralisar.
    // Fora de batalha online (Player.pvpData.isInPvpBattle), quem tem o chip (chance >= 0,5)
    // e não é o inimigo em campo passa a resistir sempre.
    try {
        const Player = img.class("Player");
        const BattleController = img.class("BattleController");
        const emPvp = (): boolean => {
            try {
                const p = Player.method<Il2Cpp.Object>("get_instance").invoke();
                if (!p || p.isNull()) return true;
                const pvp = p.field<Il2Cpp.Object>("_pvpData").value;
                if (!pvp || pvp.isNull()) return true;
                return pvp.field<boolean>("isInPvpBattle").value;
            } catch (e) { log("chip: erro ao checar online, deixando normal", e); return true; }
        };
        const ehInimigo = (ch: Il2Cpp.Object): boolean => {
            try {
                const bc = BattleController.method<Il2Cpp.Object>("get_instance").invoke();
                if (!bc || bc.isNull()) return false;
                const en = bc.field<Il2Cpp.Object>("_enemyCharacter").value;
                if (!en || en.isNull()) return false;
                const c = en.field<Il2Cpp.Object>("_character").value;
                return !!c && !c.isNull() && c.handle.equals(ch.handle);
            } catch (e) { return false; }
        };
        img.class("Character").method("get_stunResistanceChance").implementation = function (this: Il2Cpp.Object) {
            const r = this.method<number>("get_stunResistanceChance").invoke();
            if (r >= 0.49 && r < 1) {
                const online = emPvp(), inimigo = ehInimigo(this);
                if (!online && !inimigo) { log("chip: resistência", r, "→ 1 (fora do online)"); return 1; }
                log("chip: resistência", r, "mantida", online ? "(online)" : "(inimigo)");
            }
            return r;
        };
        log("gancho do chip pronto: Character.get_stunResistanceChance");
    } catch (e) { log("gancho do chip erro", e); }

    log("ganchos prontos: Move, MoveToTappedPoint, HandleSingleTap, Start");
});
