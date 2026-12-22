import "frida-il2cpp-bridge";
declare const console: { log(...a: any[]): void };

/* ===== TT2 mod: Flash (v1) =====
   2 deslizes rápidos na mesma direção = dispara até a próxima esquina;
   3 = até a segunda esquina; 4 = até a terceira...  (velocidade alta + rastro) */

const CFG = {
    janelaMs: 450,      // tempo máximo entre deslizes para contar como sequência
    tolAngulo: 40,      // graus de tolerância para "mesma direção"
    tolNo: 50,          // tolerância ao procurar a rua naquela direção
    velocidade: 3.5,    // multiplicador de velocidade no Flash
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
    log("===== mod carregado. Unity", Il2Cpp.unityVersion, "dados:", Il2Cpp.application.dataPath);

    const img = Il2Cpp.domain.assembly("Assembly-CSharp").image;
    const CityCharacter = img.class("CityCharacter");

    let ultimo = 0, seq = 0, ultimoAng = 0, correndo = false, velNormal = 0;
    let rastro: Il2Cpp.Object | null = null;

    function passo(no: Il2Cpp.Object, ang: number): { no: Il2Cpp.Object, ang: number } | null {
        const idx = no.method<number>("GetIndexOfConnectedNodeAtAngle").invoke(ang, CFG.tolNo);
        if (idx < 0) return null;
        const nos = no.field("connectedNodes").value;
        const angs = no.field("angles").value;
        const prox = getAt(nos, idx) as Il2Cpp.Object;
        const a = Number(getAt(angs, idx));
        return { no: prox, ang: isNaN(a) ? ang : a };
    }
    function esquina(no: Il2Cpp.Object): boolean {
        try { return count(no.field("connectedNodes").value) >= 3; } catch (e) { return false; }
    }
    function nome(o: Il2Cpp.Object) { try { return o.method<Il2Cpp.String>("get_name").invoke().content; } catch (e) { return "?"; } }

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

    function flash(ch: Il2Cpp.Object, ang: number, esquinas: number): boolean {
        const ini = ch.method<Il2Cpp.Object>("get_CurrentNode").invoke();
        if (!ini || ini.isNull()) { log("sem nó atual"); return false; }
        let no = ini, a = ang, achadas = 0, passos = 0;
        while (passos < 200) {
            const p = passo(no, a);
            if (!p) break;
            no = p.no; a = p.ang; passos++;
            let parar = false;
            try { parar = !!no.field("forceStop").value; } catch (e) { }
            if (esquina(no)) { achadas++; if (achadas >= esquinas) break; }
            if (parar) break;
        }
        log(`flash: ângulo ${ang.toFixed(0)} esquinas pedidas ${esquinas} achadas ${achadas} passos ${passos} de ${nome(ini)} até ${nome(no)}`);
        if (passos === 0) return false;
        if (!correndo) velNormal = ch.field<number>("moveSpeed").value;
        correndo = true;
        ch.method("SetMoveSpeed").invoke(velNormal * CFG.velocidade);
        setRastro(ch, true);
        ch.method("MoveToNode").invoke(no);
        return true;
    }

    CityCharacter.method("Move").implementation = function (this: Il2Cpp.Object, ang: number, doDeslize: boolean) {
        const agora = Date.now();
        if (doDeslize) {
            if (agora - ultimo < CFG.janelaMs && angDiff(ang, ultimoAng) < CFG.tolAngulo) seq++; else seq = 1;
            ultimo = agora; ultimoAng = ang;
            log(`deslize ${seq} ângulo ${ang.toFixed(1)}`);
            if (seq >= 2) {
                try { if (flash(this, ang, seq - 1)) return; } catch (e) { log("flash erro", e); }
            }
        }
        return this.method("Move").invoke(ang, doDeslize);
    };

    CityCharacter.method("OnMoveComplete").implementation = function (this: Il2Cpp.Object) {
        if (correndo) {
            correndo = false;
            try { this.method("SetMoveSpeed").invoke(velNormal); } catch (e) { log("vel erro", e); }
            setRastro(this, false);
            log("flash terminou");
        }
        return this.method("OnMoveComplete").invoke();
    };

    log("ganchos prontos: Move, OnMoveComplete");
});
