import "frida-il2cpp-bridge";
declare const console: { log(...a: any[]): void };
/* TT2 — correção do online (v3, roda pelo carregador, do mesmo jeito que o mod do Flash).
   O jogo só confere se o cliente do chat EXISTE, não se está conectado; quando a conexão cai
   ele nunca reconecta. Este script reconecta sozinho. Log em files/tt2chat.log. */
const LOG = "/storage/emulated/0/Android/data/com.turner.ttgfigures2/files/tt2chat.log";
function log(...a: any[]) {
    const s = new Date().toISOString().slice(11, 23) + " " + a.join(" ");
    console.log("[TT2chat] " + s);
    try { const f = new File(LOG, "a"); f.write(s + "\n"); f.close(); } catch (e) { }
}
log("===== correção do chat v3 carregada");
Il2Cpp.perform(() => {
    log("Unity", Il2Cpp.unityVersion);
    const img = Il2Cpp.domain.assembly("Assembly-CSharp").image;
    // ===== Online: chat dos amigos (pedidos de amizade, convites de batalha, status online) =====
    // Bug do jogo: TT2NetChat só olha se o ChatClient EXISTE, não se está conectado. Quando a conexão cai
    // (app em segundo plano, troca de rede, voltar para a tela de título) ele nunca reconecta, e os pedidos
    // e o status "online" somem até fechar o jogo. Além disso só conectava depois da 1ª partida online.
    // Correção: a cada poucos segundos, se o chat caiu ou nunca conectou, cria um cliente novo e conecta.
    // tt2mod_config.json: "chat": false desliga.
    try {
        const chatLigado = true;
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

    log("pronto");
});
