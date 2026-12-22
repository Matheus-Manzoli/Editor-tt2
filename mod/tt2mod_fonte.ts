import "frida-il2cpp-bridge";
declare const console: { log(...a: any[]): void };

/* ===== TT2 mod: Flash (v3) =====
   2 deslizes rápidos na mesma direção = liga o modo Flash (bem mais rápido).
   Com ele ligado, cada deslize continua no modo rápido, para qualquer lado.
   Tocar na tela (andar por toque) volta para a velocidade normal. */

const CFG = {
    janelaMs: 450,      // tempo máximo entre os 2 deslizes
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
    try { logFile = new File("/storage/emulated/0/Download/1tt2/tt2mod.log", "a"); } catch (e) { }
    log("===== mod Flash v3 carregado. Unity", Il2Cpp.unityVersion);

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

    CityCharacter.method("Move").implementation = function (this: Il2Cpp.Object, ang: number, doDeslize: boolean) {
        if (doDeslize) {
            const agora = Date.now();
            if (!flashOn && agora - ultimo < CFG.janelaMs && angDiff(ang, ultimoAng) < CFG.tolAngulo) {
                try { ligar(this); } catch (e) { log("ligar erro", e); }
            } else if (flashOn) {
                // o jogo pode ter voltado a velocidade sozinho (ex.: fim de boost): garante o modo rápido
                try { const alvo = velNormal * CFG.velocidade; if (Math.abs(this.field<number>("moveSpeed").value - alvo) > 0.01) this.field("moveSpeed").value = alvo; } catch (e) { }
            }
            ultimo = agora; ultimoAng = ang;
        }
        return this.method("Move").invoke(ang, doDeslize);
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

    log("ganchos prontos: Move, MoveToTappedPoint, HandleSingleTap, Start");
});
