//TT2MOD v=13 sha=20b71b85be6a7c6dd6c27dd2ea924d3c63716c9190cef3b2d51c95b039b867ef
// MOD DO TT2 - menu DEBUG. Edite e salve: com o jogo aberto, a mudanca chega em 1 a 2 segundos.
(function () {
    { const T = globalThis.TT2, M = T.memoria; if (M.apk && M.apk.tipo === "junto" && !M.logBase) {   // so no apk do dono: guarda o registro para o relatorio (antes de tudo, senao o "log" abaixo nao passa por aqui)
        const R = M.registro = M.registro || { linhas: [], antes: null }; M.logBase = T.log;
        T.log = (...a) => { M.logBase(...a); try { R.linhas.push(new Date().toISOString().slice(5, 23) + " " + a.map(x => (x && x.stack) || String(x)).join(" ").slice(0, 600)); if (R.linhas.length > 3000) R.linhas.splice(0, 1000); R.mudou = true; } catch (e) { } }; } }
    // no emulador, uma vez, o jogo devolveu outra classe (System.Byte) no lugar da pedida, e o carregador guardou o erro: o mod inteiro nao abria. Aqui o nome e conferido e, se vier errado, pede de novo
    { const T = globalThis.TT2, base = T.memoria.classeBase = T.memoria.classeBase || T.classe, certas = new Map();
      T.classe = nome => { let c = certas.get(nome); if (c) return c; const fim = nome.split(".").pop(); try { c = base(nome); } catch (e) { c = null; }
          for (let i = 0; i < 4 && (!c || c.name !== fim); i++) { if (c) T.log("classe trocada:", nome, "veio", c.name); c = null; for (const a of Il2Cpp.domain.assemblies) { const x = a.image.tryClass(nome); if (x) { c = x; break; } } if (!c) break; }
          if (!c || c.name !== fim) throw new Error("classe nao achada: " + nome); certas.set(nome, c); return c; }; }
    const T = globalThis.TT2, log = T.log, C = T.classe;

    // Botoes que somem
    const TIRAR = [/^Play.*TournyBtn$/, /^AutoWinButton$/, /^Button_LevelUp$/, /^LevelUpBtn$/, /^Button_FillBar$/,
        /^AddTestFriend$/, /^debuglastcrash$/, /^TriggerLODBuildingIntro$/, /^OpenMartianShop$/, /^ResetTowerTutorials$/, /^DebugDailyMissionsToggleBtn$/];

    // nome do botao no jogo: [ingles, portugues]
    const TEXTOS = {
        DebugToggleBtn: ["Veteran Mode", "Modo Veterano"],
        IncreaseTimeOfDayButton: ["+ Time of Day", "Avançar a hora"],
        MoreMoneyButton: ["+200 Coins", "+200 moedas"],
        RainbowCoinsButton: ["+10 Rainbow Coins", "+10 moedas arco-íris"],
        UnlockAllFiguresButton: ["Unlock All Figures", "Liberar todos os bonecos"],
        UnlockAllTunnels: ["Unlock All Warp Tunnels", "Liberar todos os túneis"],
        UnlockAllModChips: ["Unlock All Mod Chips", "Liberar todos os chips"],
        UnlockAllAccessories: ["Unlock All Accessories", "Liberar todos os acessórios"],
        UnlockAllRepaints: ["Unlock Normal Repaints", "Liberar pinturas normais"],
        TT2_PinturasSecretas: ["Unlock Secret Repaints", "Liberar pinturas secretas"],
        TT2_Velocidade: () => { const v = velocidade(); return [`Battle Speed: ${v}x`, `Batalha: ${v}x`]; },
        TT2_Conquistas: ["Achievements", "Conquistas"],
        TT2_Estrelas: ["Open Starfish Path", "Abrir caminho das estrelas"],
        TT2_PularCapuz: ["Skip First Battle", "Pular a batalha do Capuz"],
        CompleteAllTuts: ["Complete All Tutorials", "Completar os tutoriais"],
        DebugCompleteAllTuts: ["Complete All Tutorials", "Completar os tutoriais"],
        LegionOfDoom: ["Enter Legion of Doom", "Entrar na Legião do Mal"],
        UploadMissionLogBtn: ["Open Mission Log", "Lista de missões"],
        TT2_Capuz: ["Unlock Hooded Hood & Mr. Chibi", "Liberar Capuz e Sr. Chibi"],
        debugcomplete: ["AUTO COMPLETE", "COMPLETAR"],
        DebugResetRewards: ["Reset Rewards", "Zerar prêmios"],
        DebugNextReward: ["Next Reward", "Próximo prêmio"],
        DebugFastForwardHour: ["+1 Hour", "+1 hora"],
        DebugFastForwardMin: ["+1 Min", "+1 min"],
        DebugFastForwardSec: ["+1 Sec", "+1 seg"],
        DebugGenerateMission: ["Generate New Mission", "Gerar nova missão"],
    };
    const PRONTO = ["Unlocked!", "Liberados!"];
    const VEL_DIALOGO = 4;
    const ESTRELAS = [["a525c619-4307-4e42-a7bb-541e65ceb017", "a8bf41bf-561b-4178-9bf2-d1521686b9db"], ["7c0f85bf-daef-4400-bc72-16b3a162f3a2", "0c918096-0820-4a18-9727-f225b16610da"], ["71b1c2b6-c9ee-4086-a63d-2e8a713b659a", "5b075213-59ac-403b-b72a-19dcb38cf05b"], ["ae62cb1b-c883-42b1-aec4-136dfb606532", "395e1ef2-1404-4ab2-8bc6-63637b4ae960"], ["e8b341ac-5cf8-4090-81de-503c0e72aa5e", "c4818293-4f3e-4476-bbc1-a09e19ba6a49"], ["d767bf97-d714-4fef-bbe3-61d8d3b2cd43", "21c1f12c-9f69-4281-bdf2-c1014d67bc2a"], ["9ce3809a-40b5-4eb5-96f4-11edd63a6f1f", "b81d5dc0-1b0d-4e70-b004-309babc39dcd"]];
    const TITAS = { HandleClickedOnRobin: 1, HandleClickedOnBeastBoy: 2, HandleClickedOnRaven: 4, HandleClickedOnStarfire: 8, HandleClickedOnCyborg: 16 };
    const SECRETOS = [80, 81];   // Homem de Capuz, Sr. Chibi

    // Toda chamada ao jogo passa por il2cpp_runtime_invoke: erro do C# vira erro do mod, e os sinais do Android seguem o caminho deles.
    const LIVRE = { exceptions: "propagate" };
    if (Il2Cpp.Method && Il2Cpp.Method.prototype.invokeRaw) {
        const P = Il2Cpp.Method.prototype, E = Il2Cpp.Type.Enum, antiga = T.memoria.invokeAntiga = T.memoria.invokeAntiga || P.invokeRaw;
        const RI = new NativeFunction(Il2Cpp.module.getExportByName("il2cpp_runtime_invoke"), "pointer", ["pointer", "pointer", "pointer", "pointer"], LIVRE), fichas = new Map();
        const REF = new Set([E.STRING, E.OBJECT, E.CLASS, E.ARRAY, E.NARRAY, E.POINTER]);
        const ficha = m => {
            const k = m.handle.toString(); let f = fichas.get(k); if (f) return f;
            const porRef = t => t.isByReference || REF.has(t.enumValue) || (t.enumValue === E.GENERIC_INSTANCE && !t.class.isValueType), ps = m.parameters.map(p => p.type), r = m.returnType;
            f = { ps: ps.map(t => ({ t, ref: porRef(t) })), r, vazio: r.name === "System.Void", refR: porRef(r), direto: m.class.isValueType || /^System\.Nullable/.test(r.name) || r.isByReference || ps.some(t => /^System\.Nullable/.test(t.name)) };
            f.tam = !f.vazio && !f.refR && r.class.isValueType ? r.class.valueTypeSize : 8; fichas.set(k, f); return f;
        };
        P.invokeRaw = function (eu, ...ar) {
            const f = ficha(this);
            if (ar.length !== f.ps.length) throw new Error(`${this.name} precisa de ${f.ps.length} parametro(s), veio ${ar.length}`);
            if (f.direto) {   // metodos de struct: direto, sem o desvio do Frida
                if (!f.nf) f.nf = new NativeFunction(this.virtualAddress, this.returnType.fridaAlias, this.fridaSignature, LIVRE);
                const a = ar.map(Il2Cpp.toFridaValue); if (this.nativeSignatureHasInstanceSlot) a.unshift(eu); if (this.isInflated) a.push(this.handle); return Il2Cpp.fromFridaValue(f.nf(...a), f.r);
            }
            const n = ar.length, b = Memory.alloc(16 + 24 * n), erro = b, lista = b.add(8); erro.writePointer(ptr(0));
            for (let i = 0; i < n; i++) {
                const v = ar[i], q = f.ps[i], casa = b.add(16 + 8 * n + 16 * i); let onde = casa;
                if (q.ref) onde = v && v.handle ? v.handle : ptr(v || 0);
                else if (v instanceof Il2Cpp.ValueType) onde = v.handle;
                else if (q.t.enumValue === E.FLOAT) casa.writeFloat(v); else if (q.t.enumValue === E.DOUBLE) casa.writeDouble(v);
                else if (typeof v === "number" || typeof v === "boolean") casa.writeS64(Math.trunc(+v)); else if (v instanceof Int64 || v instanceof UInt64) casa.writeS64(v); else casa.writePointer(v && v.handle ? v.handle : v);
                lista.add(8 * i).writePointer(onde);
            }
            const r = RI(this.handle, eu, lista, erro), e = erro.readPointer();
            if (!e.isNull()) { let t = "erro"; try { const o = new Il2Cpp.Object(e), m = o.class.tryField("_message") || o.class.parent.tryField("_message"); t = o.class.name; const x = e.add(16 + 8).readPointer(); if (!x.isNull()) t += ": " + new Il2Cpp.String(x).content; } catch (x) { } throw new Error(`${t} em ${this.class.name}.${this.name}`); }
            if (f.vazio) return undefined;
            if (f.refR) return Il2Cpp.fromFridaValue(r, f.r);
            const d = Memory.alloc(Math.max(8, f.tam)); Memory.copy(d, r.add(16), f.tam); return Il2Cpp.read(d, f.r);
        };
    }
    // ---- ajudantes ----
    const Obj = p => new Il2Cpp.Object(p);
    // O coletor de memoria do jogo nao ve as variaveis do mod: sem isto, um botao guardado vira lixo e o jogo fecha ao mexer nele.
    const presos = T.memoria.presos = T.memoria.presos || new Map(), GC = Il2Cpp.exports, temGC = !!(GC && GC.gcHandleNew);
    const guarda = o => { if (temGC && o && !o.isNull()) { const k = o.handle.toString(); if (!presos.has(k)) presos.set(k, [o, GC.gcHandleNew(o.handle, 0)]); } return o; };
    const anel = T.memoria.anel = T.memoria.anel || { i: 0, h: new Array(256).fill(0) };   // objetos passageiros (textos, vetores): os ultimos 256
    const breve = o => { if (temGC && o && !o.isNull()) { const i = anel.i++ & 255; if (anel.h[i]) GC.gcHandleFree(anel.h[i]); anel.h[i] = GC.gcHandleNew(o.handle, 0); } return o; };
    let varre = [];
    const mortos = T.memoria.mortos = T.memoria.mortos || [];
    function varrerPresos() {   // solta aos poucos o que o jogo ja destruiu
        if (!varre.length) varre = [...presos.keys()];
        for (const k of varre.splice(0, 60)) { const p = presos.get(k); let vive = false; try { vive = T.vivo(p[0]); } catch (e) { } if (!vive) { presos.delete(k); const M = T.memoria; for (const n in M) { const v = M[n]; if (v && v.handle && v.handle.toString() === k) M[n] = null; } if (M.colRegras && M.colRegras.c.handle.toString() === k) M.colRegras = null; mortos.push([Date.now() + 30000, p[1]]); } }
        while (mortos.length && mortos[0][0] < Date.now()) GC.gcHandleFree(mortos.shift()[1]);   // uma folga para quem ainda estava usando
    }
    const nome = o => o.method("get_name").invoke().content;
    const trans = go => guarda(go.method("get_transform").invoke());
    const goDe = c => guarda(c.method("get_gameObject").invoke());
    const tipoTMP = () => C("TMPro.TextMeshPro").type.object;
    const tipoItem = () => C("tk2dUIItem").type.object;
    const pega = (go, tipo) => { const c = go.method("GetComponent", 1).invoke(tipo); return T.vivo(c) ? guarda(c) : null; };
    function* filhos(t) { const n = t.method("get_childCount").invoke(); for (let i = 0; i < n; i++) yield guarda(t.method("GetChild").invoke(i)); }
    function* todos(t, fundo = 8) { yield t; if (fundo > 0) for (const f of filhos(t)) yield* todos(f, fundo - 1); }
    function portugues() { const l = C("Language").method("CurrentLanguage", 0).invoke(); return String(l).toUpperCase().startsWith("PT"); }
    function acharTexto(t) { for (const x of todos(t, 3)) { const c = pega(goDe(x), tipoTMP()); if (c) return c; } return null; }

    // fonte que o jogo usa em portugues (tem todos os acentos); o tamanho diminui sozinho ate caber no botao
    // texto dentro de objeto desligado ainda nao "acordou" e o jogo quebra ao trocar a fonte: solta, liga um instante e devolve ao lugar
    function acordar(tmp) {
        if (tmp.field("m_isAwake").value) return;
        const go = goDe(tmp), t = trans(go), pai = t.method("get_parent").invoke(), i = t.method("GetSiblingIndex").invoke(), at = go.method("get_activeSelf").invoke();
        t.method("SetParent", 2).invoke(ptr(0), false); go.method("SetActive").invoke(true);
        if (!at) go.method("SetActive").invoke(false);
        if (!pai.isNull()) { t.method("SetParent", 2).invoke(pai, false); t.method("SetSiblingIndex").invoke(i); }
    }
    function vestir(tmp) {
        const f = tmp.method("get_font").invoke(), boa = fonteJogo(); acordar(tmp); if (T.vivo(f) && f.handle.equals(boa.handle)) return;
        const tam = tmp.method("get_fontSize").invoke(); tmp.method("set_font").invoke(boa);
        const m = tmp.method("get_fontMaterial").invoke(); m.method("SetColor", 2).overload("System.String", "UnityEngine.Color").invoke(Il2Cpp.string("_OutlineColor"), cor(0, 0, 0)); m.method("SetFloat", 2).overload("System.String", "System.Single").invoke(Il2Cpp.string("_OutlineWidth"), 0.2);
        tmp.method("set_enableWordWrapping").invoke(true); tmp.method("set_fontSizeMin").invoke(3); tmp.method("set_fontSizeMax").invoke(Math.min(tam, 24)); tmp.method("set_enableAutoSizing").invoke(true);
    }
    function escrever(tmp, s) { vestir(tmp); tmp.method("set_text").invoke(Il2Cpp.string(s)); }
    function rotular(go) {
        let t = TEXTOS[nome(go)]; if (typeof t === "function") t = t(); if (!t) return;
        const tmp = acharTexto(trans(go)); if (tmp) escrever(tmp, t[portugues() ? 1 : 0]);
    }
    // menu inicial: ao lado de "Completar os tutoriais"
    function vizinho(go) { if (nome(go) === "DebugCompleteAllTuts") botao("TT2_PularCapuz", trans(go).method("get_parent").invoke(), 89.3, -170.5, -2, 86, 35); }
    function tratar(go, depois) {
        const n = nome(go);
        if (TIRAR.some(r => r.test(n))) { escala(go, 0); fora(go); go.method("SetActive").invoke(false); }   // longe da tela: some mesmo se o jogo ligar de novo
        else if (depois) T.principal(() => { if (T.vivo(go)) { rotular(go); vizinho(go); } }); else { rotular(go); vizinho(go); }
    }

    const paradas = [], filaNativa = [], nativo = f => { filaNativa.push(f); };
    // ---- botoes novos ----
    const lista = l => { const r = []; if (!l || l.isNull()) return r; const n = l.method("get_Count").invoke(), g = l.method("get_Item", 1); for (let i = 0; i < n; i++) r.push(g.invoke(i)); return r; };
    const achar = (cls, todosTipos) => ([...C(todosTipos ? "UnityEngine.Resources" : "UnityEngine.Object").method(todosTipos ? "FindObjectsOfTypeAll" : "FindObjectsOfType", 1).invoke(C(cls).type.object)]).map(guarda);
    const copiar = go => guarda(C("UnityEngine.Object").method("Instantiate", 1).overload("UnityEngine.Object").invoke(go));
    const jogarFora = g => { g.method("set_name").invoke(Il2Cpp.string("velho")); g.method("SetActive").invoke(false); C("UnityEngine.Object").method("Destroy", 2).invoke(g, 0); };
    // depois de trocar o mod com o jogo aberto, os botoes da versao anterior nao respondem mais: tira todos, ate os que estao em telas fechadas
    function limparAntigos() {
        const vai = new Map();
        for (const it of achar("tk2dUIItem", true)) {
            const m = it.field("SendMessageOnClickMethodName").value.content; if (!m || !m.startsWith("TT2_C") || cliques.has(m)) continue;
            let topo = null; for (let t = trans(goDe(it)); !t.isNull(); t = t.method("get_parent").invoke()) if (nome(t).startsWith("TT2_")) topo = t; if (topo) vai.set(topo.handle.toString(), goDe(topo));
        }
        for (const g of vai.values()) jogarFora(g); if (vai.size) log("botoes da versao anterior tirados:", vai.size);
    }
    function botao(n, pai, x, y, z, w = 70, h = 33, estilo = "rosa", op = {}) {
        for (const f of filhos(pai)) if (nome(f) === n) { const v = goDe(f); if (v.method("get_activeSelf").invoke()) { rotular(v); return v; } jogarFora(v); break; }
        const go = botaoUI(pai, n, estilo, " ", x, y, z, w, h, () => { log("botao", n); ACOES[n](pega(go, tipoItem())); }, Object.assign({ quebra: true, tam: 15, min: 4 }, op)).go;
        rotular(go); return go;
    }
    const avisar = (item, t) => { const tmp = acharTexto(item.method("get_transform").invoke()); if (tmp) escrever(tmp, t[portugues() ? 1 : 0]); };
    const jogador = () => C("Player").method("get_instance").invoke();
    const banco = () => C("GameManager").method("get_instance").invoke().method("get_characterDatabase").invoke();
    const cena = () => C("UnityEngine.SceneManagement.SceneManager").method("GetActiveScene", 0).invoke().method("get_name").invoke().content;
    function despausar() { for (const p of achar("PauseScreen")) p.method("HandleOnPlayClick").invoke(); }

    // ---- velocidade: o jogo continua achando que esta em 1x, para pausar e segurar botoes nao acumular ----
    let fator = 1, cru = false, emBatalha = false, pulando = false;
    const TS = C("UnityEngine.Time"), pTS = TS.method("set_timeScale", 1), gTS = TS.method("get_timeScale", 0);
    const real = v => { cru = true; try { if (v === undefined) return gTS.invoke(); pTS.invoke(v); } finally { cru = false; } };
    function velocidade() { const v = C("UnityEngine.PlayerPrefs").method("GetInt", 2).invoke(Il2Cpp.string("TT2MOD_VEL"), 1); return v >= 1 && v <= 3 ? v : 1; }
    let foto = null; try { foto = C("PhotonNetwork"); } catch (e) { try { foto = C("Photon.Pun.PhotonNetwork"); } catch (e2) { log("sem PhotonNetwork"); } }
    function online() {
        try { if (foto && foto.method("get_InRoom", 0).invoke()) return true; } catch (e) { log("sala?", e); return true; }
        try { const b = C("PreBattleController").field("battleDefinition").value; if (b && !b.isNull()) { const t = b.field("type").value, n = typeof t === "number" ? t : Number(t.field("value__").value); if (n >= 3) return true; } } catch (e) { log("tipo?", e); }
        try { const d = jogador().method("get_pvpData").invoke(); return !d.isNull() && !!d.field("isInPvpBattle").value; } catch (e) { log("pvp?", e); return true; }
    }
    function ajustarFator(forcar) {
        const novo = forcar || (pulando ? VEL_DIALOGO : emBatalha && !online() ? velocidade() : 1); if (novo === fator) return;
        const logico = real() / fator; fator = novo; real(logico * fator); log("velocidade", fator + "x");
    }
    T.gancho("UnityEngine.Time", "set_timeScale", 1, { entra() { if (!cru && fator !== 1) this.context.s0 = this.context.s0 * fator; } });
    T.gancho("UnityEngine.Time", "get_timeScale", 0, { sai() { if (!cru && fator !== 1) this.context.s0 = this.context.s0 / fator; } });
    T.gancho("BattleController", "Awake", 0, { entra() { emBatalha = true; for (const ms of [300, 1500, 4000]) setTimeout(() => T.principal(() => { if (emBatalha) ajustarFator(); }), ms); } });
    if (foto) for (const m of ["SendUpdateBattleLoaded", "SendUpdateBattleReady"]) T.gancho("TT2NetManager", m, 1, { entra() { T.principal(() => ajustarFator()); } });
    T.gancho("BattleController", "OnDestroy", 0, { entra() { emBatalha = false; ajustarFator(); } });
    function trocarVelocidade(item) {
        const P = C("UnityEngine.PlayerPrefs"); P.method("SetInt", 2).invoke(Il2Cpp.string("TT2MOD_VEL"), velocidade() % 3 + 1);
        rotular(goDe(item)); ajustarFator();
    }

    // ---- pular dialogo: toca sozinho em cada balao; para nas perguntas com opcoes ----
    let noDialogo = false;
    T.ouvintes.push(Interceptor.attach(C("DialogueTree").nested("<ProcessDialogue>d__93").method("MoveNext").virtualAddress, { onEnter() { noDialogo = true; }, onLeave() { noDialogo = false; } }));
    T.ouvintes.push(Interceptor.attach(C("UnityEngine.Input").method("GetMouseButtonDown", 1).virtualAddress, { onLeave(r) { if (pulando && noDialogo) r.replace(ptr(1)); } }));
    function pararPulo() { if (pulando) { pulando = false; ajustarFator(); } }
    function botaoDialogo(arv, mostrar) {
        let go = T.memoria.pular;
        if (T.vivo(go) && mostrar && go.method("get_activeSelf").invoke() && !go.method("get_activeInHierarchy").invoke()) { destruir(go); go = null; }   // o jogo desligou a camada onde ele estava
        if (!T.vivo(go)) {
            if (!mostrar) return; let p = trans(goDe(arv)), z = p.method("get_localPosition").invoke().field("z").value - 40, meio = null;   // na mesma camada da conversa: em varias o jogo desliga o menu inteiro
            for (let i = 0; i < 4 && !meio; i++) { p = p.method("get_parent").invoke(); if (p.isNull()) break; if (nome(p) === "Anchor (MiddleCenter)") meio = guarda(p); }
            if (!meio) { meio = C("GUICamera").method("get_instance").invoke().method("get_anchorMiddleCenter").invoke(); z = -300; }
            const alt = alturaVisivel(), larg = alt * TELA.method("get_width", 0).invoke() / TELA.method("get_height", 0).invoke();
            go = T.memoria.pular = vazio(meio, "TT2_PularConversa", larg / 2 - 34, 24 - alt / 2, z, 5); ligar(go, false);
            texto(trans(go), "Texto", L("PULAR", "SKIP"), 0, 0, 0, 60, 22, 15, 5); area(go, 74, 46, () => { pulando = true; ajustarFator(); });
        }
        ligar(go, mostrar);
    }
    T.gancho("DialogueTree", "PlayConversation", 1, { entra(a) { const o = a[0]; pararPulo(); T.principal(() => vigiarConversa(Obj(o))); } });
    function vigiarConversa(d) {
        guarda(d); let q = 0; animar("conversa", () => { if (!T.vivo(d)) { pararPulo(); ligar(T.memoria.pular, false); return false; } if (q++ % 6) return true; const toca = !!d.field("conversationPlaying").value; if (!toca && q > 12) pararPulo(); botaoDialogo(d, toca); return toca || q < 600; });
    }
    T.gancho("DialogueTree", "RefreshButtonEnabledState", 1, { entra(a) { const d = Obj(a[0]); if (d.field("conversationPlaying").value) vigiarConversa(d); } });
    { const m = C("CityController").nested("<PlayConvo>d__137").method("MoveNext"); let fila = [], ultima = 0, olhando = false, soltando = false;
      const ocupado = () => Date.now() - ultima < 1200 || achar("DialogueTree").some(d => d.field("conversationPlaying").value || goDe(d).method("get_activeInHierarchy").invoke());
      const olhar = () => { if (!fila.length) { olhando = false; return; } olhando = true; setTimeout(() => nativo(() => {
          try {
              const cc = C("CityController").method("get_instance").invoke(); if (!T.vivo(cc)) { fila = []; olhando = false; return; }   // saiu da cidade
              if (!ocupado()) { const c = fila.shift(); if (T.vivo(c)) { ultima = Date.now(); soltando = true; try { cc.method("StartCoroutine", 1).overload("System.Collections.IEnumerator").invoke(cc.method("PlayConvo", 1).invoke(c)); } finally { soltando = false; } log("proxima conversa, faltam", fila.length); } }
          } catch (e) { log("fila de conversas", e); }
          olhar(); }), 350); };
      T.ouvintes.push(Interceptor.attach(m.virtualAddress, { onEnter(a) { try {
          const o = Obj(a[0]), st = o.field("<>1__state"); if (st.value !== 0 || soltando) return;
          if (!fila.length && !ocupado()) { ultima = Date.now(); return; }
          const c = o.field("convo").value; if (!T.vivo(c)) return; st.value = 99;   // estado que nao existe: a rotina termina sem abrir a conversa
          if (!fila.some(x => x.handle.equals(c.handle))) fila.push(guarda(c)); log("conversa na fila:", fila.length); if (!olhando) olhar();
      } catch (e) { log("fila de conversas", e); } } })); }
    T.gancho("DialogueTree", "OnDisable", 0, { entra() { pararPulo(); ligar(T.memoria.pular, false); } });

    // ---- acoes ----
    function abrirConquistas() {
        despausar();
        setTimeout(() => T.principal(() => {
            const a = achar("AchievementScreen")[0]; if (!a) return log("sem tela de conquistas nesta cena");
            a.method("Init").invoke(); setTimeout(() => T.print("conquistas"), 1500);
        }), 500);
    }
    function ativarEstrelas(item) {
        const S = C("SaveUtility"), pl = jogador(), dia = Math.max(0, pl.method("get_currentDay").invoke());
        const ler = k => S.method("GetInt", 2).invoke(Il2Cpp.string(k), -1), gravar = (k, v) => S.method("SetInt", 3).invoke(Il2Cpp.string(k), v, false);
        ESTRELAS.forEach((ids, i) => {
            const k = `starfish${i + 1}Bwana`; if (ler(k + "Enable") !== 1 || ler(k) < 0) gravar(k, dia); gravar(k + "Enable", 1);
            for (const id of ids) if (!pl.method("HasCollectedGlintGUID", 1).invoke(Il2Cpp.string(id))) pl.method("CollectGlint", 2).invoke(Il2Cpp.string(id), dia);
        });
        // o numero acima so faz a estrela aparecer; quem deixa andar em cima dela e este gatilho
        for (let i = 1; i <= ESTRELAS.length; i++) { const g = Il2Cpp.string(`starfish${i}BwanaEnable`); if (!pl.method("HasTriggered", 1).invoke(g)) pl.method("SetTrigger", 1).invoke(g); }
        salvarSemChip(); S.method("Save", 0).invoke();
        log("estrelas ativadas, dia", dia, "cena", cena()); avisar(item, ["Activated!", "Ativadas!"]);
        if (/JumpCity/.test(cena())) { C("PauseManager").method("get_instance").invoke().method("Resume").invoke(); C("LoadingScreenCover").method("ReloadActiveScene", 1).invoke(true); }
    }
    function liberarPinturas(secretas) {
        const pl = jogador(); let n = 0;
        for (const c of lista(pl.method("get_characters").invoke())) for (const s of lista(c.method("get_characterDefinition").invoke().method("get_repaintSlots").invoke())) {
            const id = s.field("id").value; if (!!s.field("rare").value !== secretas || pl.method("HasPurchasedRepaintColor", 2).invoke(c, id)) continue;
            pl.method("AddToRepaintColorsPurchased", 2).invoke(c, id); n++;
        }
        salvarSemChip(); log(n, "pinturas", secretas ? "secretas" : "normais", "liberadas"); return n;
    }
    function liberarBonecos() {
        const pl = jogador(); let n = 0;
        for (const d of lista(banco().method("get_characters").invoke())) {
            if (!T.vivo(d) || !d.method("get_isActive").invoke()) continue;
            const uid = d.method("get_uid").invoke(); if (SECRETOS.includes(uid) || pl.method("HasCharacter", 1).invoke(uid)) continue;
            pl.method("AddCharacter", 1).overload("CharacterDefinition").invoke(d); pl.method("AcquireCharacter", 1).invoke(uid); n++;   // entra no nivel 1
        }
        salvarSemChip(); log(n, "bonecos liberados no nivel 1"); return n;
    }
    function pularCapuz(item) {
        if (jogador().method("HasTriggered", 1).invoke(Il2Cpp.string("PLAYER_PLAYED_INTRO_SEQUENCE"))) return avisar(item, ["New game only", "Só em jogo novo"]);
        const c = C("NewGameIntroController"); c.initialize(); c.field("completeAllTutorialsMode").value = true;
        log("primeira batalha sera pulada"); avisar(item, ["Done! Now tap play", "Pronto! Agora é só jogar"]);
    }
    // o botao original entrega os cinco Titas radicais; aqui fica so o do Tita que a pessoa escolheu
    const RADICAIS = { ROBIN: 93, BEASTBOY: 94, CYBORG: 97, RAVEN: 98, STARFIRE: 99 }, TODOS_RADICAIS = Object.values(RADICAIS);
    let radicalLiberado = null;   // null = filtro desligado; 0 = nenhum por enquanto
    const radicalDoTita = () => { const n = C("GameSkinManager").method("get_instance").invoke().method("get_CurrentSkinName").invoke().content.toUpperCase().replace(/[^A-Z]/g, ""); for (const k in RADICAIS) if (n.includes(k)) return RADICAIS[k]; log("tita desconhecido", n); return 0; };
    const jaEscolheu = () => !!jogador().method("HasTriggered", 1).invoke(Il2Cpp.string("PLAYER_PLAYED_INTRO_SEQUENCE"));
    function filtroRadical(cls, met) {
        T.gancho(cls, met, 0, { entra() { try { this.robin = robinPendente() || !temRobin(); } catch (e) { log("robin", e); } radicalLiberado = jaEscolheu() ? radicalDoTita() : 0; T.memoria.radicalPendente = radicalLiberado === 0; }, sai() { log("tutoriais completos, radical", radicalLiberado); radicalLiberado = null; if (this.robin) T.principal(tirarRobin); } });
    }
    // o tutorial da torre da um Robin normal so para ensinar a fundir; quem pula os tutoriais nao fica com ele
    const tutorialTorre = () => { const t = achar("TutorialManager", true)[0]; return !!t && !!t.method("IsTutorialComplete", 1).invoke(Il2Cpp.string("EnhanceFigureTower")); };
    const RT = "TT2MOD_ROBIN_TUT", SUt = () => C("SaveUtility");
    const temRobin = () => lista(jogador().method("get_characters").invoke()).some(c => c.method("get_characterDefinition").invoke().method("get_uid").invoke() === 0);   // quem ja tinha um Robin comum fica com ele
    function tirarRobin() {
        const pl = jogador(), c = lista(pl.method("get_characters").invoke()).find(c => c.method("get_characterDefinition").invoke().method("get_uid").invoke() === 0 && c.method("get_level").invoke() === 1);
        SUt().method("SetInt", 3).invoke(Il2Cpp.string(RT), 0, false); if (c) { pl.method("RemoveCharacterFromAll", 1).invoke(c); salvarSemChip(); log("Robin do tutorial tirado"); }
    }
    for (const [n, tipo] of [[2, ["CharacterDefinition", "System.Int32"]], [1, ["CharacterDefinition"]]]) {
        const m = C("Player").method("AddCharacter", n).overload(...tipo), lib = Process.findModuleByName("libil2cpp.so");
        T.ouvintes.push(Interceptor.attach(m.virtualAddress, { onEnter(a) { try { this.u = a[1].isNull() ? -1 : Obj(a[1]).method("get_uid").invoke(); if (this.u === 0) log("Robin adicionado por", this.returnAddress.sub(lib.base)); } catch (e) { } }, onLeave() {
            if (n !== 2 || this.u !== 0) return; const ja = tutorialTorre(); T.principal(() => { try { if (ja) tirarRobin(); else SUt().method("SetInt", 3).invoke(Il2Cpp.string(RT), 1, false); } catch (e) { log("robin", e); } });
        } }));
    }
    const robinPendente = () => !tutorialTorre() && SUt().method("GetInt", 2).invoke(Il2Cpp.string(RT), 0) === 1;
    filtroRadical("CompleteAllTutorialsButton", "CompleteAllTutorials"); filtroRadical("PauseScreen", "HandleCompleteTutorialsClicked");
    T.gancho("CharacterDatabase", "GetCharacter", 1, { entra(a) { this.uid = radicalLiberado === null ? -1 : a[1].toInt32(); }, sai(r) { if (TODOS_RADICAIS.includes(this.uid) && this.uid !== radicalLiberado) r.replace(ptr(0)); } });
    // jogo novo: o Tita so e escolhido depois, no elevador; ai sim entrega o radical dele
    function darRadical() {
        const uid = radicalDoTita(), pl = jogador(); if (!uid) return; T.memoria.radicalPendente = false;
        if (!pl.method("HasCharacter", 1).invoke(uid)) { pl.method("AddCharacter", 1).overload("CharacterDefinition").invoke(banco().method("GetCharacter", 1).invoke(uid)); pl.method("AcquireCharacter", 1).invoke(uid); const l = lista(pl.method("get_characters").invoke()); pl.method("AddToParty", 1).invoke(l[l.length - 1]); }
        salvarSemChip(); log("radical do tita escolhido:", uid);
    }
    { const m = C("NewGameIntroController").nested("<CompleteAllTutorialsSequence>d__32").method("MoveNext");
      T.ouvintes.push(Interceptor.attach(m.virtualAddress, { onEnter(a) { try { this.fim = T.memoria.radicalPendente && Obj(a[0]).field("<>1__state").value === 2; } catch (e) { log("intro", e); } }, onLeave() { if (this.fim) try { darRadical(); } catch (e) { log("ERRO no radical", e); } } })); }
    const ACOES = { TT2_Capuz: i => liberarSecretos(i), TT2_Velocidade: trocarVelocidade, TT2_Conquistas: abrirConquistas, TT2_Estrelas: ativarEstrelas, TT2_PinturasSecretas: i => { liberarPinturas(true); avisar(i, PRONTO); },
        TT2_PularCapuz: pularCapuz };

    // troca funcoes inteiras do jogo pelas minhas
    const trocadas = [];
    function trocar(cls, met, f) {
        const end = C(cls).method(met, 0).virtualAddress, cb = new NativeCallback(() => { try { f(); } catch (e) { log("ERRO em " + met, e); } }, "void", ["pointer", "pointer"]);
        Interceptor.replace(end, cb); trocadas.push([end, cb]);
    }
    trocar("CityController", "AcquireAllCharacters", liberarBonecos);
    trocar("CityController", "UnlockAllRepaints", () => liberarPinturas(false));
    T.desligar = () => { for (const f of paradas) f(); try { for (const z of achar("CameraPinchZoomer")) { const c = casas.get(z.handle.toString()); if (c) z.field("homePosition").value.field("z").value = c; } pararEscolha(); fecharEdicao(); while (janelas.length) janelas[janelas.length - 1].fechar(); destruir(T.memoria.pular); T.memoria.pular = null; for (const n of ["TT2_Redistribuir", "TT2_Rede", "TT2_Saves", "TT2_Painel", "TT2_PularCapuz"]) for (;;) { const g = C("UnityEngine.GameObject").method("Find", 1).invoke(Il2Cpp.string(n)); if (!T.vivo(g)) break; g.method("set_name").invoke(Il2Cpp.string("velho")); destruir(g); } } catch (e) { log("limpeza", e); } pulando = false; ajustarFator(1); for (const [e] of trocadas) Interceptor.revert(e); };

    function liberarSecretos(item) {
        const pl = jogador(), db = banco();
        for (const uid of SECRETOS) {
            if (pl.method("HasCharacter", 1).invoke(uid)) { log("ja tinha a figura", uid); continue; }
            const def = db.method("GetCharacter", 1).invoke(uid);
            if (!T.vivo(def)) { log("figura nao achada", uid); continue; }
            pl.method("AddCharacter", 1).overload("CharacterDefinition").invoke(def);
            pl.method("AcquireCharacter", 1).invoke(uid); log("figura liberada", uid, nome(def));
        }
        salvarSemChip();
        avisar(item, PRONTO);
    }
    function trocarTita(tipo, alvo) {
        const cc = C("CityController").method("get_instance").invoke(); if (!T.vivo(cc)) return log("sem cidade aberta");
        const ch = cc.field("cityCharacter").value; if (!T.vivo(ch)) return log("sem personagem");
        ch.method("SwitchToCharacter", 1).invoke(tipo);
        log("tita trocado", tipo);
        const p = pega(alvo, C("PauseScreen").type.object); if (p) p.method("HandleOnPlayClick").invoke();
    }

    // ---- tela deitada (fica na pausa, fora do Modo Veterano) ----
    const TELA = C("UnityEngine.Screen"), prefDeitado = () => C("UnityEngine.PlayerPrefs").method("GetInt", 2).invoke(Il2Cpp.string("TT2MOD_DEITADO"), 0) === 1;
    const estaDeitado = () => TELA.method("get_width", 0).invoke() > TELA.method("get_height", 0).invoke();
    let girando = false, ladoDeitado = 3;
    { let vivo = true; const lado = () => { if (!vivo) return; setTimeout(() => nativo(() => {   // virou o celular para o outro lado: acompanha
        try { if (prefDeitado()) { const d = C("UnityEngine.Input").method("get_deviceOrientation", 0).invoke(), n = typeof d === "number" ? d : Number(d.field("value__").value); if ((n === 3 || n === 4) && n !== ladoDeitado) { ladoDeitado = n; aplicarTela(); } } } catch (e) { log("lado", e); vivo = false; } lado(); }), 1200); }; lado(); paradas.push(() => { vivo = false; }); }
    function aplicarTela() {   // deitada: vale para os dois lados
        const d = prefDeitado(); girando = true;
        try { for (const [k, v] of [["Portrait", !d], ["PortraitUpsideDown", false], ["LandscapeLeft", d], ["LandscapeRight", d]]) TELA.method("set_autorotateTo" + k, 1).invoke(v); TELA.method("set_orientation", 1).invoke(d ? ladoDeitado : 1); } finally { girando = false; }
    }
    let telaAntes = "";
    // antes da batalha o jogo deixa nomes e retrato estacionados fora da tela EM PE; deitada eles apareciam cortados nos cantos
    function esconderParados() {
        const p = achar("PreBattleController")[0]; if (!p) return; const alvos = []; for (const c of achar("UnityEngine.Transform")) { const n = nome(c); if (n === "VersusScreen_Multiplayer") for (const a of filhos(c)) for (const f of filhos(a)) { if (/^(Player|Enemy)Name$/.test(nome(f))) alvos.push(f); } else if (n === "PlayerBar") for (const f of filhos(c)) if (nome(f) === "PlayerPortrait") alvos.push(f); }
        const fs = alvos.map(f => ({ f, rs: todos(f).map(z => pega(goDe(z), C("UnityEngine.Renderer").type.object)).filter(Boolean), on: null })); if (!fs.length) return; log("nomes estacionados:", fs.length);
        animar("parados", () => { if (!T.vivo(fs[0].f)) return false; const d = estaDeitado(); for (const o of fs) { if (!T.vivo(o.f)) continue; const on = !d || Math.abs(o.f.method("get_localPosition").invoke().field("x").value) < 330; if (on === o.on) continue; o.on = on; for (const r of o.rs) if (T.vivo(r)) r.method("set_enabled").invoke(on); } return true; });
    }
    // batalha deitada: sobra tela dos lados e os dois ficavam grudados no meio. A lente de cada camera desloca a imagem (nao muda a luta); some nos golpes de tela cheia
    function abrirEspaco() {
        const sc = achar("SplitCameras")[0]; if (!sc) return; const M = T.memoria; let atual = 0; const lados = [["player1Camera", 1], ["player2Camera", -1]].map(([k, l]) => ({ l, cs: ["camera", "fxCamera", "iconCamera"].map(c => sc.field(k).value.field(c).value).filter(c => !c.isNull()).map(c => guarda(c)) }));
        const uma = (tela, cam) => { const f = trans(sc.field(tela).value), v = f.method("get_localPosition").invoke(); return { f: guarda(f), ct: guarda(trans(goDe(cam))), b: ["x", "y", "z"].map(k => v.field(k).value) }; };
        lados[0].m = uma("mainCameraMask", lados[0].cs[0]); lados[1].m = uma("secondaryCameraMask", lados[1].cs[0]); log("batalha: cameras", lados.map(x => x.cs.length).join());
        animar("espaco", () => { if (!T.vivo(sc)) return false; const quer = estaDeitado() && sc.method("get_isSplit").invoke() ? (M.espaco || 0.36) : 0; if (atual === quer && quer === 0) return true;
            atual += (quer - atual) * 0.2; if (Math.abs(quer - atual) < 0.004) atual = quer;
            for (const x of lados) for (const c of x.cs) { if (!T.vivo(c)) continue; c.method("ResetProjectionMatrix", 0).invoke(); if (!atual) continue; const m = c.method("get_projectionMatrix", 0).invoke(); m.field("m02").value = atual * x.l; c.method("set_projectionMatrix", 1).invoke(m); if (c === x.cs[0]) x.m00 = m.field("m00").value; }
            for (const x of lados) { const { f, ct, b } = x.m; if (!T.vivo(f) || !T.vivo(ct)) continue; f.method("set_localPosition").invoke(v3(...b)); if (!atual) continue;   // a mascara da divisao fica onde estava
                const p = f.method("get_position").invoke(), z = ct.method("InverseTransformPoint", 1).invoke(p).field("z").value, d = ct.method("get_right").invoke(), k = atual * x.l * z / x.m00; f.method("set_position").invoke(v3(...["x", "y", "z"].map(q => p.field(q).value + d.field(q).value * k))); }
            return true; });
    }
    { const ver = () => setTimeout(() => nativo(() => { try { if (cena() === "Battle") abrirEspaco(); } catch (e) { log("espaco", e); } }), 300); T.gancho("BattleController", "Awake", 0, { sai() { ver(); } }); ver(); }
    { const ver = () => setTimeout(() => nativo(() => { try { if (/^PreBattle/.test(cena())) esconderParados(); } catch (e) { log("parados", e); } }), 150); T.gancho("PreBattleController", "Start", 0, { sai() { ver(); } }); ver(); }
    function arrumarCantos() {
        try { afastarMenus(); } catch (e) { log("menus", e); }
        let n = 0; for (const a of achar("tk2dCameraAnchor", true)) try { a.method("ForceUpdateTransform", 0).invoke(); n++; } catch (e) { }
        for (const a of achar("tk2dCameraAnchorOffsetDeviceOverride")) try { a.method("ForceOffsetUpdate", 0).invoke(); } catch (e) { }
        for (const p of achar("PauseScreen")) escurecerTudo(p); try { medidasDaTela(); } catch (e) { log("medidas", e); } return n;
    }
    function mascaraNoticia() {   // a faixa vai ate o relogio e o texto sai de tras dele, como na tela em pe
        const d = estaDeitado(), M = T.memoria;
        for (const c of achar("Communicator")) {
            const tk = c.field("newsTicker").value, mq = c.field("newsTickerMarquee").value; if (!T.vivo(tk) || !T.vivo(mq)) continue;
            for (const g of filhos(trans(tk))) for (const f of filhos(g)) if (nome(f) === "Sliced Sprite") {
                const sp = pega(goDe(f), C("tk2dSlicedSprite").type.object); if (!sp) continue; const v = sp.method("get_dimensions").invoke(); if (!M.faixaNot) M.faixaNot = v.field("x").value;
                const q = C("UnityEngine.Vector2").alloc(); q.field("x").value = M.faixaNot * (d ? 3.25 : 1); q.field("y").value = v.field("y").value; sp.method("set_dimensions").invoke(q.unbox());
            }
            const r = mq.field("resetPosition").value.field("x"); if (r.value) r.value = d ? 960 : 300;
            for (const an of filhos(trans(goDe(c)))) for (const f of filhos(an)) if (nome(f) === "TickerMask_Right") f.method("set_localScale").invoke(v3(1, 1, 1));
            // a mascara que esconde a missao tapava o meio da faixa: a noticia e desenhada antes dela
            for (const g of filhos(trans(tk))) for (const f of filhos(g)) { const o = { "Sliced Sprite": -3, header: -2, Description: -2 }[nome(f)]; if (!o) continue; const re = pega(goDe(f), C("UnityEngine.Renderer").type.object); if (re) re.method("set_sortingOrder").invoke(d ? o : 0); }
            for (const g of filhos(trans(tk))) for (const f of filhos(g)) if (nome(f) === "TT2_Mascara") destruir(goDe(f));
        }
    }
    T.gancho("Marquee", "ResetPosition", 0, { entra() { try { mascaraNoticia(); } catch (e) { log("faixa", e); } } });
    function lugarServidor() { for (const m of achar("FriendsListMenu")) for (const r of filhos(trans(goDe(m)))) if (nome(r) === "TT2_Rede") for (const b of filhos(r)) if (nome(b) === "Servidor") b.method("set_localPosition").invoke(estaDeitado() ? v3(-2, -224, -4) : v3(-2, -246, -4)); }
    function medidasDaTela() {
        lugarServidor(); mascaraNoticia();
        for (const i of achar("LandmarkIcon", true)) try { i.field("_screenWidth").value = TELA.method("get_width", 0).invoke(); i.field("_screenHeight").value = TELA.method("get_height", 0).invoke(); } catch (e) { }
        for (const r of achar("UnityEngine.SpriteRenderer", true)) { const g = goDe(r); if (nome(g) !== "gradienttest") continue; const t = trans(g), e = t.method("get_localScale").invoke(), x = e.field("x").value; if (!T.memoria.sombra) T.memoria.sombra = x; t.method("set_localScale").invoke(v3(T.memoria.sombra * (estaDeitado() ? 3 : 1), e.field("y").value, 1)); }
    }
    // deitada, o fundo escuro da pausa cobria so o meio
    function escurecerTudo(ps) {
        const d = estaDeitado(), f = ps.field("blackFade").value; if (!T.vivo(f)) return;
        const t = trans(goDe(f)), p = t.method("get_localPosition").invoke(); t.method("set_localScale").invoke(v3(1, 1, 1)); t.method("set_localPosition").invoke(v3(d ? -1000 : -260, p.field("y").value, p.field("z").value));   // tem 2000 de largura e comeca na esquerda
        for (const b of filhos(trans(goDe(ps)))) if (nome(b) === "Backing") for (const x of filhos(b)) {
            if (nome(x) === "Backing") x.method("set_localScale").invoke(v3(d ? 2.3 : 1, 1, 1));
            else if (nome(x).startsWith("Tiled Sprite")) { const c = pega(goDe(x), C("tk2dTiledSprite").type.object); if (!c) continue; const v = c.method("get_dimensions").invoke(); T.memoria.faixa = T.memoria.faixa || v.field("x").value; const q = C("UnityEngine.Vector2").alloc(); q.field("x").value = T.memoria.faixa * (d ? 2.1 : 1); q.field("y").value = v.field("y").value; c.method("set_dimensions").invoke(q.unbox()); }
        }
    }
    { let vivo = true; const olhar = () => { if (!vivo) return; setTimeout(() => nativo(() => {
        try { const w = TELA.method("get_width", 0).invoke(), h = TELA.method("get_height", 0).invoke(), k = w + "x" + h; if (telaAntes && k !== telaAntes) { log("tela mudou para", k, "| cantos:", arrumarCantos()); for (const ms of [350, 1200]) setTimeout(() => nativo(arrumarCantos), ms); } telaAntes = k; } catch (e) { log("cantos", e); } olhar(); }), 300); }; olhar(); paradas.push(() => { vivo = false; }); }
    // afastar com dois dedos: normal -> longe -> bem longe -> mapa; aproximar volta um nivel por vez
    const ZOOMS = [1, 1.45, 2]; const nivelZoom = v => { const P = C("UnityEngine.PlayerPrefs"); if (v === undefined) return Math.min(ZOOMS.length - 1, P.method("GetInt", 2).invoke(Il2Cpp.string("TT2MOD_ZOOM"), 0)); P.method("SetInt", 2).invoke(Il2Cpp.string("TT2MOD_ZOOM"), v); return v; };
    const casas = new Map();
    function aplicarZoom(z, n) {   // z = CameraPinchZoomer; a casa e onde a camera descansa
        const k = z.handle.toString(), c = z.field("homePosition").value, d = c.field("z"); if (!casas.has(k)) casas.set(k, d.value); d.value = casas.get(k) * ZOOMS[n];
        if (!z.field("_isZoomedOut").value) { const t = z.field("_targetPosition").value; for (const e of ["x", "y", "z"]) t.field(e).value = c.field(e).value; }
    }
    T.gancho("CameraPinchZoomer", "HandleScaleCompleted", 2, { entra(a) {
        this.z = null; const z = Obj(a[0]); if (z.field("_isZoomedOut").value) return; const l = z.field("deltas").value; if (l.isNull()) return; const n = l.method("get_Count").invoke(), g = l.method("get_Item", 1); let soma = 0; for (let i = Math.max(0, n - 12); i < n; i++) soma += g.invoke(i);
        const lim = z.field("swipeDistance").value, atual = nivelZoom(); if (Math.abs(soma) < lim * 0.5) return; const novo = soma < 0 ? atual + 1 : atual - 1; if (novo < 0 || novo >= ZOOMS.length) return;   // no ultimo nivel, afastar de novo abre o mapa
        this.z = z; this.lim = lim; z.field("swipeDistance").value = 1e9; nivelZoom(novo); aplicarZoom(z, novo); log("zoom da cidade", ZOOMS[novo]);
    }, sai() { if (this.z) { this.z.field("swipeDistance").value = this.lim; aplicarZoom(this.z, nivelZoom()); } } });
    T.gancho("CameraPinchZoomer", "Awake", 0, { entra(a) { this.o = a[0]; }, sai() { casas.clear(); try { const n = nivelZoom(); if (n) aplicarZoom(Obj(this.o), n); } catch (e) { log("zoom", e); } } });
    // deitada, a camera do segundo menu enxergava o canto do primeiro (o botao da torre caia em cima do pause): afasta as duas
    function afastarMenus() {
        if (!estaDeitado() || !achar("CityController").length) return;
        for (const c of achar("tk2dCamera")) { const g = goDe(c); if (nome(g) !== "GUICamera2") continue; const pai = trans(g).method("get_parent").invoke(); for (const f of filhos(pai)) if (["GUICamera2", "CinemaBars"].includes(nome(f))) { const p = f.method("get_localPosition").invoke(); if (p.field("x").value < 4500) { f.method("set_localPosition").invoke(v3(p.field("x").value + 3000, p.field("y").value, p.field("z").value)); log("menu afastado:", nome(f)); } } }
    }
    T.gancho("CityController", "OnEnable", 0, { sai() { try { afastarMenus(); medidasDaTela(); } catch (e) { log("menus", e); } } });
    // os videos do comeco mandam a tela voltar para em pe; quem escolheu deitada continua deitada
    T.gancho("UnityEngine.Screen", "set_orientation", 1, { entra(a) { if (!girando && prefDeitado() && a[0].toInt32() === 1) a[0] = ptr(ladoDeitado); } });
    TEXTOS.TT2_Girar = () => prefDeitado() ? ["Upright screen", "Tela em pé"] : ["Sideways screen", "Deitar a tela"];
    ACOES.TT2_Girar = item => { const P = C("UnityEngine.PlayerPrefs"); P.method("SetInt", 2).invoke(Il2Cpp.string("TT2MOD_DEITADO"), prefDeitado() ? 0 : 1); P.method("Save", 0).invoke(); aplicarTela(); rotular(goDe(item)); log("tela deitada:", prefDeitado()); };
    try { if (prefDeitado()) aplicarTela(); } catch (e) { log("tela", e); }
    // quantas unidades do menu cabem na altura (em pe a largura e sempre 384)
    const alturaVisivel = () => estaDeitado() ? 512 : 384 * TELA.method("get_height", 0).invoke() / TELA.method("get_width", 0).invoke();
    const porPixel = () => alturaVisivel() / TELA.method("get_height", 0).invoke();
    // ---- tela de pausa ----
    // botao do jogo (ou meu, TT2_) -> rotulo curto; os do jogo ficam escondidos e sao clicados por estes
    const ATALHOS = { MoreMoneyButton: ["+200 coins", "+200 moedas"], RainbowCoinsButton: ["+10 rainbow coins", "+10 moedas arco-íris"], IncreaseTimeOfDayButton: ["Change time of day", "Avançar a hora"], TT2_Velocidade: 0,
        TT2_Missoes: ["Missions", "Missões"], CompleteAllTuts: ["Complete tutorials", "Completar tutoriais"], TT2_PularLegiao: ["Skip Legion tutorials", "Pular tutoriais da Legião"], TT2_Correr: 0 };
    const LIBERAR = { UnlockAllFiguresButton: ["Figures", "Bonecos"], UnlockAllRepaints: ["Repaints", "Pinturas"], TT2_PinturasSecretas: ["Secret repaints", "Pinturas secretas"], TT2_Capuz: ["Hood & Mr. Chibi", "Capuz e Sr. Chibi"],
        UnlockAllAccessories: ["Accessories", "Acessórios"], UnlockAllModChips: ["Mod chips", "Chips"], UnlockAllTunnels: ["Tunnels", "Túneis"], TT2_Estrelas: ["Starfish path", "Caminho das estrelas"] };
    const fora = go => { const p = trans(go).method("get_localPosition").invoke(); if (p.field("x").value < 4000) lugar(go, 5000, p.field("y").value, p.field("z").value); };
    let gruposPausa = [];
    const doJogo = n => { for (const g of gruposPausa) if (T.vivo(g)) for (const f of filhos(trans(g))) if (nome(f) === n) return goDe(f); return null; };
    for (const [grupo, libera] of [[ATALHOS, false], [LIBERAR, true]]) for (const n in grupo) {
        if (n.startsWith("TT2_")) { if (grupo[n]) TEXTOS[n] = grupo[n]; continue; }
        TEXTOS["TT2_P_" + n] = grupo[n]; ACOES["TT2_P_" + n] = item => { const o = doJogo(n); if (!o) return; pega(o, tipoItem()).method("SimulateClick").invoke(); if (libera && T.vivo(item)) avisar(item, PRONTO); };
    }
    // ja liberou neste save: avisa em vez de liberar de novo (os do jogo dariam tudo repetido)
    const jaLiberado = n => { const ps = achar("PauseScreen")[0], r = TEXTOS["TT2_P_" + n] || TEXTOS[n] || ["", ""]; if (ps) perguntar(L("Já está liberado", "Already unlocked"), L(`Você já liberou "${r[1]}" neste save.`, `You already unlocked "${r[0]}" in this save.`), "OK", null, null, { h: 190, z: -440, dono: trans(goDe(ps)).method("get_parent").invoke() }); };
    const temPersonagem = u => !!jogador().method("HasCharacter", 1).invoke(u), marcaLib = n => Il2Cpp.string("TT2MOD_LIB_" + n);
    const PRONTAS = { UnlockAllFiguresButton: () => liberarBonecos(), UnlockAllRepaints: () => liberarPinturas(false), TT2_PinturasSecretas: () => liberarPinturas(true), TT2_Capuz: item => { if (SECRETOS.every(temPersonagem)) return 0; liberarSecretos(item); return 2; },
        TT2_Estrelas: item => { if (jogador().method("HasTriggered", 1).invoke(Il2Cpp.string("starfish7BwanaEnable"))) return 0; ativarEstrelas(item); return 7; } };
    for (const n in LIBERAR) {
        const k = n.startsWith("TT2_") ? n : "TT2_P_" + n;
        ACOES[k] = item => {
            if (PRONTAS[n]) { if (!PRONTAS[n](item)) return jaLiberado(n); }
            else { const SUx = C("SaveUtility"); if (SUx.method("GetInt", 2).invoke(marcaLib(n), 0)) return jaLiberado(n); const o = doJogo(n); if (!o) return; pega(o, tipoItem()).method("SimulateClick").invoke(); SUx.method("SetInt", 3).invoke(marcaLib(n), 1, true); }
            if (T.vivo(item) && n !== "TT2_Estrelas") avisar(item, PRONTO);
        };
    }
    // janelinhas de escolher, com os desenhos do proprio jogo
    function escolher(titulo, itens, passo, tam, acao) {
        const ps = achar("PauseScreen")[0]; if (!ps || janelas.length) return; const j = janela("TT2_Escolher", 350, 170, titulo, -440, null, trans(goDe(ps)).method("get_parent").invoke());
        itens.forEach(([n, rotulo, v], i) => {
            const o = doJogo(n); if (!o) return; const x = (i - (itens.length - 1) / 2) * passo, c = copiar(o); c.method("set_name").invoke(S("TT2_Opcao")); trans(c).method("SetParent", 2).invoke(j.c, false); lugar(c, x, 4, -36); escala(c, tam);   // o desenho fica 27 atras do botao
            const it = pega(c, tipoItem()), k = "TT2_C" + (++nClique); cliques.set(k, () => { som("clique"); j.fechar(); acao(v, n, ps); }); it.field("sendMessageTarget").value = c; it.field("SendMessageOnClickMethodName").value = S(k); ligar(c, true);
            texto(j.c, "Nome", rotulo, x, -46, -4, passo - 2, 18, 14, 5);
        });
        botaoUI(j.c, "Fechar", "vermelho", null, 150, 64, -6, 32, 30, () => j.fechar(), { icone: "menu_button_cancel", is: 0.42 }); naFrente(j);
    }
    TEXTOS.TT2_MaxTime = ["Max out team", "Maximizar time"]; TEXTOS.TT2_MaxTodos = ["Max out all figures", "Maximizar todos"];
    const NIVEL_MAX = 20;
    function maximizar(ch) {   // dentro das regras do jogo: 16 escolhas, no maximo 8 em cada
        const p = lerPontos(ch), tab = ch.method("get_levelTable").invoke(), n = [0, 0, 0, 0]; let falta = 16;
        for (const i of [0, 1, 2, 3]) while (falta > 0 && n[i] < 8 && n[i] < p.st[i].premios.length && comPontos(p.st[i], n[i]) < p.st[i].max) { n[i]++; falta--; }   // vida e forca primeiro
        for (const i of [0, 1, 2, 3]) while (falta > 0 && n[i] < 8 && n[i] < p.st[i].premios.length) { n[i]++; falta--; }
        const usados = [0, 0, 0, 0], ps = ordenar(n).map(i => p.st[i].premios[usados[i]++].uid), sel = []; for (let nv = 2; nv <= NIVEL_MAX; nv++) sel.push(nv === 3 ? 26 : nv === 5 ? 29 : nv === 10 ? 97 : ps.shift());
        const d = ch.method("GetCharacterData").invoke(), l = d.field("selectedRewards").value; l.method("Clear").invoke(); for (const u of sel) if (u !== undefined) l.method("Add").invoke(u);
        d.field("level").value = NIVEL_MAX; d.field("xp").value = tab.method("GetXPByLevel", 1).invoke(NIVEL_MAX); d.field("lastRewardLevel").value = NIVEL_MAX; d.field("modChipUnlocked").value = true; d.field("shinyRank").value = 3; d.field("shinyPoints").value = Math.max(300, d.field("shinyPoints").value); p.st.forEach((s, i) => { d.field(s.tier).value = n[i]; });
        ch.method("Init", 1).invoke(d);
    }
    function maximizarLista(l, item) {   // quem ja esta no 20 fica como esta (nao perde os pontos escolhidos)
        const falta = l.filter(c => T.vivoObj(c) && (c.method("get_level").invoke() < NIVEL_MAX || c.method("get_shinyRank").invoke() < 3)); let n = 0;
        for (const c of falta) try { if (c.method("get_level").invoke() < NIVEL_MAX) maximizar(c); else { c.field("_shinyRank").value = 3; c.field("_shinyPoints").value = Math.max(300, c.field("_shinyPoints").value); } n++; } catch (e) { log("maximizar", e); }
        if (n) { salvarSemChip(); SU().method("Save", 0).invoke(); }
        log("maximizados", n, "de", l.length); if (T.vivo(item)) avisar(item, n ? [`${n} maxed out`, `${n} no máximo`] : ["Already at max", "Já no máximo"]);
    }
    ACOES.TT2_MaxTime = item => maximizarLista(lista(jogador().field("_activeParty").value), item);
    ACOES.TT2_MaxTodos = item => perguntarNaPausa(L("Maximizar todos?", "Max out all?"), L("Todos os seus bonecos vão para o nível 20, com as habilidades douradas. Não dá para desfazer.", "All your figures go to level 20 with golden abilities. This can't be undone."), L("Maximizar", "Max out"), () => nativo(() => maximizarLista(lista(jogador().method("get_characters").invoke()), item)));
    ACOES.TT2_Missoes = () => abrirMissoes();
    // correr na cidade: a mesma velocidade do mod do Flash, sem a animacao
    const CORRER = [1, 2, 3.5, 5]; let corre = null; const correr = () => corre === null ? corre = CORRER[C("UnityEngine.PlayerPrefs").method("GetInt", 2).invoke(Il2Cpp.string("TT2MOD_CORRER"), 0)] || 1 : corre;
    TEXTOS.TT2_Correr = () => { const v = String(correr()); return [`Run: ${v}x`, `Correr: ${v.replace(".", ",")}x`]; };
    const velBase = c => c.field("baseMoveSpeed").value || (T.memoria.velBase = T.memoria.velBase || c.field("moveSpeed").value);
    ACOES.TT2_Correr = item => {
        const P = C("UnityEngine.PlayerPrefs"), i = CORRER.indexOf(correr()); P.method("SetInt", 2).invoke(Il2Cpp.string("TT2MOD_CORRER"), (i + 1) % CORRER.length); corre = null; P.method("Save", 0).invoke(); rotular(goDe(item));
        for (const c of achar("CityCharacter")) c.method("SetMoveSpeed", 1).invoke(velBase(c) * correr());
    };
    for (const [m, n] of [["Move", 2], ["MoveToTappedPoint", 1]]) T.gancho("CityCharacter", m, n, { entra(a) { const f = correr(); if (f > 1) { const c = Obj(a[0]); c.field("moveSpeed").value = velBase(c) * f; } } });
    TEXTOS.TT2_TrocarTita = ["Switch Titan", "Trocar Titã"]; TEXTOS.TT2_TrocarCidade = ["Switch City", "Trocar cidade"];
    ACOES.TT2_TrocarTita = () => escolher(L("Trocar Titã", "Switch Titan"), [["Robin", "Robin", 1], ["BeastBoy", L("Mutano", "Beast Boy"), 2], ["Raven", L("Ravena", "Raven"), 4], ["Starfire", L("Estelar", "Starfire"), 8], ["Cyborg", L("Ciborgue", "Cyborg"), 16]].map(([a, b, c]) => ["CityCharacterSelect" + a, b, c]), 64, 1.25,
        (tipo, n, ps) => trocarTita(tipo, goDe(ps)));
    ACOES.TT2_TrocarCidade = () => escolher(L("Trocar cidade", "Switch City"), [["JumpCity", "Jump City"], ["Gotham", "Gotham"], ["Metropolis", L("Metrópolis", "Metropolis")]], 104, 1.7,
        (v, n) => { const o = doJogo(n); if (o) pega(o, tipoItem()).method("SimulateClick").invoke(); });
    // dia que o jogo acha que e: soma dias na conta de DateTime.UtcNow, sem mexer no relogio do celular
    const DIAS = "TT2MOD_DIAS", dias = () => C("UnityEngine.PlayerPrefs").method("GetInt", 2).invoke(Il2Cpp.string(DIAS), 0);
    function usarDias(n) {
        const f = C("System.DateTime").method("get_UtcNow", 0).virtualAddress; if (!f.add) return; const p = f.add(0x54);
        let v = 504911232000000000n + BigInt(n) * 864000000000n; if (n) v = (v + 0x8000n) >> 16n << 16n;   // as 3 instrucoes guardam a constante sem os 16 bits de baixo (6 ms)
        const h = i => Number(v >> BigInt(16 * i) & 0xffffn), i1 = (0xd2a00008 | h(1) << 5) >>> 0, i2 = (0xf2c00008 | h(2) << 5) >>> 0, i3 = (0xf2e00008 | h(3) << 5) >>> 0;
        if ((p.readU32() & 0xffe0001f) >>> 0 !== 0xd2a00008 || (p.add(4).readU32() & 0xffe0001f) >>> 0 !== 0xf2c00008 || (p.add(12).readU32() & 0xffe0001f) >>> 0 !== 0xf2e00008) return log("dias: o codigo do jogo nao e o esperado");
        Memory.patchCode(p, 16, c => { c.writeU32(i1); c.add(4).writeU32(i2); c.add(12).writeU32(i3); });
    }
    const hojeJogo = () => { const d = new Date(Date.now() + dias() * 864e5), z = x => String(x).padStart(2, "0"); return L(`${z(d.getDate())}/${z(d.getMonth() + 1)}/${d.getFullYear()}`, `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`); };
    const mudarDias = n => { const P = C("UnityEngine.PlayerPrefs"); P.method("SetInt", 2).invoke(Il2Cpp.string(DIAS), n); P.method("Save", 0).invoke(); usarDias(n); log("dias a mais:", n, "| data do jogo:", C("System.DateTime").method("get_Now").invoke().method("ToString", 0).invoke().content); };
    function escolherDia(dono) {
        if (janelas.length) return; const j = janela("TT2_Dias", 312, 330, L("Data da vida real", "Real-life date"), -160, null, dono);
        const sobra = () => { const n = dias(); return n ? L(`${n} ${n === 1 ? "dia" : "dias"} na frente da data verdadeira`, `${n} ${n === 1 ? "day" : "days"} ahead of the real date`) : L("Igual à data verdadeira", "Same as the real date"); };
        texto(j.c, "Explica", L("Faz o jogo achar que os dias passaram de verdade, como se você mudasse a data do celular. O relógio do celular continua certo.\n\nServe para as missões diárias e os bonecos raros do Charada. Não muda o dia e a noite da cidade.", "Makes the game think real days have passed, as if you changed your phone's date. Your phone's clock stays right.\n\nIt affects daily missions and the Riddler's rare figures. It doesn't change day and night in the city."), 0, 70, -4, 276, 96, 14, 5, { quebra: true, min: 8 });
        const td = texto(j.c, "Data", hojeJogo(), 0, 2, -4, 276, 32, 28, 5, { cor: AMARELO }), ts = texto(j.c, "Sobra", sobra(), 0, -24, -4, 290, 18, 13, 5);
        const ir = n => { mudarDias(n); mudar(td, hojeJogo()); mudar(ts, sobra()); mudar(diaIcone, diaDoMes()); };
        botaoUI(j.c, "Mais1", "verde", L("+1 dia", "+1 day"), -70, -62, -4, 132, 38, () => ir(dias() + 1), { tam: 19 }); botaoUI(j.c, "Mais7", "verde", L("+7 dias", "+7 days"), 70, -62, -4, 132, 38, () => ir(dias() + 7), { tam: 19 });
        botaoUI(j.c, "Hoje", "roxo", L("Voltar para a data certa", "Back to the real date"), 0, -106, -4, 240, 36, () => ir(0), { tam: 18 });
        botaoUI(j.c, "Fechar", "vermelho", null, 131, 144, -6, 32, 30, () => j.fechar(), { icone: "menu_button_cancel", is: 0.42 }); naFrente(j);
    }
    let diaIcone = null; const diaDoMes = () => String(new Date(Date.now() + dias() * 864e5).getDate());
    // quarto botao no menu do Charada: copia do de Bonecos Raros, um degrau abaixo
    function botaoData(loja) {
        if (!T.vivo(loja)) return; const m = loja.field("mainMenu").value, b = m.field("figuresButton").value, c = m.field("repaintTokensButton").value; if (!T.vivo(b) || !T.vivo(c)) return;
        const pai = trans(goDe(b)).method("get_parent").invoke(); for (const f of filhos(pai)) if (nome(f) === "TT2_Data") destruir(goDe(f)); if (!veterano()) return;
        const go = copiar(goDe(b)), pb = trans(goDe(b)).method("get_localPosition").invoke(), pc = trans(goDe(c)).method("get_localPosition").invoke(); go.method("set_name").invoke(S("TT2_Data")); trans(go).method("SetParent", 2).invoke(pai, false);
        const v = (p, k) => p.field(k).value; lugar(go, v(pb, "x"), v(pb, "y") * 2 - v(pc, "y"), v(pb, "z"));
        const k = "TT2_C" + (++nClique); cliques.set(k, () => { som("clique"); escolherDia(trans(goDe(m)).method("get_parent").invoke()); });   // a loja tem camera propria
        for (const x of todos(trans(go), 4)) { const g = goDe(x), it = pega(g, tipoItem()), lt = pega(g, C("LocalizedText").type.object), tm = pega(g, tipoTMP()); if (it) { it.field("sendMessageTarget").value = go; it.field("SendMessageOnClickMethodName").value = S(k); } if (lt) lt.field("ignoreKey").value = true; if (tm) { const t = L("DATA DA VIDA REAL", "REAL-LIFE DATE"); mudar(tm, t); animar("nomeData", () => { mudar(tm, t); return false; }); } }
        for (const x of todos(trans(go), 3)) if (nome(x) === "icon") {   // o jogo nao tem desenho de calendario: folha branca, topo vermelho e o dia
            const sp = pega(goDe(x), C("tk2dSprite").type.object); if (sp) destruir(sp); const mr = pega(goDe(x), C("UnityEngine.MeshRenderer").type.object); if (mr) mr.method("set_enabled").invoke(false);
            const c = vazio(x, "TT2_Calendario", 0, 0, 0, 5), ct = trans(c); sprite(ct, "Borda", "color_white", 0, 0, 0, 44, 46, 5, [0.2, 0.2, 0.2, 0.2], [0.17, 0.05, 0.25]); sprite(ct, "Folha", "color_white", 0, 0, -0.3, 39, 41, 5, [0.2, 0.2, 0.2, 0.2], [1, 1, 1]); sprite(ct, "Topo", "color_white", 0, 14.5, -0.6, 39, 12, 5, [0.2, 0.2, 0.2, 0.2], [0.9, 0.2, 0.2]);
            for (const px of [-10, 10]) sprite(ct, "Argola", "color_white", px, 20, -0.9, 4, 9, 5, [0.2, 0.2, 0.2, 0.2], [0.17, 0.05, 0.25]);
            diaIcone = texto(ct, "Dia", diaDoMes(), 0, -6, -1.2, 36, 27, 24, 5, { cor: [0.17, 0.05, 0.25], semContorno: true });
        }
        log("botao da data na loja", trans(go).method("get_position").invoke().toString());
    }
    T.gancho("RiddlerShopController", "OnEnable", 0, { entra(a) { this.l = a[0]; }, sai() { const p = this.l; T.principal(() => { try { botaoData(Obj(p)); } catch (e) { log("data", e); } }); } });
    // ---- telas de carregamento mais rapidas ----
    { const A = C("UnityEngine.Application"); let ini = 0, envio = null;
      try { const mod = Process.getModuleByName("libil2cpp.so"), acha = new NativeFunction(mod.getExportByName("il2cpp_resolve_icall"), "pointer", ["pointer"], LIVRE), p = acha(Memory.allocUtf8String("UnityEngine.QualitySettings::set_asyncUploadTimeSlice(System.Int32)")); if (!p.isNull()) envio = new NativeFunction(p, "void", ["int"], LIVRE); } catch (e) { }
      T.gancho("LoadingScreenCover", "Awake", 0, { entra(a) { this.o = a[0]; }, sai() {
          const an = Obj(this.o).field("animator").value; if (T.vivo(an)) an.method("set_speed").invoke(5); ini = Date.now(); A.method("set_backgroundLoadingPriority").invoke(4); if (envio) envio(16);
      } });
      T.gancho("LoadingScreenCover", "OnDestroy", 0, { entra() { A.method("set_backgroundLoadingPriority").invoke(1); if (envio) envio(2); if (ini) log("carregamento:", ((Date.now() - ini) / 1000).toFixed(2) + " s", cena()); ini = 0; } }); }
    
    try { usarDias(dias()); } catch (e) { log("dias", e); }
    function montarVeterano(gs, esq) {
        gruposPausa = gs; const pai = trans(esq); let p = null; for (const f of filhos(pai)) if (nome(f) === "TT2_Painel") p = goDe(f);
        if (!p) p = vazio(pai, "TT2_Painel", 0, 0, 0, 5); const t = trans(p);
        const centro = () => { const a = pai.method("get_parent").invoke().method("get_localPosition").invoke(); const e = estaDeitado() ? 0.92 : 1; escala(p, e); lugar(p, -a.field("x").value, -a.field("y").value + (estaDeitado() ? 4 : 0), 0); };   // coordenadas a partir do meio da tela
        centro(); let q = 0; animar("painel", () => { if (!T.vivo(p) || ++q > 30) return false; centro(); return true; });
        for (const g of gs) for (const f of filhos(trans(g))) {
            const n = nome(f), go = goDe(f); if (n.startsWith("TT2_")) continue;
            fora(go);   // o jogo devolve o tamanho ao reabrir, mas nao a posicao
        }
        const grade = (id, tit, itens, y, sobe = 0) => {
            let tem = false; for (const f of filhos(t)) if (nome(f) === id) tem = true; if (!tem) texto(t, id, tit, 0, y + sobe, -33, 200, 18, 15, 5, { cor: AMARELO });
            Object.keys(itens).filter(n => n.startsWith("TT2_") || doJogo(n)).forEach((n, i, l) => { const c = i % 4, r = i - c, tres = l.length - r === 3; botao(n.startsWith("TT2_") ? n : "TT2_P_" + n, t, tres ? -125.5 + 125.5 * c : -141 + 94 * c, y - 27 - 37 * r / 4, -33, tres ? 121 : 90, 33); });
        };
        // os tres de ir para algum lugar: maiores e com figura
        const grandes = [["TT2_TrocarTita", () => doJogo("CityCharacterSelectRobin"), (g, o) => copiaFigura(g, o, 34)], ["TT2_TrocarCidade", () => doJogo("Gotham"), (g, o) => copiaFigura(g, o, 42)], ["TT2_Lojas", () => achar("CityController").length > 0, g => fotoLoja(g, 16, 0, 0, 0, 44, 33)]];
        grandes.forEach(([n, tem, figuraDe], i) => { const o = tem(); if (!o) return; const b = botao(n, t, -125.5 + 125.5 * i, 223, -33, 121, 46, "roxo", { dx: 23, tam: 16 }); if ([...filhos(trans(b))].some(f => nome(f) === "Figura")) return; const g = vazio(trans(b), "Figura", -35, 0, -3, 5); try { figuraDe(trans(g), o); } catch (e) { log("figura do botao", n, e); } });
        botao("TT2_MaxTime", t, -125.5, -250, -33, 121, 33); botao("TT2_MaxTodos", t, 0, -250, -33, 121, 33); botao("TT2_Chips", t, 125.5, -250, -33, 121, 33);
        grade("TT2_Titulo1", L("ATALHOS", "SHORTCUTS"), ATALHOS, 206, 51); grade("TT2_Titulo2", L("LIBERAR", "UNLOCK"), LIBERAR, -146);
    }
    function arrumarPausa(ps) {
        const go = goDe(ps), raiz = trans(go), grupos = ps.field("debugButtonGroups").value;
        for (const f of filhos(raiz)) if (nome(f) === "Header") { const h = pega(goDe(f), tipoTMP()); if (h) { const x = h.method("get_font").invoke(); if (T.vivo(x)) T.memoria.fonteBoa = guarda(x); } }
        const gs = []; if (!grupos.isNull()) for (const g of grupos) if (T.vivo(g)) gs.push(guarda(g));
        const esq = gs.find(g => nome(trans(g).method("get_parent").invoke()) === "Anchor (LowerLeft)"), alternar = ps.field("debugToggleBtn").value;
        // conquistas nao estragam o jogo: ficam na pausa normal, ao lado dos botoes de som
        const alto = [...filhos(raiz)].find(f => nome(f) === "Anchor (UpperLeft)"); if (alto && T.vivo(alternar) && achar("CityController").length) { botao("TT2_Conquistas", alto, 180, -27, -2, 86, 32, "roxo"); botao("TT2_Girar", alto, 180, -62, -2, 86, 32, "roxo"); }
        if (esq && T.vivo(alternar)) montarVeterano(gs, esq); else for (const g of gs) for (const f of filhos(trans(g))) tratar(goDe(f));
        const bt = ps.field("debugToggleBtn").value; if (T.vivo(bt)) rotular(goDe(bt));
    }

    // =====================================================================================================
    //  KIT DE TELAS: janelas, botoes e textos feitos com os sprites e a fonte do proprio jogo
    // =====================================================================================================
    const L = (pt, en) => portugues() ? pt : en;
    const S = s => { const x = Il2Cpp.string(s); breve(x.object || Obj(x.handle || x)); return x; };
    const NADA = ptr(0);
    function valor(cls, campos) { const o = breve(C(cls).alloc()); for (const k in campos) o.field(k).value = campos[k]; return o.unbox(); }
    const v3 = (x, y, z) => valor("UnityEngine.Vector3", { x, y, z }), v2 = (x, y) => valor("UnityEngine.Vector2", { x, y });
    const cor = (r, g, b, a = 1) => valor("UnityEngine.Color", { r, g, b, a });
    const BRANCO = [1, 1, 1], PRETO = [0, 0, 0], AMARELO = [1, 0.87, 0.1], VERMELHO = [1, 0.2, 0.2], VERDE = [0.35, 1, 0.35], AZUL_ESCURO = [0.05, 0.09, 0.2];
    const destruir = o => { if (T.vivo(o)) C("UnityEngine.Object").method("Destroy", 2).invoke(o, 0); };
    const por = (go, cls) => guarda(go.method("AddComponent", 1).invoke(C(cls).type.object));
    const lugar = (go, x, y, z) => trans(go).method("set_localPosition").invoke(v3(x, y, z));
    const escala = (go, s) => trans(go).method("set_localScale").invoke(v3(s, s, 1));
    const ligar = (go, v) => { if (T.vivo(go)) go.method("SetActive").invoke(v); };

    // uma acao por quadro, tambem com o jogo pausado
    const animacoes = new Map(); let rodandoQuadro = false;
    function quadro() {
        rodandoQuadro = false;
        for (const [k, f] of [...animacoes]) { let segue = false; try { segue = f() !== false; } catch (e) { log("ERRO na animacao " + k, e); } if (!segue && animacoes.get(k) === f) animacoes.delete(k); }
        pedirQuadro();
    }
    function pedirQuadro() { if (animacoes.size && !rodandoQuadro) { rodandoQuadro = true; T.principal(quadro); } }
    function animar(k, f) { animacoes.set(k, f); pedirQuadro(); }

    function colecao() {   // GUISpriteCollection: existe na cidade e na torre
        if (T.vivo(T.memoria.colecao)) return T.memoria.colecao;
        for (const c of achar("tk2dSpriteCollectionData", true)) if (c.field("spriteCollectionName").value.content === "GUISpriteCollection" && !!c.field("hasPlatformData").value) return T.memoria.colecao = guarda(c);
        throw new Error("colecao de sprites da interface nao achada");
    }
    const recurso = (caminho, cls) => guarda(C("UnityEngine.Resources").method("Load", 2).invoke(S(caminho), C(cls).type.object));
    function fonteJogo() {
        if (T.vivo(T.memoria.fonteUI)) return T.memoria.fonteUI;
        return T.memoria.fonteUI = recurso("Fonts/FREDFREDBURGERHEADLINE-BLACK SDF", "TMPro.TMP_FontAsset");
    }
    function vazio(pai, n, x, y, z, camada) {
        const go = guarda(C("UnityEngine.GameObject").alloc()); go.method(".ctor", 1).invoke(S(n));
        trans(go).method("SetParent", 2).invoke(pai, false); go.method("set_layer").invoke(camada); lugar(go, x, y, z); return go;
    }
    // ---- estilo da Legiao do Mal: tudo que o mod abre no modo online usa as pecas de la (TV, caixas verdes) ----
    const naLegiao = () => cena() === "LegionOfDoomMode";
    function colecaoLegiao() {
        if (T.vivo(T.memoria.colLegiao)) return T.memoria.colLegiao; const lod = achar("LegionOfDoomController")[0]; if (!lod) return null;
        for (const f of todos(trans(lod.field("baseMenu").value))) { const sp = pega(goDe(f), C("tk2dSprite").type.object); if (sp) return T.memoria.colLegiao = guarda(sp.method("get_Collection").invoke()); }
        return null;
    }
    const COR_LEGIAO = { verde: [0.42, 1, 0.6], roxo: [0.8, 0.64, 1], amarelo: [1, 0.88, 0.35], azul: [0.55, 0.82, 1], vermelho: [1, 0.55, 0.48], rosa: [1, 0.6, 0.85], cinza: [0.8, 0.85, 0.8] }, VERDE_TV = [0.38, 0.85, 0.55];
    // borda: fracao do sprite que nao estica [esquerda, baixo, direita, cima]
    // os desenhos da Legiao usam um material que as mascaras da lista de amigos recortam; os do mod trocam por um igual, sem recorte
    const filaMascara = [];
    function semMascara(go) {
        filaMascara.push(go); animar("semMascara", () => {
            const M = T.memoria.matSemMascara = T.memoria.matSemMascara || new Map(), RT = C("UnityEngine.MeshRenderer").type.object;
            for (const g of filaMascara.splice(0)) { if (!T.vivo(g)) continue; const re = pega(g, RT), m = re && re.method("get_sharedMaterial").invoke(); if (!m || m.isNull()) continue; const k = m.handle.toString(); let n = M.get(k);
                if (!n || !T.vivo(n)) { if (!/Stencil/.test(m.method("get_shader").invoke().method("get_name").invoke().content)) continue; n = guarda(C("UnityEngine.Material").alloc()); n.method(".ctor", 1).overload("UnityEngine.Material").invoke(m); n.method("set_shader").invoke(C("UnityEngine.Shader").method("Find", 1).invoke(S("tk2d/BlendVertexColor"))); n.method("set_hideFlags").invoke(C("UnityEngine.HideFlags").field("DontUnloadUnusedAsset").value); M.set(k, n); }
                re.method("set_sharedMaterial").invoke(n); }
            return filaMascara.length > 0; });
    }
    function sprite(pai, n, nomeSprite, x, y, z, w, h, camada, borda = [0.25, 0.25, 0.25, 0.25], tinta) {
        const go = vazio(pai, n, x, y, z, camada), sp = por(go, "tk2dSlicedSprite");
        sp.method("SetSprite", 2).overload("tk2dSpriteCollectionData", "System.String").invoke(/^(multiplayermenu|choosename)_/.test(nomeSprite) ? colecaoLegiao() : colecao(), S(nomeSprite));
        sp.method("SetBorder").invoke(...borda); sp.method("set_anchor").invoke(4); sp.method("set_dimensions").invoke(v2(w, h));
        if (tinta) sp.method("set_color").invoke(cor(...tinta));
        if (/^(multiplayermenu|choosename)_/.test(nomeSprite)) semMascara(go);
        return go;
    }
    function figura(pai, n, nomeSprite, x, y, z, s, camada, tinta) {   // sprite no tamanho original
        const go = vazio(pai, n, x, y, z, camada), sp = por(go, "tk2dSprite");
        sp.method("SetSprite", 2).overload("tk2dSpriteCollectionData", "System.String").invoke(colecao(), S(nomeSprite));
        if (tinta) sp.method("set_color").invoke(cor(...tinta)); escala(go, s); return go;
    }
    function texto(pai, n, s, x, y, z, w, h, tam, camada, op = {}) {
        const go = vazio(pai, n, x, y, z, camada), t = por(go, "TMPro.TextMeshPro"); acordar(t);
        t.method("get_rectTransform").invoke().method("set_sizeDelta").invoke(v2(w, op.tv ? h / op.tv : h)); lugar(go, x, y, z); if (op.tv) { trans(go).method("set_localScale").invoke(v3(1, op.tv, 1)); s = s.toUpperCase(); }   // tv: letra alta e maiuscula, como na Legiao
        t.method("set_font").invoke(fonteJogo()); t.method("set_isOrthographic").invoke(true);   // sem isto a letra sai 10x menor
        t.method("set_enableWordWrapping").invoke(!!op.quebra); t.method("set_alignment").invoke(op.alinha || 514);
        t.method("set_fontSizeMin").invoke(op.min || tam * 0.45); t.method("set_fontSizeMax").invoke(tam); t.method("set_fontSize").invoke(tam); t.method("set_enableAutoSizing").invoke(true);
        t.method("set_color").invoke(cor(...(op.cor || BRANCO)));
        const m = t.method("get_fontMaterial").invoke(), sc = m.method("SetColor", 2).overload("System.String", "UnityEngine.Color"), sf = m.method("SetFloat", 2).overload("System.String", "System.Single");
        sc.invoke(S("_FaceColor"), cor(1, 1, 1)); sc.invoke(S("_OutlineColor"), cor(...(op.contorno || PRETO))); sf.invoke(S("_OutlineWidth"), op.semContorno ? 0 : 0.2);
        t.method("set_text").invoke(S(s)); return t;
    }
    const mudar = (t, s) => { if (T.vivo(t)) t.method("set_text").invoke(S(trans(goDe(t)).method("get_localScale").invoke().field("y").value > 1.1 ? String(s).toUpperCase() : s)); };
    const pintar = (t, c) => { if (T.vivo(t)) t.method("set_color").invoke(cor(...c)); };

    const cliques = new Map(); let nClique = Date.now() % 1e7 * 100;
    function area(go, w, h, acao, semTween) {   // torna o objeto clicavel (ele precisa estar desligado)
        por(go, "UnityEngine.BoxCollider2D").method("set_size").invoke(v2(w, h));   // a camera dos menus so enxerga toque 2D
        const it = por(go, "tk2dUIItem"), n = "TT2_C" + (++nClique); cliques.set(n, acao);
        it.field("sendMessageTarget").value = go; it.field("SendMessageOnClickMethodName").value = S(n);
        if (!semTween) { const tw = por(go, "tk2dUITweenItem"); tw.field("uiItem").value = it; tw.field("onUpScale").value = v3(1, 1, 1); tw.field("onDownScale").value = v3(0.9, 0.9, 1); tw.field("tweenDuration").value = 0.08; }
        return it;
    }
    const CORES = { verde: "menu_button_green", rosa: "menu_battlepause_button_pink", vermelho: "gui_communicator_red_button_red", amarelo: "menu_shop_chekout_button_checkout", roxo: "menu_battlepause_button_purple", azul: "menu_squad_tab_base", cinza: "menu_squad_square" };
    function botaoUI(pai, n, estilo, s, x, y, z, w, h, acao, op = {}) {
        const cam = op.camada || 5, go = vazio(pai, n, x, y, z, cam); ligar(go, false);
        const lg = naLegiao() && !!colecaoLegiao(); if (lg) op = Object.assign({ cor: COR_LEGIAO[estilo], tv: 1.25 }, op);
        if (lg) sprite(trans(go), "Fundo", op.fundo || (estilo === "vermelho" ? "multiplayermenu_friendslist_backing_red" : "multiplayermenu_friendslist_backing"), 0, 0, 0, w, h, cam, op.bordaLg || [0.05, 0.18, 0.05, 0.18]);
        else sprite(trans(go), "Fundo", CORES[estilo], 0, 0, 0, w, h, cam, op.borda || [0.18, 0.22, 0.18, 0.22]);
        const temTexto = s ? texto(trans(go), "Texto", s, op.dx || 0, op.dy || 0, -2, w - 8 - Math.abs(op.dx || 0) * 2, h - 4, op.tam || Math.min(22, h * 0.62), cam, op) : null;
        if (op.icone) figura(trans(go), "Icone", op.icone, op.ix || 0, op.iy || 0, -2, op.is || 0.5, cam, op.itinta);
        area(go, w + 2, h + 2, () => { som("clique"); acao(); }); ligar(go, true); return { go, texto: temTexto };
    }
    function som(qual) {
        try {
            if (qual === "erro") return C("GFAudioManager").method("get_instance").invoke().method("PlayClipFromResources", 8).invoke(S("Audio/SFX/sfx_battle_abilitynotready"), S(""), S(""), 1, 0, false, true, true);
            for (const si of achar("tk2dUISoundItem")) for (const c of ["downButtonSound", "clickButtonSound", "upButtonSound", "releaseButtonSound"]) { const clip = si.field(c).value; if (!clip.isNull()) return si.method("PlaySound", 1).invoke(clip); }
        } catch (e) { log("som", e); }
    }

    // ---- janela com fundo escuro; tudo que fica atras para de receber toque ----
    const janelas = [];
    // o chuvisco da TV do jogo: faixas que sobem devagar e tremem de brilho. Ficam atras dos botoes, e sao poucas para a janela grande nao ficar poluida
    function faixasTV(pai, n, w, h) {
        const base = -h / 2 + 14, alt = h - 28, q = h > 420 ? 4 : 5, fs = [], ini = Date.now(); let antes = 0;
        for (let i = 0; i < q; i++) { const r = Math.sin((i + 1) * 12.9898) * 43758.5453, go = sprite(pai, "Faixa", "multiplayermenu_topleft_tv_flicker", 0, 0, -0.5, w, 8 + 9 * (r - Math.floor(r)), 5, [0.1, 0.1, 0.1, 0.1], [1, 1, 1, 0.13]); fs.push({ sp: pega(go, C("tk2dSlicedSprite").type.object), go, y0: alt * (i + 0.7 * (r * 7 - Math.floor(r * 7))) / q }); }
        animar("tv_" + n, () => { if (!T.vivo(fs[0].go)) return false; const t = Date.now(); if (t - antes < 30) return true; antes = t; const par = Math.floor((t - ini) / 33);
            fs.forEach((f, i) => { lugar(f.go, 0, base + (f.y0 + (t - ini) * 0.036) % alt, -0.5); pintar(f.sp, [1, 1, 1, (par + i) % 2 ? 0.18 : 0.13]); }); return true; });
    }
    function janela(n, w, h, titulo, z, aoFechar, dono) {   // dono: ancora de outra camera (a pausa usa a GUICamera2, que fica por cima)
        const meio = dono || C("GUICamera").method("get_instance").invoke().method("get_anchorMiddleCenter").invoke();
        const raiz = vazio(meio, n, 0, 0, z, 5), tr = trans(raiz), cabe = Math.min(1, (alturaVisivel() - 12) / h);   // janela alta encolhe na tela deitada
        const veu = vazio(tr, "Veu", 0, 0, 0, 5); ligar(veu, false); sprite(trans(veu), "Preto", "color_white", 0, 0, 0, 1400, 1400, 5, [0.2, 0.2, 0.2, 0.2], [0, 0, 0, 0.72]); area(veu, 1400, 1400, () => { }, true); ligar(veu, true);
        const corpo = vazio(tr, "Corpo", 0, 0, -8, 5), c = trans(corpo);
        if (!dono && naLegiao() && colecaoLegiao()) {   // TV da Legiao, com as faixas de luz
            sprite(c, "Fundo", "multiplayermenu_main_tv", -3, 0, 0, w + 26, h + 34, 5, [0.14, 0.14, 0.14, 0.14]);
            faixasTV(c, n, w - 26, h);
            const tt = texto(c, "Titulo", titulo, 0, h / 2 - 21, -3, w - 130, 34, 23, 5, { cor: VERDE_TV, tv: 1.35 });
            try { const lt = Math.min(w - 130, tt.method("get_preferredWidth").invoke()), sobra = (w - 92 - lt) / 2 - 6; if (sobra > 14) for (const d of [-1, 1]) sprite(c, "Traco", "multiplayermenu_invite_bar", d * (lt / 2 + 6 + sobra / 2), h / 2 - 21, -2, sobra, 4, 5, [0.05, 0.3, 0.05, 0.3]); } catch (e) { log("traco", e); }
        } else {
        sprite(c, "Fundo", "menu_combine_characterwindow", 0, 0, 0, w, h, 5, [0.2, 0.2, 0.2, 0.31]);
        texto(c, "Titulo", titulo, 0, h / 2 - 21, -3, w - 90, 34, 27, 5, { cor: AMARELO });
        }
        const j = { raiz, c, w, h, cabe, fechar() { const i = janelas.indexOf(j); if (i >= 0) janelas.splice(i, 1); destruir(raiz); if (aoFechar) aoFechar(); } };
        janelas.push(j);
        const ini = Date.now(); animar("abrir_" + n, () => { if (!T.vivo(corpo)) return false; const t = Math.min(1, (Date.now() - ini) / 200), k = 1 - t; escala(corpo, j.cabe * (1 - k * k * k * 0.45 + Math.sin(t * Math.PI) * 0.05)); return t < 1; });
        return j;
    }
    // o titulo da pausa fica numa camada de desenho so dele; sem isto aparece por cima da janela
    function naFrente(j, ordem = 200) { for (const t of todos(trans(j.raiz))) { const r = pega(goDe(t), C("UnityEngine.MeshRenderer").type.object); if (r) { r.method("set_sortingLayerID").invoke(1435895583); r.method("set_sortingOrder").invoke(ordem); } } }
    function perguntar(titulo, msg, sim, nao, acao, op = {}) {
        if (janelas.some(x => x.pergunta)) return;
        const h = op.h || 230, j = janela("TT2_Pergunta", 330, h, titulo, op.z || -330, null, op.dono); j.pergunta = true; j.voltar = () => { j.fechar(); if (nao && op.aoNegar) op.aoNegar(); };
        texto(j.c, "Mensagem", msg, 0, 12, -3, 296, h - 128, op.tam || 21, 5, { quebra: true, min: 11 });
        const y = -h / 2 + 40;
        if (nao) botaoUI(j.c, "Nao", op.corNao || "roxo", nao, -78, y, -4, 146, 44, () => { j.fechar(); if (op.aoNegar) op.aoNegar(); }, { tam: 19 });
        botaoUI(j.c, "Sim", op.corSim || "verde", sim, nao ? 78 : 0, y, -4, 146, 44, () => { j.fechar(); if (acao) acao(); }, { tam: 19 });
        if (op.dono) naFrente(j, op.ordem);
        return j;
    }
    // setinha "voltar" do celular: fecha a janela do mod, sem mexer no menu que esta atras
    let voltou = 0;
    T.gancho("UnityEngine.Input", "GetKeyDown", 1, { entra(a) { this.voltar = a[0].toInt32() === 27; }, sai(r) {
        if (!this.voltar || !(r.toInt32() & 1)) return; const agora = Date.now(); if (agora - voltou < 300) return r.replace(ptr(0));
        if (!janelas.length) return; voltou = agora; r.replace(ptr(0)); T.principal(() => { const j = janelas[janelas.length - 1]; if (j) (j.voltar || j.fechar)(); });
    } });
    const aviso = (titulo, msg) => perguntar(titulo, msg, "OK", null, null, { h: 200 });

    // =====================================================================================================
    //  MODO VETERANO: aviso so na primeira vez
    // =====================================================================================================
    const PP = C("UnityEngine.PlayerPrefs"), veterano = () => PP.method("GetInt", 2).invoke(S("TT2MOD_VETERANO"), 0) === 1;
    function avisoVeterano(ps) {
        perguntar(L("Modo Veterano", "Veteran Mode"),
            L("Este modo libera figuras, moedas, cidades e outros atalhos. Foi feito para quem já zerou o jogo.\n\nSe é a sua primeira vez, jogue normalmente para não estragar as surpresas e a diversão de conquistar tudo.",
                "This mode unlocks figures, coins, cities and other shortcuts. It was made for players who have already beaten the game.\n\nIf this is your first time, play normally so you don't spoil the surprises and the fun of earning everything."),
            L("Já zerei, ativar", "I've beaten it, turn it on"), L("Jogar normalmente", "Play normally"),
            () => { PP.method("SetInt", 2).invoke(S("TT2MOD_VETERANO"), 1); PP.method("Save", 0).invoke(); if (T.vivo(ps)) ps.method("ShowPauseDebugButtons").invoke(true); }, { h: 320, tam: 20, z: -440, dono: trans(goDe(ps)).method("get_parent").invoke() });   // na frente da tela de pausa (que fica em -350)
    }
    T.gancho("PauseScreen", "ShowPauseDebugButtons", 1, { entra(a) { if (a[1].toInt32() & 1 && !veterano()) { a[1] = NADA; const p = a[0]; T.principal(() => { const ps = Obj(p); if (T.vivo(ps)) avisoVeterano(ps); }); } } });

    // =====================================================================================================
    //  MENU DE SAVES
    // =====================================================================================================
    const libc = Process.findModuleByName("libc.so"), nativa = (n, a) => libc ? new NativeFunction(libc.getExportByName(n), "int", a) : null;
    const _mkdir = nativa("mkdir", ["pointer", "int"]), _unlink = nativa("unlink", ["pointer"]), _rename = nativa("rename", ["pointer", "pointer"]);
    const utf = s => Memory.allocUtf8String(s);
    const arq = {
        ler(p) { try { return File.readAllBytes(p); } catch (e) { return null; } },
        lerTexto(p) { try { return File.readAllText(p); } catch (e) { return null; } },
        gravar(p, dados) { const t = p + ".novo"; if (typeof dados === "string") File.writeAllText(t, dados); else File.writeAllBytes(t, dados); if (_rename(utf(t), utf(p)) !== 0) throw new Error("nao consegui gravar " + p); },
        apagar(p) { _unlink(utf(p)); }, pasta(p) { _mkdir(utf(p), 0o700); }
    };
    const SU = () => C("SaveUtility"), caminhoSave = () => SU().method("get_localPath").invoke().content;
    let base = null, saves = [];
    function abrirPasta() { if (base) return; base = caminhoSave().replace(/\/[^\/]*$/, "") + "/tt2mod"; arq.pasta(base); arq.pasta(base + "/slots"); arq.pasta(base + "/entrada"); }
    const caminhoSlot = s => `${base}/slots/${s.id}.sav`;
    function lerIndice() {
        abrirPasta(); saves = []; const t = arq.lerTexto(base + "/slots.json");
        if (t) { try { saves = JSON.parse(t).filter(s => s && /^[a-z0-9]+$/.test(s.id)); } catch (e) { arq.gravar(base + "/slots_ruim.json", t); log("indice de saves ruim, guardado em slots_ruim.json"); } }
        completar(); for (const s of comuns()) if (!s.vazio) s.nome = unico(s.nome || "Save", s);
    }
    const novoId = () => "s" + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
    const comuns = () => saves.filter(s => !s.auto);
    // sempre um (e so um) espaco vazio no fim da lista; usou, aparece outro; excluiu, some
    function completar() { const v = saves.find(s => s.vazio) || { id: novoId(), vazio: true }; saves = [...saves.filter(s => !s.vazio && !s.auto), v, ...saves.filter(s => s.auto)]; }
    // nome repetido vira "nome (1)", "nome (2)"..., como nas pastas do computador
    function unico(n, eu) {
        const usados = new Set(comuns().filter(s => s !== eu && !s.vazio).map(s => String(s.nome).toLowerCase())); if (!usados.has(n.toLowerCase())) return n;
        const raizN = n.replace(/ \(\d+\)$/, "").slice(0, 34); for (let i = 1; ; i++) { const x = `${raizN} (${i})`; if (!usados.has(x.toLowerCase())) return x; }
    }
    // em qual save a pessoa esta jogando agora (para dar nome ao backup)
    const CHAVE_ATUAL = "TT2MOD_SAVE_ATUAL";
    function marcarAtual(s) { PP.method("SetString", 2).invoke(S(CHAVE_ATUAL), S(s ? JSON.stringify(s.auto ? { nome: s.de || "" } : { id: s.id, nome: s.nome }) : "")); PP.method("Save", 0).invoke(); }
    // recomecar o jogo apaga todas as preferencias; as do mod voltam (menos o save em uso)
    T.gancho("Player", "ResetPlayerData", 0, { entra() { this.p = ["TT2MOD_VETERANO", "TT2MOD_SERVIDOR", "TT2MOD_MUSICA_PT", "TT2MOD_MUSICA_TODAS", "TT2MOD_VEL", "TT2MOD_CORRER", "TT2MOD_DIAS", "TT2MOD_DEITADO", "TT2MOD_ZOOM", "TT2MOD_NOVIDADE"].map(k => [k, PP.method("GetInt", 2).invoke(S(k), -1)]).filter(x => x[1] >= 0); }, sai() { for (const [k, v] of this.p || []) PP.method("SetInt", 2).invoke(S(k), v); PP.method("Save", 0).invoke(); } });
    function nomeAtual() { try { const o = JSON.parse(PP.method("GetString", 2).invoke(S(CHAVE_ATUAL), S("")).content), s = o.id && saves.find(x => x.id === o.id && !x.vazio); return (s ? s.nome : o.nome) || ""; } catch (e) { return ""; } }
    const gravarIndice = () => { completar(); arq.gravar(base + "/slots.json", JSON.stringify(saves)); };
    const dd = n => String(n).padStart(2, "0");
    function quando(ms) { const d = new Date(ms); return `${dd(d.getDate())}/${dd(d.getMonth() + 1)}/${d.getFullYear()} ${dd(d.getHours())}:${dd(d.getMinutes())}`; }
    const limpo = s => String(s || "").replace(/[\u0000-\u001f<>:"\/\\|?*]/g, " ").replace(/\s+/g, " ").trim().slice(0, 40);
    function resumo(gd) {   // quantas figuras e moedas; null = nao e um save do TT2
        if (!T.vivoObj(gd)) return null;
        const pd = SU().method("LoadPlayerDataForGameData", 1).invoke(gd); if (!T.vivoObj(pd)) return null;
        const l = pd.field("characters").value; return { figuras: l.isNull() ? 0 : l.method("get_Count").invoke(), moedas: pd.field("currency").value };
    }
    T.vivoObj = o => !!o && !o.isNull();
    function conferir(p) {
        const b = arq.ler(p); if (!b || b.byteLength < 200 || b.byteLength > 16777216) return null;
        const u = new Uint8Array(b, 0, 17); if (u[0] !== 0 || u[1] !== 1 || u[5] !== 255 || u[9] !== 1) return null;   // cabecalho do .NET
        return resumo(SU().method("LoadGameSaveDataForFilePath", 1).invoke(S(p)));
    }
    function salvarJogo() { salvarSemChip(); SU().method("Save", 0).invoke(); const b = arq.ler(caminhoSave()); if (!b || b.byteLength < 200) throw new Error("save atual nao encontrado"); return b; }

    function salvarNo(s) {
        const novo = s.vazio, b = salvarJogo(); arq.gravar(caminhoSlot(s), b);
        const r = conferir(caminhoSlot(s)) || {}; Object.assign(s, { vazio: false, quando: Date.now(), figuras: r.figuras, moedas: r.moedas });
        if (!s.nome) s.nome = unico(`Save ${comuns().indexOf(s) + 1}`, s);
        marcarAtual(s); gravarIndice(); redesenhar(); log("save guardado em", s.id); if (novo) renomear(s);
    }
    function carregar(s) {
        const b = arq.ler(caminhoSlot(s)); if (!b) return aviso(L("Ops!", "Oops!"), L("Não encontrei o arquivo deste save.", "I couldn't find this save's file."));
        if (!conferir(caminhoSlot(s))) return aviso(L("Ops!", "Oops!"), L("Este arquivo está com defeito e não pode ser carregado.", "This file is damaged and can't be loaded."));
        // guarda o progresso de agora antes de trocar
        const atual = salvarJogo(); let a = saves.find(x => x.auto); if (!a) { a = { id: novoId(), auto: true }; saves.push(a); }
        arq.gravar(caminhoSlot(a), atual); const r = conferir(caminhoSlot(a)) || {}; const destino = s.auto ? { auto: true, de: s.de } : s; Object.assign(a, { quando: Date.now(), figuras: r.figuras, moedas: r.moedas, de: nomeAtual() }); marcarAtual(destino); gravarIndice();
        arq.gravar(caminhoSave(), b);
        SU().method("LoadSaveFile", 0).invoke(); jogador().method("Load", 0).invoke(); try { chipNovo(); conferirSave(); darChip(); } catch (e) { log("conferir save", e); } log("save carregado:", s.id);
        while (janelas.length) janelas[janelas.length - 1].fechar();
        C("PauseManager").method("get_instance").invoke().method("Resume").invoke();
        C("TitleScreenController").field("shouldShowTitleScreen").value = true;
        C("CityController").method("set_previousCityScene", 1).invoke(S("City_JumpCityNew"));
        C("LoadingScreenCover").method("LoadScene", 5).invoke(S("City_JumpCityNew"), true, NADA, false, NADA);
    }
    function excluir(s) {
        arq.apagar(caminhoSlot(s)); saves.splice(saves.indexOf(s), 1); completar(); gravarIndice(); redesenhar();
    }
    let teclado = null;
    function renomear(s) {
        if (teclado) return; const K = C("UnityEngine.TouchScreenKeyboard");
        teclado = K.method("Open", 8).invoke(S(s.nome || ""), 0, false, false, false, false, S(L("Nome do save", "Save name")), 40);
        const k = T.memoria.teclado = teclado; let ref = null; try { ref = k.ref(false); } catch (e) { }   // nao deixa o jogo recolher o teclado
        const fim = () => { teclado = null; T.memoria.teclado = null; if (ref) try { ref.free(); } catch (e) { } return false; };
        animar("teclado", () => {
            const st = k.method("get_status").invoke(), n = typeof st === "number" ? st : st.field("value__").value;
            if (n === 0) return true;
            if (n !== 2) { const t = limpo(k.method("get_text").invoke().content); if (t) { s.nome = unico(t, s); gravarIndice(); redesenhar(); } }
            return fim();
        });
    }

    // conversa com a telinha do Android (br.tt2mod.Arquivos)
    let esperando = false;
    function pedirAndroid(url, pronto) {
        if (esperando) return; esperando = true; arq.apagar(base + "/resposta.txt");
        C("UnityEngine.Application").method("OpenURL", 1).invoke(S(url)); const ini = Date.now();
        (function olhar() {
            const r = arq.lerTexto(base + "/resposta.txt");
            if (r === null) { if (Date.now() - ini < 600000) setTimeout(olhar, 400); else esperando = false; return; }
            arq.apagar(base + "/resposta.txt"); esperando = false; T.principal(() => pronto(r.trim()));
        })();
    }
    function escolherArquivos(alvo) {
        pedirAndroid("tt2arq://importar", r => {
            if (r === "cancelado") return; const n = parseInt((/^ok (\d+)$/.exec(r) || [])[1], 10);
            if (!(n > 0)) return aviso(L("Ops!", "Oops!"), L("O celular não conseguiu abrir o arquivo.", "The phone couldn't open the file."));
            let bons = 0, ruins = 0;
            for (let i = 0; i < n; i++) {
                const p = `${base}/entrada/${i}.sav`, info = conferir(p), b = info && arq.ler(p);
                if (b) {
                    const s = (alvo && alvo.vazio && saves.includes(alvo) && alvo) || comuns().find(x => x.vazio); alvo = null;
                    arq.gravar(caminhoSlot(s), b);
                    const nome = limpo((arq.lerTexto(`${base}/entrada/${i}.txt`) || "").replace(/\.(sav|txt|bin|dat)$/i, ""));
                    Object.assign(s, { vazio: false, nome: unico(nome || "Save", s), quando: Date.now(), figuras: info.figuras, moedas: info.moedas }); completar(); bons++;
                } else ruins++;
                arq.apagar(p); arq.apagar(`${base}/entrada/${i}.txt`);
            }
            gravarIndice(); redesenhar(); log("importados", bons, "recusados", ruins);
            if (ruins) aviso(L("Atenção", "Heads up"), L(`${ruins} arquivo(s) não são um save do Mini Titãs 2 ou estão com defeito.`, `${ruins} file(s) are damaged or aren't Teeny Titans 2 saves.`));
        });
    }
    function exportar(s) {
        const b = arq.ler(caminhoSlot(s)); if (!b) return aviso(L("Ops!", "Oops!"), L("Não encontrei o arquivo deste save.", "I couldn't find this save's file."));
        arq.gravar(base + "/exportar.sav", b);
        pedirAndroid("tt2arq://exportar?nome=" + encodeURIComponent((limpo(nomeDe(s)) || "TT2") + ".sav"), r => {
            if (r === "ok") aviso(L("Pronto!", "Done!"), L("Save exportado.", "Save exported.")); else if (r !== "cancelado") aviso(L("Ops!", "Oops!"), L("Não consegui exportar o save.", "I couldn't export the save."));
        });
    }
    const nomeDe = s => s.auto ? (s.de ? "Backup " + s.de : L("Backup automático", "Auto backup")) : s.nome;

    // ---- a tela ----
    let tela = null; const LINHAS = 4, ALT = 93;
    const arrastou = () => tela && tela.arrastando;
    function abrirSaves() {
        if (tela) return; lerIndice();
        const j = janela("TT2_Saves", 356, 500, "Saves", -210, () => { tela = null; animacoes.delete("rolar"); }); tela = { j, topo: 0, linhas: null };
        botaoUI(j.c, "Fechar", "vermelho", null, 153, 229, -6, 34, 32, () => j.fechar(), { icone: "menu_button_cancel", is: 0.45 });
        botaoUI(j.c, "Adicionar", "roxo", L("Adicionar arquivos", "Add files"), 0, -220, -6, 220, 40, () => escolherArquivos(null), { tam: 18 });
        redesenhar(); animar("rolar", rolar);
    }
    function redesenhar() {
        if (!tela) return; if (T.vivo(tela.linhas)) { ligar(tela.linhas, false); destruir(tela.linhas); }
        const max = Math.max(0, saves.length - LINHAS); tela.topo = Math.max(0, Math.min(max, tela.topo));
        const g = tela.linhas = vazio(tela.j.c, "Linhas", 0, 0, -2, 5), t = trans(g);
        saves.slice(tela.topo, tela.topo + LINHAS).forEach((s, i) => linha(t, s, 156 - i * ALT));
        if (max) {   // barrinha de rolagem
            const alt = LINHAS * ALT - 8, tam = Math.max(30, alt * LINHAS / saves.length), y0 = 156 + ALT / 2 - 4;
            sprite(t, "Trilho", "color_white", 167, y0 - alt / 2, 0, 4, alt, 5, [0.2, 0.2, 0.2, 0.2], [0, 0, 0, 0.45]);
            sprite(t, "Barra", "color_white", 167, y0 - tam / 2 - (alt - tam) * tela.topo / max, -1, 4, tam, 5, [0.2, 0.2, 0.2, 0.2], AMARELO);
        }
    }
    const toque = f => () => { if (!arrastou()) f(); };
    function linha(pai, s, y) {
        const g = vazio(pai, "Linha", -4, y, 0, 5), t = trans(g), w = 324;
        sprite(t, "Fundo", s.vazio ? "menu_squad_square" : "menu_squad_tab_base", 0, 0, 0, w, ALT - 6, 5, [0.2, 0.2, 0.2, 0.2], s.vazio ? [0.75, 0.75, 0.85] : null);
        const b = (n, est, txt, x, larg, f) => botaoUI(t, n, est, txt, x, -20, -4, larg, 35, toque(f), { tam: 17 });
        if (s.vazio) {
            texto(t, "Nome", L("Vazio", "Empty"), 0, 19, -3, w - 24, 28, 22, 5, { cor: [0.85, 0.85, 0.9] });
            b("Salvar", "verde", L("Salvar jogo atual", "Save current game"), -78, 150, () => salvarNo(s));
            b("Arquivo", "roxo", L("Escolher arquivo", "Choose file"), 78, 150, () => escolherArquivos(s)); return;
        }
        const n = vazio(t, "NomeArea", 0, 19, -3, 5); ligar(n, false);
        texto(trans(n), "Nome", nomeDe(s), -70, 0, 0, 170, 28, 22, 5, { alinha: 513, cor: s.auto ? [0.7, 0.95, 1] : BRANCO, min: 10 });
        texto(trans(n), "Data", quando(s.quando) + (s.figuras === undefined ? "" : `\n${s.figuras} ${L("figuras", "figures")} - ${s.moedas} ${L("moedas", "coins")}`), 88, 0, 0, 136, 30, 12, 5, { alinha: 516, min: 7, cor: [0.93, 0.97, 1] });
        area(n, w - 10, 32, toque(() => { if (!s.auto) renomear(s); }), true); ligar(n, true);
        const N = nomeDe(s), cols = s.auto ? [["Carregar", -104], ["Exportar", 0], ["Excluir", 104]] : [["Carregar", -117], ["Salvar", -39], ["Exportar", 39], ["Excluir", 117]], larg = s.auto ? 98 : 75;
        const F = {
            Salvar: ["verde", L("Salvar", "Save"), () => perguntar(L("Salvar por cima?", "Overwrite?"), L(`"${N}" vai ser trocado pelo seu jogo atual.`, `"${N}" will be replaced with your current game.`), L("Salvar", "Save"), L("Cancelar", "Cancel"), () => salvarNo(s))],
            Carregar: ["amarelo", L("Carregar", "Load"), () => perguntar(L("Carregar save?", "Load save?"), L(`O jogo vai abrir "${N}". O seu progresso de agora fica guardado em um backup.`, `The game will open "${N}". Your current progress is kept in a backup.`), L("Carregar", "Load"), L("Cancelar", "Cancel"), () => carregar(s))],
            Exportar: ["roxo", L("Exportar", "Export"), () => exportar(s)],
            Excluir: ["vermelho", L("Excluir", "Delete"), () => perguntar(L("Excluir save?", "Delete save?"), L(`"${N}" vai ser apagado para sempre.`, `"${N}" will be deleted forever.`), L("Excluir", "Delete"), L("Cancelar", "Cancel"), () => excluir(s), { corSim: "vermelho" })]
        };
        for (const [k, x] of cols) b(k, F[k][0], F[k][1], x, larg, F[k][2]);
    }
    function rolar() {   // arrastar a lista com o dedo, uma linha por vez
        if (!tela) return false; if (janelas[janelas.length - 1] !== tela.j) { tela.dedo = null; return true; }
        const I = C("UnityEngine.Input"), segura = I.method("GetMouseButton", 1).invoke(0);
        if (!segura) { if (tela.dedo) { tela.dedo = null; const eu = tela; setTimeout(() => { eu.arrastando = false; }, 120); } return true; }
        const p = I.method("get_mousePosition", 0).invoke(), sh = C("UnityEngine.Screen").method("get_height", 0).invoke(), y = p.field("y").value * porPixel() / tela.j.cabe;
        if (!tela.dedo) { tela.dedo = { y, topo: tela.topo }; return true; }
        const d = y - tela.dedo.y; if (Math.abs(d) > 14) tela.arrastando = true;
        if (tela.arrastando) { const novo = Math.max(0, Math.min(Math.max(0, saves.length - LINHAS), tela.dedo.topo + Math.round(d / (ALT * 0.7)))); if (novo !== tela.topo) { tela.topo = novo; redesenhar(); } }
        return true;
    }

    // botao "Saves" no menu, no espaco vazio a direita de Creditos e Configuracoes (copia do botao Configuracoes)
    function botaoSaves(ctrl) {
        const m = ctrl.field("settingsMenu").value; if (!T.vivo(m)) return; let grupo = null, conf = null, cred = null, meu = null;
        for (const g of filhos(trans(goDe(m)))) if (nome(g) === "SettingsObjectGroup") grupo = g; if (!grupo) return log("sem o grupo do menu");
        for (const f of filhos(grupo)) { const n = nome(f); if (n === "SettingsBtn") conf = goDe(f); if (n === "CreditsBtn") cred = goDe(f); if (n === "TT2_Saves") meu = goDe(f); }
        if (!conf || !cred) return log("sem os botoes do menu");
        if (!meu) {
            meu = copiar(conf); meu.method("set_name").invoke(S("TT2_Saves")); trans(meu).method("SetParent", 2).invoke(grupo, false);
            const ps = pega(meu, C("PlatformSpecific").type.object); if (ps) destruir(ps);
            const n = "TT2_C" + (++nClique), it = pega(meu, tipoItem()); cliques.set(n, () => abrirSaves()); it.field("sendMessageTarget").value = meu; it.field("SendMessageOnClickMethodName").value = S(n);
            for (const t of todos(trans(meu), 4)) {
                const go = goDe(t), lt = pega(go, C("LocalizedText").type.object), tm = pega(go, tipoTMP());
                if (lt) lt.field("ignoreKey").value = true; if (tm) { tm.method("set_text").invoke(S("SAVES")); animar("nomeSaves", () => { mudar(tm, "SAVES"); return false; }); }
                if (nome(t) === "CreditsSprite") { pega(go, C("tk2dSprite").type.object).method("SetSprite", 2).overload("tk2dSpriteCollectionData", "System.String").invoke(colecao(), S("menu_characterselect_folder_icon")); escala(go, 2); lugar(go, 0, 3, -2); }
            }
        }
        const a = trans(cred).method("get_localPosition").invoke(), b = trans(conf).method("get_localPosition").invoke(), x = b.field("x").value * 2 - a.field("x").value;
        const mesmaLinha = Math.abs(a.field("y").value - b.field("y").value) < 40;   // no Android os dois ficam lado a lado
        const arrumar = () => { if (T.vivo(meu)) lugar(meu, mesmaLinha ? x : 0, mesmaLinha ? b.field("y").value : -140, b.field("z").value); return false; };
        arrumar(); animar("lugarSaves", arrumar);
    }
    T.gancho("TitleScreenController", "ShowMainSettingsMenu", 0, { entra(a) { this.c = a[0]; }, sai() { const p = this.c; T.principal(() => { const c = Obj(p); if (T.vivo(c)) botaoSaves(c); }); } });

    // =====================================================================================================
    //  MISSOES: marcar e desmarcar como no editor de save (rascunho ate salvar, com desfazer)
    // =====================================================================================================
    const CONVERSAS = {"CONVO_PARASITE_COMPLETEMISSION":[-1,165],"CONVO_GORDON_PUTTINGINBULB":[110,109],"CONVO_SUPERMAN_FIRSTCHAT":[129,128],"CONVO_SHAZAM_FIRSTCHAT":[142,-1],"CONVO_LITTLEGIRL_WANTSFIG":[21,-1],"CONVO_GIZMOCOPMISSION":[39,38],"CONVO_MISSMARTIAN_FIRSTCHAT":[149,-1],"CONVO_LOISLANE_CHAT":[150,-1],"CONVO_CLAM_AQUAMANREVEAL":[33,-1],"CONVO_CYBORG_STARFIRE":[64,63],"CONVO_ALITTLEGIRL_FIRSTCHAT":[118,-1],"CONVO_BEPPO_FIRSTTALK":[132,-1],"CONVO_BOOSTERGOLD_AFTEREXITINGTOURNEY":[128,127],"CONVO_RAVENMISSIONTWO_CHAT":[57,-1],"CONVO_MARK_FIRSTTALK":[97,-1],"CONVO_BANE_COMPLETEMISSION":[159,-1],"CONVO_PERRYWHITE_COMPLETEDQUEST":[-1,205],"CONVO_RIDDLER_RIDDLEMISSION_5_START":[230,229],"CONVO_CYBORG_CHAT":[163,-1],"CONVO_GAYLEHR_FIRSTCHAT":[122,-1],"CONVO_STARFIRENOTPLAYER_FIRSTCHAT":[146,-1],"CONVO_CARMINEFALCONE_RETURNWITHPACKAGE":[-1,172],"CONVO_RAINBOWRAIDER_COLORFUL1_GET":[223,-1],"CONVO_SNOOTYMOM_CHAT":[71,-1],"CONVO_RIDDLER_RIDDLEMISSION_2_START":[227,-1],"CONVO_GUYINLINE_PART2_COMPLETE":[-1,76],"CONVO_EASTERBUNNY_RETURNAFTEREGGS":[120,121],"CONVO_FUTURECYBORG_FIRST":[201,-1],"CONVO_FUTURECYBORG_SECOND":[-1,201],"CONVO_HOOD_AFTERJAIL_WALLBREAK":[37,-1],"CONVO_ZAN_WITHPHOTO":[-1,161],"CONVO_KILLERCROC_CHATWITHPUDDING":[-1,158],"CONVO_BALLOONSALESMAN_BRINGBACKBALLS":[188,-1],"CONVO_JIMMYOLSEN_CHAT":[148,-1],"CONVO_LUCIUSFOX_STARTTHIRDMISSION":[185,208],"CONVO_CARMINEFALCONE_FIRSTCHAT":[171,-1],"CONVO_SUPERGIRL_FIRSTCHAT":[168,-1],"CONVO_OFFICERDOUG_FIRSTCHAT":[153,-1],"CONVO_TOFUTONYTT2_SECONDMISSIONSETUP":[186,-1],"CONVO_BEASTBOY_LASTMISSION":[60,-1],"CONVO_MARTIANMANHUNTER_CHATAFTERTOURNEYBEFORE100FIGS":[-1,164],"CONVO_TONY_MISSION2":[67,-1],"CONVO_GUYINLINE_MISSIONCOMPLETE":[-1,72],"CONVO_GIZMO_AFTERBATTLE_BRAIN":[140,104],"CONVO_RAINBOWRAIDER_COLORFUL2_GET":[224,-1],"CONVO_KINGOFTHEBEACH_CHATAFTERCROWN":[15,14],"CONVO_ROBIN_FOUNDBEANS":[11,-1],"CONVO_PLAYER_METROP_ARRIVE_SECONDCITY":[105,119],"CONVO_CONDIMENTKING_FIRSTCHAT":[173,-1],"CONVO_WONDERWOMAN_AFTERFIRSTBATTLE_IFMETROPFIRST":[94,122],"CONVO_SPEEDY_BATTLEQUALIFY":[47,-1],"CONVO_ROBIN_UPTOWNGATECODE2":[20,-1],"CONVO_JOKERTHUG_AFTERBATTLE":[-1,135],"CONVO_PLAYER_ICEBERGNOTE_02":[100,99],"CONVO_BRAINSOLDIER_WITHMISSION":[104,103],"CONVO_GAYLE_LODCHAT_GETMISSION":[221,233],"CONVO_MRCHIBI_LOD_FIRSTCHAT":[219,231],"CONVO_BEASTBOY_LASTMISSION_COMPLETE":[-1,60],"CONVO_GATEATTENDANT_RETURNWITHFIGS":[127,130],"CONVO_LUCIUSFOX_COMPLETEFIRSTMISSION":[207,-1],"CONVO_JOKERTHUG_FIRSTCHAT":[135,-1],"CONVO_BEASTBOY_LATERMISSION":[52,-1],"CONVO_FUTUREBEASTBOY_FINAL":[-1,199],"CONVO_JerkKid_part2":[6,-1],"CONVO_DAD_CHAT":[151,-1],"CONVO_PLAYER_AFTERICEBERGTOURNY":[93,-1],"CONVO_CONTROLFREAK_FIRSTTALK":[95,-1],"CONVO_BATCOW_AFTERSTORYBATTLE":[113,112],"CONVO_GUYINLINE_CHAT":[72,-1],"CONVO_CLAM_GIVEPEARL":[-1,32],"CONVO_STICKYJOAN_INITIALCHAT":[102,-1],"CONVO_SECONDSANTA_AFTERBUYINGSANTAS":[176,-1],"CONVO_BALLOONSALESMAN_GIVEQUEST":[180,-1],"CONVO_FUTUREROBIN_FIRST":[196,-1],"CONVO_RAINBOWRAIDER_COLORFUL3_GET":[225,-1],"CONVO_SANTA_BATTLE":[46,-1],"CONVO_PLAYER_METROP_ARRIVE":[105,101],"CONVO_WONDERWOMAN_AFTERFIRSTBATTLE":[125,122],"CONVO_TUTORIAL_AFTERFIRSTBATTLE":[4,-1],"CONVO_ROBINFINDSPILLOW":[35,34],"CONVO_THEFLASH_FIRSTCHAT":[160,-1],"CONVO_GORILLAGRODD_GETMISSION":[222,-1],"CONVO_BATMAN_FIRSTTALK_GOTHAMSECOND":[125,113],"CONVO_MARK_ALTMISSIONGIVE":[97,-1],"CONVO_MRCHIBIBUSH_ENDOFGAME":[215,-1],"CONVO_LUCIUSFOX_COMPLETESECONDMISSION":[208,-1],"CONVO_MARTIANMANHUNTER_PROVENWORTHY_COMPLETEMISSION":[-1,206],"CONVO_BEASTBOY_CONDITIONAL":[60,-1],"CONVO_BATMAN_FIRSTTALK_GOTHAMFIRST":[119,113],"CONVO_FUTUREROBIN_STICKYJOAN2":[-1,197],"CONVO_RIDDLER_FIRSTCHAT":[183,-1],"CONVO_OUTHOUSE_CHAT":[136,-1],"CONVO_BALLOONSALESMAN_BRINGBACKGUM":[189,194],"CONVO_GAMER_MISSION":[54,-1],"CONVO_FANGIRL_FIRSTCHAT":[106,-1],"CONVO_WEIRDDOGGUY_EMAIL":[-1,181],"CONVO_FUTURERAVEN_FINAL":[-1,200],"CONVO_RIDDLER_RIDDLEMISSION_3_START":[228,227],"CONVO_RAVENMISSIONONE":[42,-1],"CONVO_CYBORG_WAFFLEMISSION":[49,-1],"CONVO_PLAYER_TAPLAWOFFICEENDGAME_COMPLETEMISSION":[-1,97],"CONVO_CLAM_FIRSTCHAT":[16,15],"CONVO_PLAYER_GOTHAM_ARRIVE":[98,101],"CONVO_KILLERMOTH_CHATWITHBANEMISSION":[156,-1],"CONVO_GIZMOCOPMISSION_LASTCAMERAS":[41,-1],"CONVO_RIDDLER_RIDDLEMISSION_4_START":[229,-1],"CONVO_BEASTBOYNOTPLAYER_FIRSTCHAT":[147,-1],"CONVO_FUTURESTARFIRE_FIRST":[202,-1],"CONVO_SLADE_AFTERTOURNEY2":[-1,129],"CONVO_KITTEN_FIRSTTALK":[91,-1],"CONVO_TRIGON_BATTLE":[48,-1],"DadConvo1":[2,-1],"CONVO_HOTDOGGUY_CONDIMENTKINGCHAT":[187,173],"CONVO_JAYNA_FIRSTCHAT":[161,96],"CONVO_ZAN_FIRSTTALK":[96,-1],"CONVO_MRCHIBIBUSH_EVENMOREMISSIONS":[216,-1],"CONVO_UNHAPPYSALESMAN_GIVEREWARD":[-1,195],"CONVO_BANE_FIRSTCHAT":[154,-1],"CONVO_RAVENMISSIONTWO_POSTBATTLE":[58,-1],"CONVO_ALITTLEGIRL_BUBBLEGUM":[194,188],"CONVO_BEASTBOYNOTPLAYER_AFTERFIRSTBATTLE":[-1,147],"CONVO_FUTURESTARFIRE_THIRD":[203,-1],"CONVO_TUTORIALRAVEN_2":[4,-1],"CONVO_PLAYER_GOTHAM_ARRIVE_SECONDCITY":[98,94],"CONVO_MARTIANMANHUNTER_EXTRA":[164,206],"CONVO_LUCIUSFOX_FINALMISSION":[-1,209],"CONVO_BALLOONSALESMAN_BRINGBACKRADIOACTIVE":[195,-1],"CONVO_SHAZAM_COMPLETEMISSION":[-1,143],"CONVO_GUYINLINE_PART2_CHAT":[76,-1],"CONVO_SOLOMONGRUNDY_FIRSTCHAT":[177,-1],"CONVO_STARFIRENOTPLAYER_AFTERFIRSTBATTLE":[-1,146],"CONVO_GATEATTENDANT_TALKWITHSTORYMISSION":[126,125],"CONVO_BRAINIAC5_FIRSTCHAT":[166,-1],"CONVO_ANOLDMAN_FIRSTCHAT":[144,-1],"CONVO_INTERCOM_FIRSTTALK":[114,105],"CONVO_PLAYER_GOTHAMGATECODE":[111,110],"CONVO_RIDDLER_RIDDLEMISSION_1_START":[226,232],"CONVO_TOOTHFAIRY_CHAT":[116,-1],"CONVO_BEPPO_BRINGBACKFALAFEL":[-1,170],"CONVO_KILLERCROC_CHAT_WITHBANEMISSION":[157,-1],"CONVO_SECONDSANTA_FIRSTCHAT":[175,-1],"CONVO_STARFIRE_FIRSTMISSION":[53,-1],"CONVO_FUTURERAVEN_FIRST":[200,-1],"CONVO_JIMMYSWEATPANTS_WITHFALCONEMISSION":[-1,171],"CONVO_PLAYER_LAWOFFICETAP":[-1,97],"CONVO_GORDON_FIRSTTALK":[90,98],"CONVO_RAINBOWRAIDER_FIRSTCHAT":[-1,108],"CONVO_CONDIMENTKING_FINISHEDMISSION":[-1,187],"CONVO_FUTUREBEASTBOY_SECOND":[199,-1],"CONVO_STICKYJOE_WITHFLOWER":[-1,102],"CONVO_STARFIRE_THIRDMISSION":[63,62],"CONVO_BEPPO_GIVEFALAFEL":[-1,170],"CONVO_TOFUTONYTT2_FIRSTCHAT":[152,-1],"CONVO_STEPHEN_FIRSTCHAT":[107,-1],"CONVO_OUTHOUSE_RETURNWITHFIG":[-1,137],"CONVO_FUTUREBEASTBOY_FIRST":[198,-1],"CONVO_Gordon_ReturnBulb":[109,93],"CONVO_ALFRED_FIRSTCHAT":[112,111],"CONVO_WARDENOUTSIDEJAIL_CHAT":[34,33],"CONVO_LUCIUS_FIRSTTALK":[92,-1],"CONVO_PARASITE_CHAT":[165,-1],"CONVO_ZATANNA_FIRSTCHAT":[123,-1],"CONVO_PLAYER_BATCAVETOILET":[-1,112],"CONVO_CYBORG_GIVESCHIP":[-1,50],"CONVO_EASTERBUNNY_FIRSTTALK":[115,114],"CONVO_LUCIUS_GETSECONDMISSION":[184,207],"CONVO_JerkKid_part1":[5,-1],"CONVO_GIZMOCOPMISSION_TALKGIZMOAGAIN":[-1,41],"CONVO_ROBINNOTPLAYER_FIRSTCHAT":[145,-1],"CONVO_BLACKLIGHTNING_FIRSTCHAT":[133,-1],"CONVO_PERRYWHITE_FIRSTCHAT":[124,-1],"CONVO_ATOM_FIRSTCHAT":[179,-1],"CONVO_DEADMAN_FIRSTCHAT":[192,-1],"CONVO_MARTIANMANHUNTER_FIRSTCHAT_IFHAVENTBEATENTOURNEY":[164,-1],"CONVO_TUTORIAL_SECONDSHOP":[101,-1],"CONVO_PLAYER_YOINK":[158,157],"CONVO_REDTORNADO_FIRSTCHAT":[162,-1],"CONVO_FUTURESTARFIRE_FIVE":[-1,203],"CONVO_FUTURESTARFIRE_SECOND":[-1,202],"CONVO_MARTIANMANHUNTER_GET100FIGS":[-1,206],"CONVO_BWANA_FIRSTCHAT":[134,-1],"CONVO_ACETHEBATHOUND_FIRSTCHAT":[117,-1],"CONVO_FUTUREROBIN_SECOND":[197,-1],"CONVO_PENGUINPERRY_CHAT":[204,174],"CONVO_EASTERBUNNY_AFTEREATINGEGGS":[122,-1],"CONVO_JerkKid_80SMISSION":[74,-1],"CONVO_RAVEN_FIRSTCHAT":[193,-1],"DogConvo_mission":[3,-1],"CONVO_DRLIGHT_AFTERBATTLE":[99,-1],"CONVO_BEASTBOY_STARFIRE":[66,65],"CONVO_MICGAGE_SIGNTHIS":[143,142],"CONVO_GIZMOCOPMISSION_CAMERATAP":[40,-1],"CONVO_OFFICERDOUG_SECONDMISSION":[217,-1],"CONVO_LODINTRO_PART3":[218,-1],"CONVO_PENGUINPERRY_COBBLEPOT3":[205,204],"CONVO_JINXTT2_CHATWITHBANEMISSION":[155,-1],"CONVO_LUCIUS_TALKTUNA":[174,124],"CONVO_WONDERWOMAN_CHATAGAINGIVESMISSION":[169,-1]};
    // conversas das missoes exclusivas: o jogo deixou o lado esquerdo (o jogador) fixo no Tita dono da missao; aqui ele vira o Tita que a pessoa esta usando
    const VISUAL = { ROBIN: ["Robin", "TTG_gui_robin", "TTG_gui_robin_faceidle", "TTG_gui_robin_facehappy", "TTG_gui_robin_facescared", "TTG_gui_robin_faceeyesclosed"], BEASTBOY: ["BeastBoy", "TTG_gui_beastboy", "TTG_gui_beastboy_face1", "TTG_gui_beastboy_face3", "TTG_gui_beastboy_freakedout", "TTG_gui_beastboy_face1"], RAVEN: ["Raven", "TTG_gui_raven", "TTG_gui_raven_face1", "TTG_gui_raven_face4", "TTG_gui_raven_thinking", "TTG_gui_raven_thinking"],
        CYBORG: ["Cyborg", "TTG_gui_npc_cyborg_player", "TTG_gui_cyborg_eyebrowup_player", "TTG_gui_cyborg_facehappy_2_player", "TTG_gui_cyborg_excitedyelling_player", "TTG_gui_cyborg_eyebrowup_player"], STARFIRE: ["Starfire", "TTG_gui_starfire", "TTG_gui_starfire_face1", "TTG_gui_starfire_face5", "TTG_gui_starfire_face3", "TTG_gui_starfire_thinking"] };
    const humor = f => /freakedout|yelling|scared|oooo/.test(f) ? 4 : /thinking|eyebrow|closed/.test(f) ? 5 : /happy|smile|beastboy_face3|starfire_face2/.test(f) ? 3 : 2;
    function vestirConversa(arvore, c) {
        if (!c || c.isNull()) return; const nome = txt(c.method("get_name").invoke()) || "", m = /^CONVO_FUTURE(ROBIN|BEASTBOY|RAVEN|CYBORG|STARFIRE)_/.exec(nome); if (!m) return;
        const eu = txt(C("GameSkinManager").method("get_instance").invoke().method("get_CurrentSkinName").invoke()).toUpperCase().replace(/[^A-Z]/g, ""), dono_ = VISUAL[m[1]], meu = VISUAL[eu]; if (!meu) return;
        const guardadas = T.memoria.falasOrig = T.memoria.falasOrig || new Map(), CN = C("CharacterName"), valor = CN.field(meu[0]).value, col = arvore.method("GetSpriteCollectionDataForCharacter", 1).invoke(valor); if (col.isNull()) return log("conversa: sem desenho de", meu[0]);
        const id = n => col.method("GetSpriteIdByName", 2).invoke(S(n), -1), ler = (i, k) => txt(i.field(k).value) || "", trocar = (i, k, kid, n) => { const x = id(n); if (x < 0) return log("conversa: falta", n); i.field(k).value = S(n); i.field(kid).value = x; }; let q = 0;
        lista(c.field("items").value).forEach((i, k) => {
            const ch = nome + "#" + k; let o = guardadas.get(ch); if (!o) guardadas.set(ch, o = { quem: String(i.field("character").value), esq: String(i.field("position").value) === "Left", corpo: ler(i, "bodySpriteName"), rosto: ler(i, "faceSpriteName"), outro: ler(i, "otherFaceSpriteName") });
            const mesmo = eu === m[1], cara = f => mesmo ? f : meu[humor(f)], dele = f => f.toLowerCase().includes("_" + m[1].toLowerCase() + "_");
            if (o.esq && o.quem === dono_[0] && o.corpo) { i.field("character").value = valor; trocar(i, "bodySpriteName", "bodySpriteId", mesmo ? o.corpo : meu[1]); trocar(i, "faceSpriteName", "faceSpriteId", cara(o.rosto)); q++; }
            else if (!o.esq && dele(o.outro)) trocar(i, "otherFaceSpriteName", "otherFaceSpriteId", cara(o.outro));
        });
        log("conversa exclusiva", nome, "com", meu[0], q, "falas");
    }
    for (const met of ["AssignInitialSprites", "PlayConversation"]) T.gancho("DialogueTree", met, 1, { entra(a) { try { vestirConversa(Obj(a[0]), Obj(a[1])); } catch (e) { log("conversa exclusiva", e); } } });
    const TORNEIOS = [["THE MEGA TEENY TOURNAMENT CHAMPIONSHIP", "MEGA MINI CAMPEONATO"], ["Booster Gold's Real Hollywood Assistant Tryouts", "Testes de Assistente de Hollywood do Gladiador Dourado"], ["Brain's Birthday Tournament", "Festa de Aniversário Surpresa do Cérebro"], ["Jump City Lil Puppy Playtime Tournament", "Torneio Divertido dos Peludinhos de Jump City"], ["Mr. Chibi's Super Tough Tournament of Sponsorship", "Mr. Chibi's Super Tough Tournament of Sponsorship"], ["Slade's Unexpected and Climactic Final Tournament of Doom", "Torneio Inesperado e Culminante do Exterminador"], ["UpTown Tournament", "Torneio de Altíssimo Nível da Área Nobre"], ["The Atlantean Fishtastic Tourney of the Sea", "Torneio Marinho Águas do Atlântico"], ["Jump City Back Alley Invitational", "Torneio de Rua para Convidados de Jump City"], ["The J.C.C. Jailbird Tourney", "Torneio da Galerinha do Bem do Centro de Disciplina para Jovens"], ["The Cobblepot Winter Classic", "Clássico de Inverno do Iceberg Lounge"], ["Bane's Pretty Cool Tournament", "Torneio Anual de Melhores Amigos do Bane"], ["Alfred Tournament", "Regime de Treinamento de Alfred para o Mestre Wayne"], ["For The Birds Tournament", "Torneio Arbóreo da Mulher-Gavião para os Pássaros"], ["Martian Manhunter's Also Pretty Cool Tournament", "Provas de Mérito do Caçador de Marte... No Espaço"]];
    const MLINHAS = 8, MALT = 50, COR_FUNDO = [0.235, 0.294, 0.361]; let mi = null;   // tela aberta
    const ABAS = [["todas", "Todas", "All"], ["hist", "História", "Story"], ["sec", "Secundárias", "Side"], ["tor", "Torneios", "Tourneys"]];
    const semAcento = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    function lerMissoes() {
        const Lg = C("Language").method("Get", 2), txt = (chave, reserva) => { const k = chave.value; if (!k.isNull() && k.content) { const x = Lg.invoke(k, S("MISSIONS")); if (!x.isNull() && x.content) return x.content; } const r = reserva.value; return r.isNull() ? "?" : r.content; };
        const itens = lista(C("GameManager").method("get_instance").invoke().method("get_communicatorDatabase").invoke().method("get_missions").invoke()).map(m => ({ id: m.field("_uid").value, hist: inteiro(m.field("_type").value) === 0, nome: txt(m.field("_titleKey"), m.field("_title")), desc: txt(m.field("_descriptionKey"), m.field("_description")).replace(/\s+/g, " ") }));
        const EXCL = { 196: 0, 197: 0, 198: 1, 199: 1, 200: 2, 201: 3, 202: 4, 203: 4 }, QUEM = [["do Robin", "Robin"], ["do Mutano", "Beast Boy"], ["da Ravena", "Raven"], ["do Ciborgue", "Cyborg"], ["da Estelar", "Starfire"]];
        for (const i of itens) if (EXCL[i.id] !== undefined) { const q = QUEM[EXCL[i.id]]; i.excl = true; i.desc = L(`EXCLUSIVA ${q[0].toUpperCase()}. `, `${q[1].toUpperCase()} ONLY. `) + i.desc; }
        for (const [n, pt] of TORNEIOS) itens.push({ id: "T" + n, tor: n, nome: L(pt, n), desc: L("Torneio", "Tournament") });
        for (const i of itens) i.busca = semAcento(i.nome + " " + i.desc); return itens;
    }
    function situacao() {
        const pl = jogador(), feitas = new Set(lista(pl.method("get_completedMissions").invoke()).map(m => m.field("uid").value)), ativas = new Map(lista(pl.method("get_activeMissions").invoke()).map(m => [m.field("uid").value, m]));
        for (const t of lista(pl.method("get_completedTournaments").invoke())) feitas.add("T" + t.field("tournamentName").value.content);
        return { feitas, ativas };
    }
    const mudancas = () => mi.itens.filter(i => mi.orig.has(i.id) !== mi.rasc.has(i.id));
    function filtrar() { const a = mi.aba, b = semAcento(mi.busca); mi.vis = mi.itens.filter(i => (a === "todas" ? !i.tor : a === "tor" ? i.tor : !i.tor && i.hist === (a === "hist")) && (!b || i.busca.includes(b))); mi.pos = 0; mi.vel = 0; }
    function abrirMissoes() {
        const ps = achar("PauseScreen")[0]; if (!ps || janelas.length) return; const s = situacao();
        const j = janela("TT2_Missoes", 368, 690, L("Missões", "Missions"), -440, () => { mi = null; animacoes.delete("missoes"); }, trans(goDe(ps)).method("get_parent").invoke());
        mi = { j, itens: lerMissoes(), orig: s.feitas, ativas: s.ativas, rasc: new Set(s.feitas), aba: "todas", busca: "", pos: 0, vel: 0, linhas: [], abas: {}, modo: "coletar no jogo", coletar: false, pular: true }; filtrar();
        botaoUI(j.c, "Fechar", "vermelho", null, 158, 323, -6, 32, 30, sairMissoes, { icone: "menu_button_cancel", is: 0.42 });
        ABAS.forEach(([k, pt, en], i) => { const x = -127.5 + 85 * i; mi.abas[k] = [botaoUI(j.c, "Aba", "roxo", L(pt, en), x, 281, -8, 81, 30, () => { mi.aba = k; filtrar(); pintarMissoes(); }, { tam: 14 }).go, botaoUI(j.c, "AbaSel", "verde", L(pt, en), x, 281, -8, 81, 30, () => { }, { tam: 14 }).go]; });
        mi.tBusca = botaoUI(j.c, "Buscar", "azul", " ", -85, 246, -8, 166, 28, buscarMissao, { tam: 14 }).texto; mi.tCont = texto(j.c, "Contagem", " ", 85, 246, -8, 160, 22, 14, 5, { cor: AMARELO });
        for (const [y, h] of [[266, 76], [-205, 66]]) sprite(j.c, "Tampa", "color_white", -2, y, -6, 344, h, 5, [0.2, 0.2, 0.2, 0.2], COR_FUNDO);   // as caixas entram e saem por tras destas faixas
        for (let i = 0; i <= MLINHAS; i++) {
            const g = vazio(j.c, "Linha", -6, 203 - i * MALT, -3, 5), t = trans(g); ligar(g, false); const f = sprite(t, "Fundo", "menu_squad_square", 0, 0, 0, 336, MALT - 4, 5, [0.12, 0.2, 0.12, 0.2]);
            sprite(t, "Caixa", "menu_squad_square", -148, 0, -1, 28, 28, 5, [0.25, 0.25, 0.25, 0.25], [0.45, 0.42, 0.55]); const l = { g, fundo: pega(f, C("tk2dSlicedSprite").type.object), marca: sprite(t, "Marca", "menu_button_green", -148, 0, -2, 22, 22, 5, [0.2, 0.2, 0.2, 0.2]) };
            l.nome = texto(t, "Nome", " ", -20, 10, -2, 216, 20, 15, 5, { alinha: 513, min: 8 }); l.desc = texto(t, "Desc", " ", -20, -11, -2, 216, 22, 11, 5, { alinha: 513, quebra: true, min: 6, cor: [0.85, 0.88, 1] }); l.sit = texto(t, "Situacao", " ", 128, 0, -2, 74, 34, 12, 5, { quebra: true, min: 7 });
            area(g, 336, MALT - 2, () => { if (mi.arrastando || (mi.dedo && !mi.dedo.lista)) return; const it = mi.vis[mi.linhas[i].n]; if (!it) return; som("clique"); mi.rasc.has(it.id) ? mi.rasc.delete(it.id) : mi.rasc.add(it.id); pintarMissoes(); }, true); ligar(g, true); mi.linhas.push(l);   // liga ja: ao acordar, o desenho volta para a camada padrao
        }
        sprite(j.c, "Trilho", "color_white", 170, 28, -3, 6, MLINHAS * MALT - 4, 5, [0.2, 0.2, 0.2, 0.2], [0, 0, 0, 0.45]); mi.barra = sprite(j.c, "Barra", "color_white", 170, 28, -4, 6, 40, 5, [0.2, 0.2, 0.2, 0.2], AMARELO);
        botaoUI(j.c, "Marcar", "roxo", L("Marcar todas da lista", "Check all listed"), -85, -190, -8, 164, 27, () => { for (const i of mi.vis) mi.rasc.add(i.id); pintarMissoes(); }, { tam: 13 });
        botaoUI(j.c, "Desmarcar", "roxo", L("Desmarcar todas da lista", "Uncheck all listed"), 85, -190, -8, 164, 27, () => { for (const i of mi.vis) mi.rasc.delete(i.id); pintarMissoes(); }, { tam: 13 });
        const opcao = (y, rot, k) => { const g = vazio(j.c, "Opcao", 0, y, -8, 5); ligar(g, false); sprite(trans(g), "Caixa", "menu_squad_square", -152, 0, 0, 24, 24, 5, [0.25, 0.25, 0.25, 0.25], [0.45, 0.42, 0.55]); const m = sprite(trans(g), "Marca", "menu_button_green", -152, 0, -1, 18, 18, 5, [0.2, 0.2, 0.2, 0.2]); texto(trans(g), "Texto", rot, 16, 0, -1, 300, 20, 13, 5, { alinha: 513 }); area(g, 336, 27, () => { mi[k] = !mi[k]; som("clique"); pintarMissoes(); }, true); ligar(g, true); return m; };
        mi.mColetar = opcao(-221, L("Concluir já coletadas (sem dar a recompensa)", "Complete as collected (no reward)"), "coletar"); mi.mPular = opcao(-248, L("Pular as conversas dessas missões", "Skip these missions' dialogues"), "pular");
        mi.bDesc = botaoUI(j.c, "Descartar", "vermelho", L("Descartar", "Discard"), -85, -298, -4, 164, 40, () => { mi.rasc = new Set(mi.orig); pintarMissoes(); }, { tam: 18 }).go;
        mi.bDesfaz = botaoUI(j.c, "Desfazer", "amarelo", L("Desfazer último", "Undo last save"), -85, -298, -4, 164, 40, () => perguntarNaPausa(L("Desfazer", "Undo"), L("Voltar o jogo para como estava antes de mexer nas missões? O que você fez depois disso se perde.", "Go back to how the game was before the mission change? Anything done after it is lost."), L("Voltar", "Go back"), desfazerMissoes), { tam: 17 }).go;
        mi.tSalvar = botaoUI(j.c, "Salvar", "verde", " ", 85, -298, -4, 164, 40, salvarMissoes, { tam: 18 }).texto;
        naFrente(j); pintarMissoes(); animar("missoes", rolarMissoes);
    }
    const perguntarNaPausa = (tit, msg, sim, f) => { const ps = achar("PauseScreen")[0]; if (ps) perguntar(tit, msg, sim, L("Cancelar", "Cancel"), f, { h: 260, z: -500 + 30, dono: trans(goDe(ps)).method("get_parent").invoke(), ordem: 400 }); };
    function sairMissoes() { const n = mudancas().length; if (!n) return mi.j.fechar(); perguntarNaPausa(L("Sair sem salvar?", "Leave without saving?"), L(`Você mudou ${n} ${n === 1 ? "item" : "itens"} e ainda não salvou.`, `You changed ${n} ${n === 1 ? "item" : "items"} and haven't saved.`), L("Sair", "Leave"), () => { if (mi) mi.j.fechar(); }); }
    function pintarLinha(l, it) {
        ligar(l.g, !!it); if (!it) return; const feita = mi.rasc.has(it.id), mud = feita !== mi.orig.has(it.id), at = mi.ativas.get(it.id), pronta = at && !!at.field("completed").value;
        ligar(l.marca, feita); mudar(l.nome, it.nome); mudar(l.desc, it.desc); pintar(l.desc, it.excl ? [1, 0.93, 0.45] : [0.85, 0.88, 1]); l.fundo.method("set_color").invoke(cor(...(mud ? [1, 0.9, 0.45] : it.hist ? [1, 0.72, 0.95] : [0.8, 0.8, 1])));
        const [s, c] = mud ? [L("Alterada", "Changed"), AMARELO] : feita ? [L("Concluída", "Done"), VERDE] : pronta ? [L("Para coletar", "To collect"), [1, 0.75, 0.3]] : at ? [L("Ativa", "Active"), [0.4, 0.9, 1]] : [L("Pendente", "Pending"), [0.8, 0.8, 0.85]]; mudar(l.sit, s); pintar(l.sit, c);
    }
    // cada caixa guarda a sua missao e anda; so troca de texto quando sai de um lado e volta pelo outro, escondida atras da faixa
    function moverLinhas(tudo) {
        const NL = MLINHAS + 1, max = Math.max(0, mi.vis.length - MLINHAS); mi.pos = Math.max(0, Math.min(max, mi.pos)); const topo = Math.floor(mi.pos);
        for (let n = topo; n < topo + NL; n++) { const l = mi.linhas[n % NL], it = mi.vis[n]; if (tudo || l.n !== n) { l.n = n; pintarLinha(l, it); } if (it) lugar(l.g, -6, 203 - (n - mi.pos) * MALT, -3); }
        const alt = MLINHAS * MALT - 4, tam = max ? Math.max(30, alt * MLINHAS / mi.vis.length) : alt; if (tudo) pega(mi.barra, C("tk2dSlicedSprite").type.object).method("set_dimensions").invoke(v2(6, tam)); lugar(mi.barra, 170, 28 + alt / 2 - tam / 2 - (max ? (alt - tam) * mi.pos / max : 0), -7);
    }
    function pintarMissoes() {
        if (!mi) return; const nMud = mudancas().length;
        for (const k in mi.abas) { ligar(mi.abas[k][0], k !== mi.aba); ligar(mi.abas[k][1], k === mi.aba); }
        mudar(mi.tBusca, mi.busca ? `"${mi.busca}"` : L("Buscar...", "Search...")); mudar(mi.tCont, `${mi.vis.filter(i => mi.rasc.has(i.id)).length} / ${mi.vis.length} ${L("concluídas", "done")}`);
        moverLinhas(true);
        ligar(mi.mColetar, mi.coletar); ligar(mi.mPular, mi.pular); ligar(mi.bDesc, nMud > 0); ligar(mi.bDesfaz, !nMud && !!T.memoria.antesMissoes); mudar(mi.tSalvar, nMud ? `${L("Salvar", "Save")} (${nMud})` : L("Salvar", "Save"));
    }
    function rolarMissoes() {
        if (!mi) return false; if (janelas[janelas.length - 1] !== mi.j) { mi.dedo = null; return true; } const I = C("UnityEngine.Input");
        const agora = Date.now(), dt = Math.min(0.05, (agora - (mi.quando || agora)) / 1000); mi.quando = agora;
        if (!I.method("GetMouseButton", 1).invoke(0)) {
            if (mi.dedo) { if (agora - mi.dedo.mexeu > 90 || mi.dedo.barra) mi.vel = 0; mi.dedo = null; const eu = mi; setTimeout(() => { eu.arrastando = false; }, 120); }
            if (Math.abs(mi.vel) > 0.15) { const antes = mi.pos; mi.pos += mi.vel * dt; mi.vel *= Math.exp(-3.2 * dt); moverLinhas(false); if (mi.pos === antes) mi.vel = 0; } else mi.vel = 0;   // desliza e para aos poucos
            return true;
        }
        const p = I.method("get_mousePosition", 0).invoke(), Sc = C("UnityEngine.Screen"), k = porPixel() / mi.j.cabe, x = (p.field("x").value - Sc.method("get_width", 0).invoke() / 2) * k, y = (p.field("y").value - Sc.method("get_height", 0).invoke() / 2) * k;
        if (!mi.dedo) { mi.dedo = { y, ult: y, pos: mi.pos, barra: x > 150, lista: y < 230 && y > -175, mexeu: agora }; if (Math.abs(mi.vel) > 1) mi.arrastando = true; mi.vel = 0; return true; } if (!mi.dedo.lista) return true;
        const d = y - mi.dedo.y, max = Math.max(0, mi.vis.length - MLINHAS), alt = MLINHAS * MALT; if (Math.abs(d) > 8) mi.arrastando = true; if (!mi.arrastando) return true;
        if (y !== mi.dedo.ult) { if (dt > 0) mi.vel = mi.vel * 0.4 + (y - mi.dedo.ult) / MALT / dt * 0.6; mi.dedo.ult = y; mi.dedo.mexeu = agora; }
        mi.pos = mi.dedo.barra ? (28 + alt / 2 - y) / alt * max : mi.dedo.pos + d / MALT; moverLinhas(false); return true;
    }
    function buscarMissao() {
        if (T.memoria.teclado) return; const k = T.memoria.teclado = C("UnityEngine.TouchScreenKeyboard").method("Open", 8).invoke(S(mi.busca), 0, false, false, false, false, S(L("Buscar missão", "Search mission")), 40); let ref = null; try { ref = k.ref(false); } catch (e) { }
        animar("tecladoMissao", () => { const n = inteiro(k.method("get_status").invoke()); if (n === 0) return true; T.memoria.teclado = null; if (n !== 2 && mi) { mi.busca = k.method("get_text").invoke().content.trim(); filtrar(); pintarMissoes(); } if (ref) try { ref.free(); } catch (e) { } return false; });
    }
    function recarregarCidade() { const c = cena(); while (janelas.length) janelas[janelas.length - 1].fechar(); C("PauseManager").method("get_instance").invoke().method("Resume").invoke(); C("CityController").method("set_previousCityScene", 1).invoke(S(c)); C("LoadingScreenCover").method("ReloadActiveScene", 1).invoke(true); }
    function salvarMissoes() {
        const m = mudancas(); if (!m.length) return som("erro"); const pl = jogador(), feitas = pl.method("get_completedMissions").invoke(), ativas = pl.method("get_activeMissions").invoke(), tors = pl.method("get_completedTournaments").invoke(), dia = Math.max(0, pl.method("get_currentDay").invoke());
        T.memoria.antesMissoes = salvarJogo();   // o desfazer volta para este ponto
        const novas = [];
        for (const it of m) {
            const marcar = mi.rasc.has(it.id);
            if (it.tor) {
                const ja = lista(tors).find(t => t.field("tournamentName").value.content === it.tor);
                if (marcar && !ja) { const o = breve(C("TournamentCompletedData").alloc()); o.method(".ctor", 0).invoke(); o.field("tournamentName").value = S(it.tor); o.field("dayCompleted").value = dia; tors.method("Add").invoke(o); } else if (!marcar && ja) tors.method("Remove").invoke(ja);
            } else if (!marcar) pl.method("DeleteCompletedMission", 1).invoke(it.id);
            else if (mi.coletar) { novas.push(it.id); pl.method("SilentlyCompleteMission", 2).invoke(it.id, false); }
            else {   // fica pronta no comunicador: a pessoa toca em coletar e ganha a recompensa
                novas.push(it.id); let d = lista(ativas).find(x => x.field("uid").value === it.id); if (!d) { d = breve(C("MissionData").alloc()); d.method(".ctor", 0).invoke(); d.field("uid").value = it.id; d.method("Initialize", 0).invoke(); d.field("currentAmount").value = 1; ativas.method("Add").invoke(d); }
                d.field("active").value = true; d.field("completed").value = true; d.field("collected").value = false;
            }
        }
        let conv = 0; if (mi.pular && novas.length) { const N = new Set(novas), D = new Set([...mi.rasc]); for (const c in CONVERSAS) { const [da, fim] = CONVERSAS[c]; if ((N.has(da) || N.has(fim)) && (da < 0 || D.has(da))) { SU().method("SetInt", 3).invoke(S(c), 1, false); conv++; } } }
        if (novas.includes(101) && (mi.pular || novas.length > 1) && !pl.method("HasTriggered", 1).invoke(S("LODBuildingActivated"))) { pl.method("SetTrigger", 1).invoke(S("LODBuildingActivated")); pularAulaLegiao(); log("cena do predio da Legiao pulada"); }   // senao ela comeca do nada ao recarregar a cidade
        salvarSemChip(); SU().method("Save", 0).invoke(); log("missoes: ", m.length, "mudancas,", novas.length, "novas,", conv, "conversas puladas"); recarregarCidade();
    }
    function desfazerMissoes() { const b = T.memoria.antesMissoes; if (!b) return; T.memoria.antesMissoes = null; arq.gravar(caminhoSave(), b); SU().method("LoadSaveFile", 0).invoke(); jogador().method("Load", 0).invoke(); log("missoes desfeitas"); recarregarCidade(); }

    // =====================================================================================================
    //  MUSICA DE BATALHA: a original, a versao em portugues ou as que a pessoa adicionar (MP3, OGG, WAV); uma so ou sorteio entre as marcadas
    // =====================================================================================================
    const prefMus = (k, v) => { if (v === undefined) return PP.method("GetInt", 2).invoke(S("TT2MOD_" + k), 0) === 1; PP.method("SetInt", 2).invoke(S("TT2MOD_" + k), v ? 1 : 0); PP.method("Save", 0).invoke(); };
    const FIXAS = [{ id: "en", nome: () => L("Night Begins to Shine (original)", "Night Begins to Shine (original)") }, { id: "pt", nome: () => L("A Noite Vai Brilhar (português)", "Night Begins to Shine (Portuguese)") }];
    let mus = null;   // { minhas: [{ id, nome, tipo }], uma: id, varias: [ids], sortear }
    function lerMusicas() {
        if (mus) return mus; abrirPasta(); arq.pasta(base + "/musicas"); let d = null; try { d = JSON.parse(arq.lerTexto(base + "/musicas.json")); } catch (e) { }
        const pt = prefMus("MUSICA_PT") ? "pt" : "en"; d = d && typeof d === "object" ? d : {};
        mus = { minhas: (Array.isArray(d.minhas) ? d.minhas : []).filter(m => m && /^s[a-z0-9]+$/.test(m.id) && [13, 14, 20].includes(m.tipo)), uma: d.uma || pt, varias: Array.isArray(d.varias) ? d.varias : [], sortear: !!d.sortear };
        const ha = todasMusicas().map(m => m.id); if (!ha.includes(mus.uma)) mus.uma = pt; mus.varias = mus.varias.filter(i => ha.includes(i)); return mus;
    }
    const todasMusicas = () => [...FIXAS.map(m => ({ id: m.id, nome: m.nome(), fixa: true })), ...mus.minhas];
    const gravarMusicas = () => arq.gravar(base + "/musicas.json", JSON.stringify(mus));
    // tipo pelo conteudo, nao pelo nome: 13 MP3, 14 OGG, 20 WAV (numeros do Unity); 0 = o jogo nao toca
    function tipoMusica(b) {
        if (!b || b.byteLength < 5000) return 0; const u = new Uint8Array(b, 0, 80), s = String.fromCharCode(...u);
        if (s.startsWith("ID3") || u[0] === 0xff && (u[1] & 0xe0) === 0xe0 && (u[1] >> 1 & 3) === 1) return 13;
        if (s.startsWith("OggS")) return s.includes("vorbis") ? 14 : 0; return s.startsWith("RIFF") && s.slice(8, 12) === "WAVE" ? 20 : 0;
    }
    const MU = T.memoria.musica = T.memoria.musica || { prox: null, atual: null, tocou: 0 };   // atual = a que esta tocando; prox = a da proxima batalha, ja lida
    function soltarMusica(m) { if (!m) return; try { if (m.clip && T.vivo(m.clip)) destruir(m.clip); if (m.raizClip) m.raizClip.free(); if (m.raiz) m.raiz.free(); } catch (e) { log("soltar musica", e); } }
    function sortearMusica() {
        lerMusicas(); if (!mus.sortear || !mus.varias.length) return mus.uma;
        const ult = MU.atual ? MU.atual.id : MU.ultima, op = mus.varias.length > 1 ? mus.varias.filter(i => i !== ult) : mus.varias; return op[Math.floor(Math.random() * op.length)];
    }
    function prepararMusica() {   // escolhe e le do disco a musica da proxima batalha
        const id = sortearMusica(); if (MU.prox && MU.prox.id === id) return; if (MU.prox && MU.prox !== MU.atual) soltarMusica(MU.prox); MU.prox = null;
        if (id === "en") { MU.prox = { id, pronto: true }; return; } if (MU.atual && MU.atual.id === id && MU.atual.pronto) { MU.prox = MU.atual; return; }
        const minha = mus.minhas.find(m => m.id === id), local = minha ? `${base}/musicas/${id}` : base + "/musica_pt.mp3", tem = !minha && arq.ler(local);
        const url = minha || tem && tem.byteLength > 1000 ? "file://" + local : "jar:file://" + C("UnityEngine.Application").method("get_dataPath").invoke().content + "!/assets/tt2mod/musica_pt.mp3";
        const w = C("UnityEngine.WWW").alloc(); w.method(".ctor", 1).overload("System.String").invoke(S(url)); const m = MU.prox = { id, tipo: minha ? minha.tipo : 13, w, raiz: w.ref(true), pronto: false }, ini = Date.now();
        const ver = () => T.principal(() => { try {
            if (MU.prox !== m) return; if (!w.method("get_isDone").invoke()) { if (Date.now() - ini < 30000) setTimeout(ver, 200); return; }
            const er = w.method("get_error").invoke(); if (!er.isNull() && er.content) { log("musica nao abriu:", er.content, id); return; } m.pronto = true; log("musica pronta:", id, Date.now() - ini, "ms");
        } catch (e) { log("musica", e); } }); setTimeout(ver, 100);
    }
    function novoClip(m) {
        if (!MU.icall) MU.icall = new NativeFunction(new NativeFunction(Process.getModuleByName("libil2cpp.so").getExportByName("il2cpp_resolve_icall"), "pointer", ["pointer"])(Memory.allocUtf8String("UnityEngine.Networking.WebRequestWWW::InternalCreateAudioClipUsingDH")), "pointer", ["pointer", "pointer", "bool", "bool", "int"], LIVRE);
        const c = MU.icall(m.w.field("_uwr").value.field("m_DownloadHandler").value, S("musica" + ({ 14: ".ogg", 20: ".wav" }[m.tipo] || ".mp3")), 0, 1, m.tipo); if (c.isNull()) return null;   // fica compactada na memoria
        if (m.clip && T.vivo(m.clip)) destruir(m.clip); if (m.raizClip) m.raizClip.free(); m.clip = Obj(c); m.raizClip = m.clip.ref(true); return m.clip;
    }
    function musicaDaVez() {   // o jogo pode pedir a musica mais de uma vez na mesma batalha: nesse caso repete
        const repete = MU.atual && Date.now() - MU.tocou < 20000; let m = repete ? MU.atual : MU.prox && MU.prox.pronto ? MU.prox : MU.atual;
        if (!m || !m.pronto) { prepararMusica(); return null; }
        if (m !== MU.atual) { const velha = MU.atual; MU.atual = m; MU.prox = null; if (velha) soltarMusica(velha); } else if (MU.prox === m) MU.prox = null;
        if (!repete) { MU.tocou = Date.now(); MU.ultima = m.id; setTimeout(() => T.principal(() => { try { prepararMusica(); } catch (e) { log("proxima musica", e); } }), 21000); }
        return m;
    }
    T.gancho("GFAudioManager", "PlayClipFromResources", 8, { entra(a) {
        this.k = null; if (a[1].isNull()) return; const p = new Il2Cpp.String(a[1]).content; if (!/music_nbts/.test(p)) return;
        const m = musicaDaVez(); if (!m || m.id === "en") return; const c = novoClip(m); if (!c) return log("musica recusada pelo jogo:", m.id); const d = Obj(a[0]).field("_preloadedClips").value, k = Obj(a[1]);
        this.antes = d.method("ContainsKey").invoke(k) ? d.method("get_Item").invoke(k) : null; d.method("set_Item").invoke(k, c); this.d = d; this.k = k; log("tocando:", m.id);
    }, sai() { if (!this.k) return; if (this.antes) this.d.method("set_Item").invoke(this.k, this.antes); else this.d.method("Remove", 1).invoke(this.k); } });
    function temaEmTodas() {
        const quer = prefMus("MUSICA_TODAS"), orig = T.memoria.temas = T.memoria.temas || {};
        for (const d of achar("BattleArenaDatabase", true)) for (const a of lista(d.method("get_arenas").invoke())) {
            const u = a.field("_uid").value, f = a.field("_battleThemePath"); if (orig[u] === undefined) orig[u] = f.value.isNull() ? "" : f.value.content; f.value = S(quer ? "Audio/Music/music_nbts" : orig[u]);
        }
    }
    T.gancho("BattleController", "Awake", 0, { entra() { temaEmTodas(); } });
    const nomeMusica = () => { lerMusicas(); if (mus.sortear && mus.varias.length > 1) return L("Sorteio: ", "Shuffle: ") + mus.varias.length + L(" músicas", " songs"); const id = mus.sortear && mus.varias.length ? mus.varias[0] : mus.uma, m = todasMusicas().find(x => x.id === id); return m ? m.nome : "?"; };
    function caixaMarcar(pai, n, s, x, y, w, acao) {
        const cx = vazio(pai, n, x, y, -4, 5); ligar(cx, false); const lg = naLegiao() && !!colecaoLegiao(); sprite(trans(cx), "Caixa", lg ? "multiplayermenu_generalbutton" : "menu_squad_square", 14 - w / 2, 0, 0, 26, 26, 5, [0.25, 0.25, 0.25, 0.25]);
        const marca = sprite(trans(cx), "Marca", "menu_button_green", 14 - w / 2, 0, -1, 20, 20, 5, [0.2, 0.2, 0.2, 0.2]); texto(trans(cx), "Texto", s, 16, 0, -1, w - 36, 24, 16, 5, { alinha: 513, min: 9 }); area(cx, w, 32, acao); ligar(cx, true); return marca;
    }
    function menuMusica(ctrl) {   // em Configuracoes > Jogo
        const m = ctrl.field("gameSettingsMenu").value; if (!T.vivo(m)) return; let g = null; for (const f of filhos(trans(goDe(m)))) if (nome(f) === "MoreSettingsObjectGroup") g = f; if (!g) return;
        const de = {}; for (const f of filhos(g)) de[nome(f)] = goDe(f); if (de.TT2_Musica) { pintarMusica(); return; } if (!de.ChangeLanguageLeft || !de.Backing) return;
        escala(de.Backing, 1); trans(de.Backing).method("set_localScale").invoke(v3(1, 1.46, 1)); lugar(de.Backing, 0, -60, 0); lugar(de.ResetDataBtn, 0, -195, 0);
        const p = vazio(g, "TT2_Musica", 0, 0, 0, 5), t = trans(p);
        texto(t, "Rotulo", L("Música de batalha", "Battle music"), 0, -42, -5, 260, 18, 15, 5);
        menuMus.txt = botaoUI(t, "Escolher", "roxo", " ", 0, -80, -4, 250, 38, abrirMusicas, { tam: 17, min: 8 }).texto;
        menuMus.marca = caixaMarcar(t, "TT2_Todas", L("Tocar em todos os cenários", "Play in every arena"), 0, -128, 250, () => { prefMus("MUSICA_TODAS", !prefMus("MUSICA_TODAS")); temaEmTodas(); som("clique"); pintarMusica(); }); pintarMusica();
    }
    const menuMus = {};
    function pintarMusica() { mudar(menuMus.txt, nomeMusica()); ligar(menuMus.marca, prefMus("MUSICA_TODAS")); }
    // ---- a janela de musicas ----
    let tm = null; const MUL = 5, MUALT = 46;
    // os botoes da tela de configuracoes ficam na frente das janelas: saem para o lado enquanto a janela esta aberta e voltam ao fechar
    function afastarConfiguracoes() {
        const saiu = []; for (const c of achar("TitleScreenController")) for (const k of ["gameSettingsMenu", "settingsMenu"]) try {
            const m = c.field(k).value; if (T.vivo(m)) for (const f of filhos(trans(goDe(m)))) { if (nome(f).startsWith("TT2_")) continue; const p = f.method("get_localPosition").invoke(), v = ["x", "y", "z"].map(e => p.field(e).value), go = goDe(f); if (saiu.some(x => x[0].handle.equals(go.handle))) continue; saiu.push([go, v]); lugar(go, v[0] + 5000, v[1], v[2]); }
        } catch (e) { log("configuracoes", k, e); }
        return () => { for (const [go, v] of saiu) if (T.vivo(go)) lugar(go, ...v); };
    }
    const usada = id => mus.sortear ? mus.varias.includes(id) : mus.uma === id;
    function mudouMusica() { gravarMusicas(); pintarMusicas(); pintarMusica(); prepararMusica(); }
    function abrirMusicas() {
        if (tm || janelas.length) return; mus = null; lerMusicas();
        const j = janela("TT2_Musicas", 356, 500, L("Música de batalha", "Battle music"), -300, () => { tm = null; animacoes.delete("musicas"); voltar(); }), voltar = afastarConfiguracoes(); tm = { j, topo: 0, linhas: null };
        botaoUI(j.c, "Fechar", "vermelho", null, 153, 229, -6, 34, 32, () => j.fechar(), { icone: "menu_button_cancel", is: 0.45 });
        tm.dica = texto(j.c, "Dica", " ", 0, 196, -4, 320, 22, 14, 5, { cor: AMARELO, min: 9 });
        tm.sorteio = caixaMarcar(j.c, "Sortear", L("Sortear uma música a cada batalha", "Play a random song each battle"), 0, -76, 310, () => {
            if (tm.arrastando) return; mus.sortear = !mus.sortear; if (mus.sortear && !mus.varias.length) mus.varias = [mus.uma]; som("clique"); mudouMusica(); });
        botaoUI(j.c, "Adicionar", "verde", L("Adicionar músicas", "Add songs"), 0, -120, -6, 230, 40, () => adicionarMusicas(), { tam: 19 });
        texto(j.c, "Tipos", L("Do seu celular: MP3, OGG ou WAV, até 16 MB cada.", "From your phone: MP3, OGG or WAV, up to 16 MB each."), 0, -154, -4, 320, 18, 13, 5, { min: 8 });
        tm.onde = texto(j.c, "Onde", " ", 0, -173, -4, 320, 18, 13, 5, { min: 8, cor: AMARELO }); pintarMusicas(); animar("musicas", rolarMusicas);
    }
    function pintarMusicas() {
        if (!tm) return; if (T.vivo(tm.linhas)) { ligar(tm.linhas, false); destruir(tm.linhas); }
        const ms = todasMusicas(), max = Math.max(0, ms.length - MUL); tm.topo = Math.max(0, Math.min(max, tm.topo)); const g = tm.linhas = vazio(tm.j.c, "Linhas", 0, 0, -2, 5), t = trans(g);
        mudar(tm.dica, mus.sortear ? L("Marque as que entram no sorteio (", "Check the songs to shuffle (") + mus.varias.length + ")" : L("Toque na música que você quer ouvir", "Tap the song you want to hear")); ligar(tm.sorteio, mus.sortear);
        mudar(tm.onde, prefMus("MUSICA_TODAS") ? L("Toca em todos os cenários.", "Plays in every arena.") : L("Toca só na arena radical. Mude em Configurações.", "Plays only in the radical arena. Change it in Settings."));
        ms.slice(tm.topo, tm.topo + MUL).forEach((m, i) => {
            const y = 160 - i * MUALT, on = usada(m.id), l = vazio(t, "Musica", -4, y, 0, 5), lt = trans(l); ligar(l, false);
            sprite(lt, "Fundo", on ? "menu_squad_tab_base" : "menu_squad_square", 0, 0, 0, 324, MUALT - 4, 5, [0.2, 0.2, 0.2, 0.2], on ? null : [0.75, 0.75, 0.85]);
            sprite(lt, "Caixa", "menu_squad_square", -142, 0, -1, 24, 24, 5, [0.25, 0.25, 0.25, 0.25]); if (on) sprite(lt, "Marca", "menu_button_green", -142, 0, -2, 18, 18, 5, [0.2, 0.2, 0.2, 0.2]);
            texto(lt, "Nome", m.nome, m.fixa ? 14 : -28, m.fixa ? 0 : 6, -2, m.fixa ? 280 : 192, m.fixa ? 30 : 22, 17, 5, { alinha: 513, min: 9 }); area(l, 324, MUALT - 4, () => { if (tm && !tm.arrastando) marcarMusica(m.id); }); ligar(l, true);
            if (!m.fixa) { const mb = tamanhoMus(m.id); if (mb) texto(lt, "Tamanho", mb, -28, -11, -2, 192, 13, 11, 5, { alinha: 513, min: 7 }); botaoUI(t, "Excluir", "vermelho", L("Apagar", "Delete"), 116, y, -6, 74, 28, () => { if (tm && !tm.arrastando) excluirMusica(m); }, { tam: 14 }); }
        });
        if (max) { const alt = MUL * MUALT - 6, tam = Math.max(30, alt * MUL / ms.length), y0 = 160 + MUALT / 2 - 3; sprite(t, "Trilho", "color_white", 167, y0 - alt / 2, 0, 4, alt, 5, [0.2, 0.2, 0.2, 0.2], [0, 0, 0, 0.45]); sprite(t, "Barra", "color_white", 167, y0 - tam / 2 - (alt - tam) * tm.topo / max, -1, 4, tam, 5, [0.2, 0.2, 0.2, 0.2], AMARELO); }
    }
    function marcarMusica(id) {
        if (mus.sortear) { if (mus.varias.includes(id)) { if (mus.varias.length < 2) return som("erro"); mus.varias = mus.varias.filter(i => i !== id); } else mus.varias.push(id); } else mus.uma = id;
        som("clique"); mudouMusica();
    }
    function tamanhoMus(id) { try { const f = new File(`${base}/musicas/${id}`, "rb"); f.seek(0, 2); const n = f.tell(); f.close(); return (n / 1048576).toFixed(1).replace(".", L(",", ".")) + " MB"; } catch (e) { return ""; } }
    function excluirMusica(m) {
        perguntar(L("Apagar música?", "Delete song?"), m.nome + L("\n\nEla sai só do jogo e libera o espaço. O arquivo do seu celular continua.", "\n\nIt is only removed from the game. The file on your phone stays."), L("Apagar", "Delete"), L("Cancelar", "Cancel"), () => {
            mus.minhas = mus.minhas.filter(x => x.id !== m.id); mus.varias = mus.varias.filter(i => i !== m.id); if (mus.uma === m.id) mus.uma = "en"; if (!mus.varias.length) mus.sortear = false; arq.apagar(`${base}/musicas/${m.id}`); mudouMusica();
        }, { corSim: "vermelho", tam: 18 });
    }
    function adicionarMusicas() {
        pedirAndroid("tt2arq://importar", r => {
            if (r === "cancelado") return; const n = parseInt((/^ok (\d+)$/.exec(r) || [])[1], 10); if (!(n > 0)) return aviso(L("Ops!", "Oops!"), L("O celular não conseguiu abrir o arquivo.", "The phone couldn't open the file."));
            lerMusicas(); const novas = []; let ruins = 0;
            for (let i = 0; i < n; i++) {
                const p = `${base}/entrada/${i}.sav`, tipo = tipoMusica(arq.ler(p)), id = novoId();
                if (tipo && _rename(utf(p), utf(`${base}/musicas/${id}`)) === 0) {
                    const nm = limpo((arq.lerTexto(`${base}/entrada/${i}.txt`) || "").replace(/\.[a-z0-9]{2,4}$/i, "").replace(/_/g, " ")) || L("Música", "Song"); let nn = nm; for (let k = 1; mus.minhas.some(x => x.nome === nn); k++) nn = `${nm} (${k})`;
                    mus.minhas.push({ id, nome: nn, tipo }); novas.push(id);
                } else { ruins++; arq.apagar(p); } arq.apagar(`${base}/entrada/${i}.txt`);
            }
            if (novas.length) { if (mus.sortear) mus.varias.push(...novas); else mus.uma = novas[0]; if (tm) tm.topo = 1e6; mudouMusica(); } log("musicas novas:", novas.length, "recusadas:", ruins);
            if (ruins) aviso(L("Atenção", "Heads up"), L(`${ruins} arquivo(s) não entraram. Use MP3, OGG ou WAV de até 16 MB. Áudio do WhatsApp e M4A não funcionam.`, `${ruins} file(s) were not added. Use MP3, OGG or WAV up to 16 MB. WhatsApp audio and M4A don't work.`));
        });
    }
    function rolarMusicas() {   // arrastar a lista com o dedo, uma linha por vez
        if (!tm) return false; if (janelas[janelas.length - 1] !== tm.j) { tm.dedo = null; return true; } const I = C("UnityEngine.Input");
        if (!I.method("GetMouseButton", 1).invoke(0)) { if (tm.dedo) { tm.dedo = null; const eu = tm; setTimeout(() => { eu.arrastando = false; }, 120); } return true; }
        const y = I.method("get_mousePosition", 0).invoke().field("y").value * porPixel() / tm.j.cabe; if (!tm.dedo) { tm.dedo = { y, topo: tm.topo }; return true; }
        const d = y - tm.dedo.y; if (Math.abs(d) > 12) tm.arrastando = true; if (tm.arrastando) { const v = Math.max(0, Math.min(Math.max(0, todasMusicas().length - MUL), tm.dedo.topo + Math.round(d / (MUALT * 0.8)))); if (v !== tm.topo) { tm.topo = v; pintarMusicas(); } } return true;
    }
    T.gancho("TitleScreenController", "ShowGameSettingsMenu", 0, { entra(a) { this.c = a[0]; }, sai() { const p = this.c; T.principal(() => { const c = Obj(p); if (T.vivo(c)) menuMusica(c); }); } });

    // =====================================================================================================
    //  REDISTRIBUIR PONTOS DO BONECO (torre)
    // =====================================================================================================
    // tipo do jogo: 0 vida, 1 forca, 3 sorte, 4 esquiva (2, velocidade, nao aparece)
    const STATUS = [{ k: "healthStat", tipo: 0, lista: "hitPointsUpgradeRewards", tier: "hitPointsTier" }, { k: "attackStat", tipo: 1, lista: "attackUpgradeRewards", tier: "attackTier" },
        { k: "dodgeStat", tipo: 4, lista: "dodgeUpgradeRewards", tier: "dodgeTier" }, { k: "luckStat", tipo: 3, lista: "luckUpgradeRewards", tier: "luckTier" }];
    // tela comprida: o jogo so traz o ajuste de zoom de alguns celulares (S8, Pixel 2, iPhone X); nos outros a torre fica grande demais e corta dos lados
    function ajustarZoom(cam) {
        const ovs = cam.field("resolutionOverride").value; if (ovs.isNull()) return; let s8 = null, geral = null;
        for (const o of ovs) { const n = o.field("name").value.content; if (n === "S8 FHD+") s8 = o; if (n === "Override") geral = o; }
        const w = C("UnityEngine.Screen").method("get_width", 0).invoke(), h = C("UnityEngine.Screen").method("get_height", 0).invoke();
        if (!s8 || !geral || h / w < 1.85 || geral.handle.add(0x44).readS32() !== 2) return;   // 2 = FitHeight; a pausa usa outro modo e ja cabe
        geral.field("scale").value = s8.field("scale").value * w / 1080; geral.handle.add(0x44).writeS32(0);   // autoScaleMode = None
    }
    T.gancho("tk2dCamera", "Awake", 0, { entra(a) { try { ajustarZoom(Obj(a[0])); } catch (e) { log("zoom", e); } } });
    for (const c of achar("tk2dCamera", true)) try { ajustarZoom(c); } catch (e) { log("zoom", e); }

    const RECUO = 20; let ed = null;   // edicao aberta
    const numeros = l => { const r = []; if (!l || l.isNull()) return r; const n = l.method("get_Count").invoke(), g = l.method("get_Item", 1); for (let i = 0; i < n; i++) r.push(g.invoke(i)); return r; };
    function lerPontos(ch) {
        const def = ch.method("get_characterDefinition").invoke(), tab = ch.method("get_levelTable").invoke(), sel = numeros(ch.method("get_selectedRewards").invoke());
        const st = STATUS.map(s => {
            const premios = lista(tab.field(s.lista).value).map(r => ({ uid: r.field("uid").value, v: r.field("statValueInt").value })), ids = new Set(premios.map(p => p.uid)), meus = sel.filter(u => ids.has(u));
            const b = def.method("GetBaseStatByType", 1).invoke(s.tipo), off = def.method("GetBaseStatOffsetByType", 1).invoke(s.tipo), max = def.method("GetMaxStatByType", 1).invoke(s.tipo);
            const extra = ch.method("GetModifiedBaseStatByType", 1).invoke(s.tipo) - ch.method("GetBaseStatByType", 1).invoke(s.tipo);   // bonus de time e chip
            return { ...s, premios, ids, n: meus.length, base: b, off, max, extra };
        });
        const total = st.reduce((a, s) => a + s.n, 0); return { st, total, sel, teto: Math.ceil(total / 2) };
    }
    // valor do status com n pontos, igual ao jogo: soma, para no maximo da figura
    const comPontos = (s, n) => { let v = s.base; for (let i = 0; i < n; i++) v = Math.min(v + s.premios[i].v, s.max - s.off); return v + s.off; };
    const personagem = cv => cv.method("get_character").invoke();
    const ehMeu = ch => T.vivoObj(ch) && lista(jogador().method("get_characters").invoke()).some(c => c.handle.equals(ch.handle));

    function botaoRedistribuir(cv) {
        const pai = trans(goDe(cv)); let go = null; for (const f of filhos(pai)) if (nome(f) === "TT2_Redistribuir") go = goDe(f);
        const ch = personagem(cv), pode = ehMeu(ch) && ch.method("get_level").invoke() > 1 && lerPontos(ch).total > 0;
        if (!go) {
            if (!pode) return;
            go = botaoUI(pai, "TT2_Redistribuir", "amarelo", L("Redistribuir pontos", "Reassign points"), 62, -112, -25, 136, 27, () => { const c = achar("CharacterView")[0]; if (c) abrirEdicao(c); }, { camada: 14, tam: 14 }).go;
        }
        ligar(go, pode && !ed);
    }
    function abrirEdicao(cv) {
        if (ed) return; const ch = personagem(cv); if (!ehMeu(ch)) return;
        const p = lerPontos(ch); if (!p.total) return; const raizCv = trans(goDe(cv));
        // esconde o que nao combina com a edicao e devolve no fim
        const some = []; const esconder = go => { if (T.vivo(go) && go.method("get_activeSelf").invoke()) { some.push(go); ligar(go, false); } };
        for (const f of filhos(raizCv)) if (/^(ModChipSlot|FavoriteButton|Button_|TT2_Redistribuir|Anchor )/.test(nome(f))) esconder(goDe(f));
        const g = vazio(raizCv, "TT2_Edicao", 0, 0, 0, 14), t = trans(g);
        const barras = goDe(trans(goDe(cv.field("healthStat").value)).method("get_parent").invoke()), bp = trans(barras).method("get_localPosition").invoke(), casa = ["x", "y", "z"].map(k => bp.field(k).value); lugar(barras, casa[0] - RECUO, casa[1], casa[2]);
        ed = { cv, ch, p, g, barras, casa, some, n: p.st.map(s => s.n), antes: p.st.map(s => s.n), passos: [], linhas: [], uid: ch.method("get_uid").invoke() };
        p.st.forEach((s, i) => {
            const vs = cv.field(s.k).value, pos = trans(goDe(vs)).method("get_localPosition").invoke(), y = 52.7 + pos.field("y").value;
            botaoUI(t, "Menos" + i, "amarelo", "-", -56, y, -40, 22, 20, () => mexer(i, -1), { camada: 14, tam: 20, cor: AZUL_ESCURO, semContorno: true });
            botaoUI(t, "Mais" + i, "amarelo", "+", 127, y, -40, 22, 20, () => mexer(i, 1), { camada: 14, tam: 20, cor: AZUL_ESCURO, semContorno: true });
            const cheia = vs.field("fillSprite").value, extra = copiar(goDe(cheia)); extra.method("set_name").invoke(S("TT2_Extra"));
            trans(extra).method("SetParent", 2).invoke(trans(goDe(vs)), false); lugar(extra, 0, 0, -6); ligar(extra, false);
            ed.linhas.push({ vs, txt: vs.field("textMesh").value, extra, sp: pega(extra, C("tk2dClippedSprite").type.object), min: vs.field("statFillSpriteMin").value, max: vs.field("statFillSpriteMax").value });
        });
        const cx = 36;
        sprite(t, "Caixa", "menu_squad_tab_base", cx, -52, -30, 184, 24, 14, [0.2, 0.2, 0.2, 0.2]);
        texto(t, "Rotulo", L("Pontos disponíveis:", "Points available:"), cx - 18, -52, -33, 136, 20, 14, 14); ed.pontos = texto(t, "Pontos", "0", cx + 70, -52, -33, 36, 22, 19, 14, { cor: AMARELO });
        const b = (n, est, s, x, y, f) => botaoUI(t, n, est, s, x, y, -30, 88, 25, f, { camada: 14, tam: 14 });
        b("Zerar", "roxo", L("Redefinir", "Reset"), cx - 48, -81, () => { guardarPasso(); ed.n = ed.n.map(() => 0); atualizar(); });
        b("Desfazer", "roxo", L("Desfazer", "Undo"), cx + 48, -81, () => { if (!ed.passos.length) return som("erro"); ed.n = ed.passos.pop(); atualizar(); });
        b("Cancelar", "vermelho", L("Cancelar", "Cancel"), cx - 48, -110, () => fecharEdicao());
        b("Confirmar", "verde", L("Confirmar", "Confirm"), cx + 48, -110, confirmar);
        ed.msg = texto(t, "Aviso", "", cx, -142, -33, 190, 34, 14, 14, { quebra: true, cor: [1, 0.5, 0.45], min: 9 });
        atualizar();
    }
    const guardarPasso = () => { ed.passos.push([...ed.n]); if (ed.passos.length > 100) ed.passos.shift(); };
    const sobrando = () => ed.p.total - ed.n.reduce((a, b) => a + b, 0);
    const mostrado = (s, n) => comPontos(s, n) + s.extra;
    function atualizar() {
        ed.p.st.forEach((s, i) => {
            const l = ed.linhas[i], v0 = mostrado(s, ed.antes[i]), v1 = mostrado(s, ed.n[i]), x = v => l.min + (l.max - l.min) * Math.max(0, Math.min(1, v / s.max));
            mudar(l.txt, String(v1)); pintar(l.txt, v1 > v0 ? VERDE : v1 < v0 ? VERMELHO : BRANCO); ligar(l.extra, v1 !== v0);
            if (v1 !== v0) {
                const a = Math.min(x(v0), x(v1)), b = Math.max(x(v0), x(v1));
                l.sp.method("set_color").invoke(cor(...(v1 > v0 ? [0.2, 1, 0.3] : [1, 0.22, 0.2])));
                l.sp.method("set_ClipRect").invoke(valor("UnityEngine.Rect", { m_XMin: a, m_YMin: 0, m_Width: b - a, m_Height: 1 }));
            }
        });
        mudar(ed.pontos, String(sobrando())); mudar(ed.msg, "");
    }
    function falhar(i, s) {   // som de erro, numero vermelho que cresce e volta
        som("erro"); mudar(ed.msg, s); const eu = ed; eu.msgAte = Date.now() + 3500;
        animar("msg", () => { if (ed !== eu) return false; if (Date.now() > eu.msgAte) { mudar(eu.msg, ""); return false; } return true; });
        const alvo = i < 0 ? eu.pontos : eu.linhas[i].txt, go = goDe(alvo), ini = Date.now(); pintar(alvo, VERMELHO);
        animar("pulo" + i, () => {
            if (!T.vivo(go)) return false; const t = (Date.now() - ini) / 450; if (t < 1) { escala(go, 1 + Math.sin(t * Math.PI) * 0.45); return true; }
            escala(go, 1); if (ed === eu) { if (i < 0) pintar(alvo, AMARELO); else { const s = eu.p.st[i], a = mostrado(s, eu.antes[i]), b = mostrado(s, eu.n[i]); pintar(alvo, b > a ? VERDE : b < a ? VERMELHO : BRANCO); } } else pintar(alvo, BRANCO); return false;
        });
    }
    function mexer(i, d) {
        if (!ed) return; const s = ed.p.st[i], n = ed.n[i];
        if (d < 0) { if (n <= 0) return falhar(i, L("Não dá para diminuir mais que o padrão da figura no nível 1.", "You can't go below the figure's level 1 stats.")); }
        else {
            if (sobrando() <= 0) return falhar(-1, L("Você não tem mais pontos. Tire de outro status primeiro.", "No points left. Take some from another stat first."));
            if (n >= s.premios.length || comPontos(s, n) >= s.max) return falhar(i, L("Não dá para aumentar além do limite do jogo.", "You can't go past the game's limit."));
            if (n >= ed.p.teto) return falhar(i, L(`No nível desta figura, cada status recebe até ${ed.p.teto} pontos.`, `At this figure's level, each stat takes up to ${ed.p.teto} points.`));
        }
        guardarPasso(); ed.n[i] += d; atualizar();
    }
    // ordem em que o jogo daria as melhorias: nunca a mesma duas vezes seguidas
    function ordenar(n) {
        const r = [...n], out = []; let ult = -1; const tot = r.reduce((a, b) => a + b, 0);
        for (let k = 0; k < tot; k++) { let m = -1; for (let i = 0; i < r.length; i++) if (r[i] > 0 && i !== ult && (m < 0 || r[i] > r[m])) m = i; if (m < 0) m = ult; r[m]--; out.push(m); ult = m; }
        return out;
    }
    function confirmar() {
        if (!ed) return; const falta = sobrando();
        const cabe = ed.p.st.some((s, i) => ed.n[i] < s.premios.length && ed.n[i] < ed.p.teto && comPontos(s, ed.n[i]) < s.max);
        if (falta > 0 && cabe) return falhar(-1, L(`Ainda falta usar ${falta} ${falta === 1 ? "ponto" : "pontos"}.`, `You still have ${falta} ${falta === 1 ? "point" : "points"} to use.`));
        if (falta > 0) return falhar(-1, L("Não cabe tudo assim. Mude a distribuição para usar todos os pontos.", "Everything doesn't fit like this. Change the split to use all points."));
        if (ed.n.every((x, i) => x === ed.antes[i])) return fecharEdicao();
        const { ch, p, n } = ed, usados = n.map(() => 0), novos = ordenar(n).map(i => p.st[i].premios[usados[i]++].uid), dosStatus = new Set(); for (const s of p.st) for (const u of s.ids) dosStatus.add(u);
        // mesma lista, trocando so as melhorias de status (chip, habilidade e o resto ficam no lugar)
        let j = 0; const final = p.sel.map(u => dosStatus.has(u) ? novos[j++] : u);
        if (j !== novos.length) return log("ERRO: lista de pontos nao bate", j, novos.length);
        const dados = ch.method("GetCharacterData").invoke(), l = dados.field("selectedRewards").value; l.method("Clear").invoke(); for (const u of final) l.method("Add").invoke(u);
        p.st.forEach((s, i) => { dados.field(s.tier).value = n[i]; });
        ch.method("Init", 1).invoke(dados); salvarSemChip(); SU().method("Save", 0).invoke();
        log("pontos redistribuidos na figura", ed.uid, JSON.stringify(ed.antes), "->", JSON.stringify(n));
        fecharEdicao(); ch.method("OnUpdated").invoke(); const cv = achar("CharacterView")[0]; if (cv) cv.method("HandleUpdated").invoke();
    }
    function fecharEdicao(semRedesenho) {
        if (!ed) return; const e = ed; ed = null;
        for (const l of e.linhas) { destruir(l.extra); if (T.vivo(l.txt)) { escala(goDe(l.txt), 1); pintar(l.txt, BRANCO); } }
        if (T.vivo(e.barras)) lugar(e.barras, ...e.casa); for (const go of e.some) ligar(go, true); if (T.vivo(e.g)) { ligar(e.g, false); destruir(e.g); }
        if (!semRedesenho && T.vivo(e.cv)) e.cv.method("HandleUpdated").invoke();
    }
    T.gancho("CharacterView", "HandleUpdated", 0, { entra(a) { this.c = a[0]; }, sai() { const p = this.c; T.principal(() => { const cv = Obj(p); if (!T.vivo(cv)) return; if (ed && personagem(cv).method("get_uid").invoke() !== ed.uid) fecharEdicao(true); botaoRedistribuir(cv); if (ed) atualizar(); }); } });
    T.gancho("CharacterView", "OnDisable", 0, { entra() { fecharEdicao(true); } });

    // =====================================================================================================
    //  ONLINE: conserta a reconexao com o servidor de amigos (o original do jogo) e mostra o estado na aba Amigos
    // =====================================================================================================
    const inteiro = v => typeof v === "number" ? v : Number(v.field("value__").value);
    const ESPERA_BOTAO = 5000, ESPERA_MAX = 60000;
    const rede = T.memoria.rede = { estado: "offline", msg: "", falhas: 0, proxima: 0, inicio: 0, ultimoBotao: 0, olhou: 0, pedido: false };
    const semInternet = () => inteiro(C("UnityEngine.Application").method("get_internetReachability").invoke()) === 0;
    function motivo(c) {
        if (semInternet()) return L("Sem internet. Confira o Wi-Fi ou os dados móveis.", "No internet. Check your Wi-Fi or mobile data.");
        switch (c) {
            case 8: return L("O servidor de amigos está cheio. Espere uma vaga ou tente de novo.", "The friends server is full. Wait for a spot or try again.");
            case 1: return L("Não consegui chegar ao servidor. Ele pode estar fora do ar.", "Couldn't reach the server. It may be down.");
            case 4: case 5: return L("O servidor demorou demais para responder.", "The server took too long to answer.");
            case 2: case 3: return L("O servidor encerrou a conexão.", "The server closed the connection.");
            case 7: case 11: return L("O servidor recusou o seu código de amizade.", "The server rejected your friend code.");
            case 9: return L("O servidor recusou a região do jogo.", "The server rejected the game's region.");
            case 12: return L("A conexão venceu. Vou entrar de novo.", "The connection expired. Reconnecting.");
            default: return L(`A conexão caiu (erro ${c}).`, `Connection lost (error ${c}).`);
        }
    }
    function mudarRede(estado, msg) { const novo = estado !== rede.estado || msg !== rede.msg; rede.estado = estado; rede.msg = msg; if (novo) log("online:", estado, "-", msg); pintarRede(); }
    function meuCodigo() { try { const d = jogador().method("get_pvpData").invoke(), id = d.isNull() ? null : d.field("playerID").value; return id && !id.isNull() && id.content.length > 3 ? id.content : null; } catch (e) { return null; } }
    function falhou(c) {
        rede.falhas++; rede.proxima = Date.now() + Math.min(ESPERA_MAX, 3000 * Math.pow(2, rede.falhas - 1)); mudarRede("offline", motivo(c));
    }
    // dois servidores de amigos (Photon Chat, 20 vagas cada). As batalhas continuam no servidor do jogo.
    const SERVIDORES = [
        { nome: ["Original", "Original"], titulo: ["Original do jogo", "Original game server"], sobre: ["Onde está quem joga sem este mod. Costuma ficar cheio.", "Where players without this mod are. Usually full."] },
        { nome: ["Comunidade", "Community"], titulo: ["Comunidade TT2", "TT2 Community"], sobre: ["Só para quem usa este mod. Use quando o original estiver cheio.", "Only for players using this mod. Use it when the original is full."], app: "2a6db384-6c10-4c8f-b2bc-278750900ede" }];
    const doIdioma = p => L(p[0], p[1]);
    const servidor = () => { const n = PP.method("GetInt", 2).invoke(S("TT2MOD_SERVIDOR"), 0); return SERVIDORES[n] ? n : 0; };
    function usarServidor() {
        const st = C("Photon.Pun.PhotonNetwork").method("get_PhotonServerSettings").invoke().field("AppSettings").value;
        if (!T.memoria.appOriginal) T.memoria.appOriginal = st.field("AppIdChat").value.content;
        const id = SERVIDORES[servidor()].app || T.memoria.appOriginal; if (st.field("AppIdChat").value.content !== id) { st.field("AppIdChat").value = S(id); log("servidor de amigos:", SERVIDORES[servidor()].nome[0]); }
    }
    function trocarServidor(n) {
        if (n === servidor()) return; PP.method("SetInt", 2).invoke(S("TT2MOD_SERVIDOR"), n); PP.method("Save", 0).invoke(); usarServidor();
        rede.troca = Date.now() + 900;
        const chat = achar("TT2NetChat")[0]; if (chat && !chat.field("chatClient").value.isNull()) chat.method("Disconnect").invoke();
        rede.troca = Date.now() + 900; rede.falhas = 0; rede.proxima = 0; rede.pedido = false; rede.ultimoBotao = 0; mudarRede("offline", L("Trocando de servidor...", "Switching servers..."));   // da tempo de o servidor antigo liberar a vaga
        if (painel && T.vivo(painel.servidor)) mudar(painel.servidor, rotuloServidor());
    }
    const rotuloServidor = () => L("Servidor de amigos: ", "Friends server: ") + doIdioma(SERVIDORES[servidor()].nome);
    // servidores que a pessoa adiciona (so no apk do dono do mod, por enquanto): nome + App ID do Photon Chat, guardados em servidores.json
    const podeServidor = () => !!T.memoria.apk && T.memoria.apk.tipo === "junto", APP_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/, MAX_SERV = 3;
    function lerServidores() {
        SERVIDORES.length = 2; abrirPasta(); let l = []; try { l = JSON.parse(arq.lerTexto(base + "/servidores.json")); } catch (e) { }
        for (const s of (Array.isArray(l) ? l : []).slice(0, MAX_SERV)) if (s && s.nome && APP_ID.test(s.app)) SERVIDORES.push({ nome: [s.nome, s.nome], titulo: [s.nome, s.nome], sobre: ["Servidor que você adicionou. Seu amigo precisa usar o mesmo.", "Server you added. Your friend must use the same one."], app: s.app, meu: true, com: !!s.com });
    }
    const gravarServidores = l => { abrirPasta(); arq.gravar(base + "/servidores.json", JSON.stringify(l)); lerServidores(); };
    const meusServidores = () => SERVIDORES.filter(s => s.meu).map(s => ({ nome: s.nome[0], app: s.app, com: s.com }));
    function digitar(ini, dica, fim, tipo = 0, max = 40) {
        if (T.memoria.teclado) return; const k = T.memoria.teclado = C("UnityEngine.TouchScreenKeyboard").method("Open", 8).invoke(S(ini), tipo, false, false, false, false, S(dica), max); let ref = null; try { ref = k.ref(false); } catch (e) { }
        animar("digitar", () => { const n = inteiro(k.method("get_status").invoke()); if (n === 0) return true; T.memoria.teclado = null; if (n !== 2) fim(k.method("get_text").invoke().content.trim()); if (ref) try { ref.free(); } catch (e) { } return false; });
    }
    // codigo de comunidade: o servidor inteiro (nome e App ID) embaralhado num texto so. Quem recebe cola e usa, sem ver o App ID
    const LETRAS = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
    const mistura = (b, sal) => { let x = (Math.imul(sal, 40503) + 0x54543253) >>> 0; return b.map(v => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return v ^ (x & 255); }); };
    const emBytes = t => Array.from(unescape(encodeURIComponent(t)), c => c.charCodeAt(0)), deBytes = b => decodeURIComponent(escape(String.fromCharCode(...b)));
    const soma = b => b.reduce((a, v) => (a * 31 + v) & 0xffff, 7);
    function fazerCodigo(sv) {
        const b = [...sv.app.replace(/-/g, "").match(/../g).map(h => parseInt(h, 16)), ...emBytes(sv.nome[0])], c = soma(b), t = [c >> 8, c & 255, ...mistura(b, c)]; let bits = 0, n = 0, o = "";
        for (const v of t) { bits = bits << 8 | v; n += 8; while (n >= 5) { n -= 5; o += LETRAS[bits >> n & 31]; bits &= (1 << n) - 1; } } if (n) o += LETRAS[bits << 5 - n & 31]; return "TT2C-" + o.match(/.{1,5}/g).join("-");
    }
    function abrirCodigo(tx) {   // null = codigo errado ou incompleto
        const x = (/TT2C[-\s]*([0-9A-Z\s-]+)/i.exec(tx || "") || [])[1]; if (!x) return null; let bits = 0, n = 0; const t = [];
        for (const c of x.toUpperCase().replace(/[^0-9A-Z]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1")) { const v = LETRAS.indexOf(c); if (v < 0) return null; bits = bits << 5 | v; n += 5; if (n >= 8) { n -= 8; t.push(bits >> n & 255); bits &= (1 << n) - 1; } }
        if (t.length < 19) return null; const c = t[0] << 8 | t[1], b = mistura(t.slice(2), c); if (soma(b) !== c) return null;
        const h = b.slice(0, 16).map(v => v.toString(16).padStart(2, "0")).join(""); try { return { app: `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`, nome: limpo(deBytes(b.slice(16))).slice(0, 20) || "?", com: true }; } catch (e) { return null; }
    }
    const porNaCopia = s => C("UnityEngine.GUIUtility").method("set_systemCopyBuffer").invoke(S(s)), copiado = () => { try { const o = C("UnityEngine.GUIUtility").method("get_systemCopyBuffer").invoke(); return o.isNull() ? "" : o.content; } catch (e) { return ""; } };
    function porCodigo() {
        const ja = abrirCodigo(copiado()), voltar = () => escolherServidor(), dizer1 = (t, m, h) => perguntar(t, m, "OK", null, voltar, { tam: 17, h: h || 180 }); digitar(ja ? copiado().trim() : "", L("Cole o código da comunidade", "Paste the community code"), s => {
            if (!s) return voltar(); const sv = abrirCodigo(s), i = sv ? SERVIDORES.findIndex(x => x.app === sv.app) : -1;
            if (!sv) { som("erro"); return dizer1(L("Código errado", "Wrong code"), L("Copie o código inteiro, desde o TT2C, e tente de novo.", "Copy the whole code, starting at TT2C, and try again."), 200); }
            if (i >= 0) return dizer1(L("Já está na lista", "Already on the list"), doIdioma(SERVIDORES[i].nome));
            if (SERVIDORES.length >= 2 + MAX_SERV) { som("erro"); return dizer1(L("Lista cheia", "List is full"), L("Exclua um servidor para adicionar outro.", "Delete a server to add another.")); }
            perguntar(L("Adicionar servidor?", "Add server?"), sv.nome + L("\n\nVocê só conversa com quem estiver no mesmo servidor.", "\n\nYou only reach people on the same server."), L("Adicionar", "Add"), L("Cancelar", "Cancel"), () => { gravarServidores([...meusServidores(), sv]); log("servidor de comunidade:", sv.nome); escolherServidor(); }, { aoNegar: voltar, tam: 17 });
        }, 0, 140);
    }
    function novoServidor() {
        const j = janela("TT2_NovoServidor", 340, 330, L("Adicionar servidor", "Add server"), -330, null), d = { nome: "", app: "" }; j.voltar = () => { j.fechar(); escolherServidor(); };
        botaoUI(j.c, "Fechar", "vermelho", null, 145, 144, -6, 32, 30, () => j.voltar(), { icone: "menu_button_cancel", is: 0.42 });
        texto(j.c, "R1", L("Nome", "Name"), 0, 104, -4, 300, 20, 15, 5, { cor: AMARELO }); const t1 = botaoUI(j.c, "Nome", "azul", L("Toque para escrever", "Tap to type"), 0, 76, -4, 300, 34, () => digitar(d.nome, L("Nome do servidor", "Server name"), s => { d.nome = limpo(s).slice(0, 20); if (T.vivo(t1)) mudar(t1, d.nome || L("Toque para escrever", "Tap to type")); }), { tam: 17, min: 8 }).texto;
        texto(j.c, "R2", "App ID", 0, 42, -4, 300, 20, 15, 5, { cor: AMARELO }); const t2 = botaoUI(j.c, "App", "azul", L("Toque para colar", "Tap to paste"), 0, 14, -4, 300, 34, () => digitar(d.app, "App ID", s => { d.app = s.toLowerCase().replace(/[^0-9a-f-]/g, ""); if (T.vivo(t2)) mudar(t2, d.app || L("Toque para colar", "Tap to paste")); }), { tam: 15, min: 7 }).texto;
        texto(j.c, "Dica", L("Crie um app do tipo Photon Chat em dashboard.photonengine.com e copie o App ID dele. Seus amigos precisam adicionar o mesmo.", "Create a Photon Chat app at dashboard.photonengine.com and copy its App ID. Your friends must add the same one."), 0, -42, -4, 304, 54, 13, 5, { quebra: true, min: 8 });
        const erro = texto(j.c, "Erro", " ", 0, -84, -4, 304, 20, 13, 5, { cor: [1, 0.5, 0.45], min: 8 });
        botaoUI(j.c, "Salvar", "verde", L("Adicionar", "Add"), 0, -122, -4, 180, 40, () => {
            const m = !d.nome ? L("Escreva um nome.", "Type a name.") : !APP_ID.test(d.app) ? L("App ID incompleto ou errado. Copie ele inteiro.", "App ID is incomplete or wrong. Copy all of it.") : SERVIDORES.some(s => s.app === d.app) ? L("Esse servidor já está na lista.", "That server is already on the list.") : null;
            if (m) { som("erro"); return mudar(erro, m); } gravarServidores([...meusServidores(), { nome: d.nome, app: d.app }]); log("servidor adicionado:", d.nome); j.voltar(); }, { tam: 19 });
    }
    function excluirServidor(i) {
        const s = SERVIDORES[i]; perguntar(L("Excluir servidor?", "Delete server?"), s.nome[0], L("Excluir", "Delete"), L("Cancelar", "Cancel"), () => {
            const uso = servidor(), l = meusServidores(); if (uso === i) trocarServidor(0); l.splice(i - 2, 1); gravarServidores(l); if (uso > i) { PP.method("SetInt", 2).invoke(S("TT2MOD_SERVIDOR"), uso - 1); PP.method("Save", 0).invoke(); } escolherServidor();
        }, { corSim: "vermelho", aoNegar: escolherServidor });
    }
    function escolherServidor() {
        if (janelas.length) return; const ns = SERVIDORES.length, cabeMais = ns < 2 + MAX_SERV, pode = podeServidor() && cabeMais, h = 290 + 88 * (ns - 2) + (cabeMais ? 46 : 0), alto = h / 2;
        const j = janela("TT2_Servidores", 340, h, L("Servidor de amigos", "Friends server"), -330, null);
        botaoUI(j.c, "Fechar", "vermelho", null, 145, alto - 21, -6, 32, 30, () => j.fechar(), { icone: "menu_button_cancel", is: 0.42 });
        SERVIDORES.forEach((v, i) => {
            const y = alto - 79 - 88 * i, uso = i === servidor();
            if (naLegiao() && colecaoLegiao()) sprite(j.c, "Linha", "multiplayermenu_friendslist_backing", 0, y, -2, 304, 80, 5, [0.05, 0.18, 0.05, 0.18]); else sprite(j.c, "Linha", "menu_squad_square", 0, y, -2, 304, 80, 5, [0.2, 0.2, 0.2, 0.2]);
            texto(j.c, "Nome", doIdioma(v.titulo), -48, y + 20, -4, 190, 24, 19, 5, { alinha: 513, cor: AMARELO }); if (v.meu) botaoUI(j.c, "Codigo", "azul", L("Copiar código", "Copy code"), -68, y - 18, -4, 150, 28, () => { porNaCopia(fazerCodigo(v)); caixinha(L("Código copiado! Mande para a comunidade.", "Code copied! Send it to the community."), 3500); }, { tam: 14 });
            else texto(j.c, "Sobre", doIdioma(v.sobre), -48, y - 12, -4, 190, 36, 13, 5, { alinha: 513, quebra: true });
            const yb = v.meu ? y + 17 : y; if (uso) texto(j.c, "EmUso", L("Em uso", "In use"), 99, yb, -4, 84, 24, 17, 5, { cor: VERDE }); else botaoUI(j.c, "Usar", "verde", L("Usar", "Use"), 99, yb, -4, 84, v.meu ? 30 : 34, () => { j.fechar(); trocarServidor(i); }, { tam: 18 });
            if (v.meu) botaoUI(j.c, "Excluir", "vermelho", L("Excluir", "Delete"), 99, y - 18, -4, 84, 28, () => { j.fechar(); excluirServidor(i); }, { tam: 15 });
        });
        if (pode) botaoUI(j.c, "Adicionar", "roxo", L("Adicionar servidor", "Add server"), -77, -alto + 82, -4, 150, 36, () => { j.fechar(); novoServidor(); }, { tam: 16, min: 9 });
        if (cabeMais) botaoUI(j.c, "PorCodigo", "azul", L("Tenho um código", "I have a code"), pode ? 77 : 0, -alto + 82, -4, pode ? 150 : 220, 36, () => { j.fechar(); porCodigo(); }, { tam: 16, min: 9 });
        texto(j.c, "Dica", L("Use o mesmo do seu amigo para receber os convites.\nNas batalhas não muda nada.", "Use the same one as your friend to get invites.\nBattles are not affected."), 0, -alto + 40, -4, 304, 34, 13, 5, { quebra: true });
    }
    try { lerServidores(); } catch (e) { log("servidores", e); }
    function conectar(chat) {
        try { usarServidor(); } catch (e) { log("servidor", e); }
        const id = meuCodigo(); if (!id) return; rede.pedido = false;
        if (semInternet()) return falhou(-1);
        rede.inicio = Date.now(); mudarRede("conectando", L("Procurando uma vaga no servidor de amigos...", "Looking for a spot on the friends server..."));
        chat.field("chatClient").value = NADA; chat.method("Connect", 1).invoke(S(id));
    }
    // o jogo original so conecta ao abrir ou no comeco de uma batalha; aqui ele tenta de novo sozinho, no maximo 1 vez por minuto
    T.gancho("TT2NetChat", "Update", 0, { entra(a) {
        const agora = Date.now(); if (agora < (rede.troca || 0)) return; if (rede.troca) { rede.troca = 0; rede.pedido = true; Obj(a[0]).field("chatClient").value = NADA; } if (agora < rede.olhou && !rede.pedido) return; rede.olhou = agora + 1000;
        const chat = Obj(a[0]), cc = chat.field("chatClient").value, est = cc.isNull() ? -1 : inteiro(cc.method("get_State").invoke());
        if (est === 7) { if (rede.estado !== "online") { rede.falhas = 0; mudarRede("online", L("Você conseguiu uma vaga! Já pode convidar seus amigos.", "You got a spot! You can invite your friends now.")); } rede.pedido = false; return; }
        if (rede.estado === "online") { rede.falhas = 0; rede.proxima = agora + 3000; mudarRede("offline", L("Você saiu do servidor. Vou tentar voltar.", "You left the server. I'll try to get back in.")); }
        const parado = est === -1 || est === 0 || est === 11;
        if (rede.estado === "conectando") { if (agora - rede.inicio > 20000 || (parado && agora - rede.inicio > 4000)) falhou(4); else return; }
        else if (!parado) { rede.inicio = agora; return mudarRede("conectando", L("Procurando uma vaga no servidor...", "Looking for a spot on the server...")); }   // o proprio jogo comecou a conectar
        if (rede.pedido || agora >= rede.proxima) conectar(chat);
    } });
    T.gancho("TT2NetChat", "OnDisconnected", 0, { entra(a) {   // o motivo precisa ser lido antes de o jogo apagar o cliente
        const cc = Obj(a[0]).field("chatClient").value; const c = cc.isNull() ? -1 : inteiro(cc.method("get_DisconnectedCause").invoke());
        if (c === 13 || c === 0 || rede.troca) return; falhou(c);
    } });

    let painel = null;
    function tentarAgora() {
        const agora = Date.now(); if (rede.estado === "online") return mudarRede("online", L("Tudo certo, você está conectado.", "All good, you're connected."));
        if (rede.estado === "conectando") return; if (agora - rede.ultimoBotao < ESPERA_BOTAO) return som("erro");
        rede.ultimoBotao = agora; rede.falhas = 0; rede.pedido = true; mudarRede("offline", L("Tentando de novo...", "Trying again..."));
    }
    function pintarRede() {
        if (!painel || !T.vivo(painel.nome)) return; const e = rede.estado, agora = Date.now();
        const c = e === "online" ? [0.25, 1, 0.35] : e === "conectando" ? [1, 0.82, 0.15] : [1, 0.22, 0.2];
        const espera = Math.ceil((ESPERA_BOTAO - (agora - rede.ultimoBotao)) / 1000), auto = Math.ceil((rede.proxima - agora) / 1000);
        const botao = e === "conectando" ? L("Aguarde", "Wait") : espera > 0 ? `${espera}s` : e === "online" ? L("Verificar", "Check") : L("Tentar de novo", "Try again");
        const msg = rede.msg + (e === "offline" && auto > 0 && !rede.pedido ? L(` Nova tentativa em ${auto}s.`, ` Next try in ${auto}s.`) : "");
        const chave = e + botao + msg; if (chave === painel.chave) return; painel.chave = chave;
        painel.ponto.method("set_color").invoke(cor(...c)); mudar(painel.nome, e === "online" ? "Online" : e === "conectando" ? L("Conectando", "Connecting") : "Offline"); pintar(painel.nome, c);
        mudar(painel.msg, msg); mudar(painel.botao, botao);
    }
    function montarPainel(menu) {
        const pai = trans(goDe(menu)); for (const f of filhos(pai)) if (nome(f) === "TT2_Rede") { pintarRede(); return; }
        // abre espaco: a lista de amigos desce e fica do tamanho do que sobrou
        for (const f of filhos(pai)) { const d = { FriendsListScroller: 48, NoFriendsText: 26, NoInternet: 24 }[nome(f)]; if (d) { const p = f.method("get_localPosition").invoke(), M = T.memoria.listaAmigos = T.memoria.listaAmigos || {}, k = f.handle.toString(); if (M[k] === undefined) M[k] = p.field("y").value; lugar(goDe(f), p.field("x").value, M[k] - d, p.field("z").value); } }
        const ar = menu.field("scrollableArea").value; if (T.vivo(ar)) { const M = T.memoria.listaAmigos = T.memoria.listaAmigos || {}, k = "a" + ar.handle; if (M[k] === undefined) M[k] = ar.method("get_VisibleAreaLength").invoke(); ar.method("set_VisibleAreaLength").invoke(Math.max(40, M[k] - 48)); }
        const g = vazio(pai, "TT2_Rede", 4, 83, -45, 5), t = trans(g);
        sprite(t, "Fundo", "menu_squad_square", 0, 0, 0, 230, 50, 5, [0.2, 0.2, 0.2, 0.2], [0.8, 0.75, 1]);
        const po = figura(t, "Ponto", "menu_pagecounter_circle", -100, 12, -3, 0.85, 5);
        painel = { ponto: pega(po, C("tk2dSprite").type.object), nome: texto(t, "Estado", "Offline", -40, 12, -3, 96, 22, 18, 5, { alinha: 513 }), msg: texto(t, "Motivo", " ", 0, -12, -3, 214, 24, 12, 5, { quebra: true, min: 6 }) };
        painel.botao = botaoUI(t, "Tentar", "amarelo", L("Tentar de novo", "Try again"), 62, 12, -4, 92, 22, tentarAgora, { tam: 14 }).texto;
        painel.servidor = botaoUI(t, "Servidor", "roxo", rotuloServidor(), -2, -246, -4, 232, 32, escolherServidor, { tam: 15 }).texto; botaoUI(t, "MeuCodigo", "azul", L("Meu código", "My code"), -2, 74, -4, 110, 24, meuCodigoTela, { tam: 13 }); lugarServidor(); pintarRede();
    }
    const formatado = c => C("FriendCodeGenerator").method("GetFormattedCode", 1).invoke(S(c)).content, COD_ANT = "TT2MOD_CODIGO_ANTIGO";
    function mudarCodigo(novo) {
        const d = jogador().method("get_pvpData").invoke(), velho = meuCodigo(), fv = formatado(velho), fn = formatado(novo); d.field("playerID").value = S(novo); SU().method("SetString", 3).invoke(S(COD_ANT), S(velho), true); salvarSemChip(); SU().method("Save", 0).invoke();
        for (const x of achar("TMPro.TextMeshPro", true)) try { const v = x.method("get_text").invoke(); if (!v.isNull() && v.content.includes(fv)) mudar(x, v.content.replace(fv, fn)); } catch (e) { }
        const chat = achar("TT2NetChat")[0]; if (chat && !chat.field("chatClient").value.isNull()) chat.method("Disconnect").invoke(); rede.troca = Date.now() + 900; rede.falhas = 0; rede.proxima = 0; rede.pedido = false; mudarRede("offline", L("Entrando com o código novo...", "Joining with the new code..."));
        try { marcarMod(); } catch (e) { log("codigo na rede", e); } log("codigo de amizade trocado");
    }
    function meuCodigoTela() {
        const id = meuCodigo(); if (!id || janelas.length) return; const v = SU().method("GetString", 1).invoke(S(COD_ANT)), ant = v.isNull() ? "" : v.content, temAnt = ant.length > 3 && ant !== id, n = lista(jogador().method("get_pvpData").invoke().field("friends").value).length;
        const h = temAnt ? 290 : 250, j = janela("TT2_Codigo", 340, h, L("Seu código", "Your code"), -330, null), a = h / 2; botaoUI(j.c, "Fechar", "vermelho", null, 145, a - 21, -6, 32, 30, () => j.fechar(), { icone: "menu_button_cancel", is: 0.42 });
        texto(j.c, "Codigo", formatado(id), 0, a - 72, -4, 300, 40, 28, 5, { cor: AMARELO, min: 12 });
        botaoUI(j.c, "Copiar", "verde", L("Copiar", "Copy"), 0, a - 120, -4, 220, 38, () => { porNaCopia(formatado(id)); caixinha(L("Código copiado!", "Code copied!"), 2500); }, { tam: 18 });
        const efeito = n > 1 ? L("Seus " + n + " amigos continuam na sua lista. Mas na lista deles fica o código antigo: você aparece sempre offline e eles não conseguem te convidar.", "Your " + n + " friends stay on your list. But their list keeps the old code: you'll always look offline and they can't invite you.") : L("Seu amigo continua na sua lista. Mas na lista dele fica o código antigo: você aparece sempre offline e ele não consegue te convidar.", "Your friend stays on your list. But their list keeps the old code: you'll always look offline and they can't invite you.");
        const trocar = (tit, novo) => { j.fechar(); perguntar(tit, (n ? efeito : L("Quem tinha o código antigo não consegue mais te convidar.", "People with the old code can't invite you anymore.")) + L("\n\nMande o código novo. Depois dá para voltar ao anterior.", "\n\nSend them the new code. You can go back to the old one later."), L("Trocar", "Change"), L("Cancelar", "Cancel"), () => { mudarCodigo(novo()); meuCodigoTela(); }, { corSim: "vermelho", tam: 15, h: 300 }); };
        botaoUI(j.c, "Trocar", "vermelho", L("Trocar código", "Change code"), 0, a - 166, -4, 220, 38, () => trocar(L("Trocar o código?", "Change your code?"), () => C("FriendCodeGenerator").method("Generate", 0).invoke().content), { tam: 18 });
        if (temAnt) botaoUI(j.c, "Anterior", "roxo", L("Voltar ao código anterior", "Back to previous code"), 0, a - 212, -4, 220, 34, () => trocar(L("Voltar ao anterior?", "Go back?"), () => ant), { tam: 15 });
    }
    function abriuAmigos(m) {
        montarPainel(m); if (rede.estado === "offline" && Date.now() - rede.ultimoBotao > ESPERA_BOTAO) rede.pedido = true;   // entrou na aba: ja tenta uma vaga
        animar("rede", () => { if (!painel || !T.vivo(painel.nome)) { painel = null; return false; } if (goDe(m).method("get_activeInHierarchy").invoke()) pintarRede(); else return false; return true; });
    }
    T.gancho("FriendsListMenu", "OnEnable", 0, { entra(a) { this.m = a[0]; }, sai() { const p = this.m; T.principal(() => { const m = Obj(p); if (T.vivo(m)) abriuAmigos(m); }); } });

    // Dentro de um gancho, os outros ganchos ficam desligados e o jogo usaria as funcoes originais (ex.: liberar bonecos repetidos).
    // Por isso os cliques rodam aqui, numa troca de funcao chamada uma vez por quadro, onde tudo do mod vale.
    { const m = C("DG.Tweening.Core.DOTweenComponent").method("LateUpdate", 0), orig = a => { try { m.invokeRaw ? m.invokeRaw(a) : 0; } catch (e) { log("DOTween", e); } };
      const cb = new NativeCallback((a, b) => { if (filaNativa.length) { const f = filaNativa.splice(0); for (const x of f) try { x(); } catch (e) { log("ERRO no clique", e); } } orig(a); }, "void", ["pointer", "pointer"]);
      Interceptor.replace(m.virtualAddress, cb); trocadas.push([m.virtualAddress, cb]); }
    // Loja do Charada: ela liga na cobranca da Google Play, que nao existe mais, e o jogo fecha. Aqui a loja abre sem essa ligacao.
    { const repor = (cls, met, n, ret, args, f) => { const m = C(cls).method(met, n), cb = new NativeCallback((...a) => { try { return f(...a); } catch (e) { log("ERRO em " + met, e); } return ret === "void" ? undefined : 0; }, ret, args); Interceptor.replace(m.virtualAddress, cb); trocadas.push([m.virtualAddress, cb]); };
      repor("IAPStore", "Initialize", 1, "void", ["pointer", "pointer", "pointer"], (eu, cfg) => { eu.add(0x40).writePointer(cfg); eu.add(0x58).writeU8(1); const o = eu.add(0x18).readPointer(); log("loja do Charada aberta sem a Google Play"); if (!o.isNull()) Obj(o).method("Invoke", 0).invoke(); });
      const semCompra = () => C("GameLinkPopupDialog").method("Show", 4).invoke(S(L("Compra indisponível", "Purchase unavailable")), S(L("A cobrança da Google Play não funciona mais neste jogo. Bonecos e pinturas estão na pausa, no Modo Veterano.", "Google Play billing no longer works in this game. Figures and repaints are in the pause menu, in Veteran Mode.")), S("OK"), S("Prefabs/GUI/RiddlerShopPopupDialog"));
      for (const x of ["RepaintTokensWindow_ProductSelected", "FiguresWindow_ProductSelected"]) repor("RiddlerShopController", x, 1, "void", ["pointer", "pointer", "pointer"], semCompra);
      // o preco vinha da Google Play: pula so esse pedaco de RiddlerShopProductButton.Init
      const p0 = C("RiddlerShopProductButton").method("Init", 1).virtualAddress; if (p0.add) { const p = p0.add(0x2c0); if ((p.readU32() & 0x9f00001f) >>> 0 === 0x90000008) Memory.patchCode(p, 4, c => c.writeU32(0x14000053)); log("preco da loja:", p.readU32() === 0x14000053 ? "ok" : "NAO TROCOU"); } }
    // erros do proprio jogo vao para o registro
    { let n = 0; const m = C("UnityEngine.StackTraceUtility").method("ExtractStringFromExceptionInternal"); T.ouvintes.push(Interceptor.attach(m.virtualAddress, { onEnter(a) { this.m = a[1]; this.s = a[2]; }, onLeave() { if (n++ > 40) return; try { const l = p => { const x = p.readPointer(); return x.isNull() ? "" : new Il2Cpp.String(x).content; }; log("ERRO DO JOGO:", l(this.m), l(this.s).split("\n").slice(0, 8).join(" < ")); } catch (e) { } } })); }

    if (temGC) { let vivo = true; const passo = () => { if (!vivo) return; setTimeout(() => nativo(() => { try { varrerPresos(); } catch (e) { log("varrer", e); } passo(); }), 500); }; passo(); paradas.push(() => { vivo = false; }); }
    // nada guardado antes desta versao e confiavel
    if (!T.memoria.protegido) { T.memoria.protegido = true; for (const k of ["colecao", "fonteUI", "fonteBoa", "pular"]) T.memoria[k] = null; }
    // =====================================================================================================
    //  COLECAO: selecionar varios bonecos para favoritar ou sucatear
    // =====================================================================================================
    let escolha = null;
    const torre = () => { const t = C("TitanTowerController").method("get_instance").invoke(); return T.vivo(t) ? t : null; };
    const chaveCh = c => c.handle.toString();
    function valorSucata(ch) {   // a mesma conta do jogo: metade do preco de loja do nivel, com teto
        const custos = ch.method("get_characterDefinition").invoke().method("get_shopFigureCosts").invoke(), n = custos.length; if (!n) return 0; let i = Math.min(ch.method("get_level").invoke() - 1, n - 1), v = custos.get(i); while (!v && i > 0) v = custos.get(--i);
        return Math.min(Math.trunc(v / 2), C("GameManager").method("get_instance").invoke().method("get_gameSettings").invoke().method("get_maxPawnAmount").invoke());
    }
    function barraEscolha(cs) {
        if (!T.vivo(cs)) return; let pe = null; for (const f of filhos(trans(goDe(cs)))) if (nome(f) === "Anchor (LowerCenter)") pe = f; if (!pe) return;
        for (const f of filhos(pe)) if (nome(f) === "TT2_Escolha") destruir(goDe(f));
        const dt = estaDeitado(), g = vazio(pe, "TT2_Escolha", dt ? 365 : 0, dt ? 236 : 186, -20, 5), t = trans(g), b = (n, est, txt, x, y, w, f) => botaoUI(t, n, est, txt, x, y, -2, w, 32, f, { tam: 15 });
        if (!escolha) { b("Selecionar", "roxo", L("Selecionar vários", "Select several"), 0, 0, 170, () => comecarEscolha(cs)); return; }
        escolha.tN = texto(t, "Quantos", " ", -92, 36, -2, 170, 26, 16, 5, { cor: BRANCO }); escolha.tTodos = b("Todos", "azul", " ", 92, 36, 150, marcarTodos).texto;
        escolha.tFav = b("Favoritar", "amarelo", " ", -120, 0, 114, favoritarEscolha).texto; b("Sucatear", "vermelho", L("Sucatear", "Scrap"), 0, 0, 114, sucatearEscolha); b("Cancelar", "roxo", L("Cancelar", "Cancel"), 120, 0, 114, () => pararEscolha()); pintarEscolha();
    }
    function comecarEscolha(cs) {
        const pc = cs.field("pageController").value; escolha = { cs, pc, sel: new Map(), arrasta: pc.field("dragEnabled").value }; pc.field("dragEnabled").value = false; barraEscolha(cs);
        animar("escolha", () => { if (!escolha) return false; if (!T.vivo(escolha.cs)) { escolha = null; return false; } if (!goDe(escolha.cs).method("get_activeInHierarchy").invoke()) { pararEscolha(); return false; } if ((escolha.q = (escolha.q || 0) + 1) % 8 === 1) marcarRetratos(); return true; });
    }
    function pararEscolha() {
        const e = escolha; if (!e) return; escolha = null; animacoes.delete("escolha"); if (T.vivo(e.pc)) e.pc.field("dragEnabled").value = e.arrasta;
        for (const p of achar("CharacterSelectPortrait", true)) for (const f of filhos(trans(goDe(p)))) if (nome(f) === "TT2_Marca") destruir(goDe(f)); barraEscolha(e.cs);
    }
    function marcarRetratos() {
        for (const p of achar("CharacterSelectPortrait")) {
            const ch = p.field("_character").value, sim = T.vivoObj(ch) && inteiro(p.method("get_viewMode").invoke()) === 0 && escolha.sel.has(chaveCh(ch)); let m = null; for (const f of filhos(trans(goDe(p)))) if (nome(f) === "TT2_Marca") m = goDe(f);
            if (!m && !sim) continue; if (!m) { const c = goDe(p).method("get_layer").invoke(); m = vazio(trans(goDe(p)), "TT2_Marca", 0, 0, -36, c); sprite(trans(m), "Brilho", "color_white", 0, 0, 0, 58, 58, c, [0.2, 0.2, 0.2, 0.2], [0.1, 0.95, 0.35, 0.45]); sprite(trans(m), "Selo", "menu_button_green", 0, 6, -1, 34, 24, c, [0.2, 0.2, 0.2, 0.2]); texto(trans(m), "Ok", "OK", 0, 6, -2, 32, 22, 15, c); }
            ligar(m, sim);
        }
    }
    const daLista = () => { const l = escolha.pc.method("get_filteredCharacters").invoke(); return lista(l).filter(c => T.vivoObj(c)); };
    const escolhidos = () => { const tem = new Set(escolha.sel.keys()); return lista(jogador().method("get_characters").invoke()).filter(c => tem.has(chaveCh(c))); };
    function pintarEscolha() {
        const l = escolhidos(), n = l.length; mudar(escolha.tN, L(n === 1 ? "1 selecionado" : `${n} selecionados`, `${n} selected`)); const v = daLista(); mudar(escolha.tTodos, v.length && v.every(c => escolha.sel.has(chaveCh(c))) ? L("Limpar", "Clear") : L("Selecionar todos", "Select all"));
        escolha.tiraFav = n > 0 && l.every(c => c.method("get_isFavorite").invoke()); mudar(escolha.tFav, escolha.tiraFav ? L("Desfavoritar", "Unfavorite") : L("Favoritar", "Favorite")); marcarRetratos();
    }
    function marcarTodos() { const v = daLista(), tudo = v.length && v.every(c => escolha.sel.has(chaveCh(c))); if (tudo) escolha.sel.clear(); else for (const c of v) escolha.sel.set(chaveCh(c), 1); pintarEscolha(); }
    function favoritarEscolha() {
        const l = escolhidos(); if (!l.length) return som("erro"); const v = !escolha.tiraFav; for (const c of l) c.method("set_isFavorite").invoke(v); salvarSemChip(); log("favoritos:", v, l.length); const cs = escolha.cs; pararEscolha(); atualizarColecao(cs);
    }
    function atualizarColecao(cs) { try { cs.method("ProcessFilterChange", 2).invoke(cs.field("filterButtons").value, false); } catch (e) { log("atualizar colecao", e); } }
    function pergColecao(tit, msg, sim, f) { const j = perguntar(tit, msg, sim, sim === "OK" ? null : L("Cancelar", "Cancel"), f, { h: 270, z: -200, corSim: sim === "OK" ? "verde" : "vermelho" }); if (j) { j.cabe = Math.min(j.cabe, 0.82); C("GFGameObjectExtensions").method("SetLayerRecursively", 2).invoke(j.raiz, C("UnityEngine.LayerMask").method("NameToLayer", 1).invoke(S("UI3"))); } }
    function sucatearEscolha() {
        const l = escolhidos(); if (!l.length) return som("erro"); const pl = jogador(), livre = l.filter(c => !c.method("get_isFavorite").invoke() && !pl.method("IsCharacterInParty", 1).overload("Character").invoke(c)), fora = l.length - livre.length;
        if (!livre.length) return pergColecao(L("Não dá para sucatear", "Can't scrap"), L("Os escolhidos estão na sua equipe ou são favoritos. Tire da equipe ou desfavorite primeiro.", "The ones you picked are in your team or are favorites. Remove them from the team or unfavorite them first."), "OK", null);
        const total = livre.reduce((s, c) => s + valorSucata(c), 0), n = livre.length, aviso = fora ? L(`\n\n${fora} ${fora === 1 ? "fica" : "ficam"} de fora: na equipe ou favorito.`, `\n\n${fora} left out: in your team or favorite.`) : "";
        pergColecao(L("Sucatear?", "Scrap?"), L(`${n} ${n === 1 ? "boneco vai" : "bonecos vão"} embora para sempre e você ganha ${total} moedas.`, `${n} ${n === 1 ? "figure" : "figures"} will be gone forever and you get ${total} coins.`) + aviso, L("Sucatear", "Scrap"), () => nativo(() => {
            const tem = new Set(livre.map(chaveCh)), vai = lista(pl.method("get_characters").invoke()).filter(c => tem.has(chaveCh(c))); let ganho = 0, k = 0;
            for (const c of vai) { const v = valorSucata(c); pl.method("RemoveCharacterFromAll", 1).invoke(c); ganho += v; k++; }
            pl.method("AddCurrency", 1).invoke(ganho); try { for (let i = 0; i < k; i++) C("CommunicatorManager").method("get_instance").invoke().method("UpdateMissionWithTargetMessage", 2).invoke(S("ScrapFig"), 1); } catch (e) { log("missao de sucata", e); }
            salvarSemChip(); log("sucateados", k, "moedas", ganho); const cs = escolha && escolha.cs; pararEscolha(); if (T.vivo(cs)) atualizarColecao(cs);
        }));
    }
    T.gancho("CharacterSelect", "OnEnable", 0, { entra(a) { this.c = a[0]; }, sai() { const p = this.c; T.principal(() => { const c = Obj(p); if (T.vivo(c)) { if (escolha) pararEscolha(); else barraEscolha(c); } }); } });
    // tocar num boneco no modo de escolher marca, em vez de abrir a ficha
    T.gancho("PageController", "OnCharacterSelected", 1, {
        entra(a) { this.f = null; if (!escolha || !escolha.pc.handle.equals(a[0]) || a[1].isNull()) return; const f = Obj(a[0]).field("CharacterSelected"); this.f = f; this.v = f.value; f.value = ptr(0); const k = a[1].toString(); T.principal(() => { if (!escolha) return; escolha.sel.has(k) ? escolha.sel.delete(k) : escolha.sel.set(k, 1); som("clique"); pintarEscolha(); }); },
        sai() { if (this.f) this.f.value = this.v; }
    });

    // ---- ganchos ----
    T.gancho("DebugEditorOnly", "Awake", 0, { entra(a) { const go = goDe(Obj(a[0])); if (!/^Debug$/.test(nome(go))) tratar(go, true); } });
    T.gancho("PauseScreen", "OnEnable", 0, { entra(a) { this.ps = a[0]; }, sai() { arrumarPausa(Obj(this.ps)); try { escurecerTudo(Obj(this.ps)); } catch (e) { log("escuro", e); } } });
    // o mesmo toque fechava o menu e fazia o Tita andar: usa a trava do jogo (toque que comecou em botao)
    let ultimoToque = 0;
    for (const [m, n] of [["HandleTapped", 2], ["HandleSwipeOccurred", 1]]) T.gancho("CityCharacter", m, n, {
        entra(a) { this.c = null; if (Date.now() - ultimoToque > 450) return; const f = Obj(a[0]).field("touchStartedOnButton"); if (T.vivo(f.value)) return; const b = achar("tk2dUIItem").find(x => nome(goDe(x)) !== "MagnifyingGlass_Button"); if (b) { f.value = b; this.c = f; log("toque do menu ignorado"); } },
        sai() { if (this.c) this.c.value = ptr(0); }
    });
    T.gancho("tk2dUIItem", "DoSendMessage", 1, {
        entra(a) {
            if (a[1].isNull()) return; const m = new Il2Cpp.String(a[1]).content; if (!m) return; ultimoToque = Date.now();
            if (cliques.has(m)) { const f = cliques.get(m); nativo(f); }
            else if (TITAS[m]) trocarTita(TITAS[m], Obj(a[0]).field("sendMessageTarget").value);
        }
    });

    // manda um print do menu para o PC (pasta "ao vivo/prints"), uma vez por sessao
    T.gancho("PauseScreen", "ShowPauseDebugButtons", 1, { sai() { if (!T.memoria.printDebug) { T.memoria.printDebug = true; setTimeout(() => T.print("menu_debug"), 900); } } });

    // tempo parado sem pausa e fora de batalha: a tela congela (a torre abre vazia). Religa sozinho.
    { let vezes = 0, vivo = true; const olhar = () => { if (!vivo) return; setTimeout(() => nativo(() => { try { const pm = C("PauseManager").field("_instance").value; vezes = real() === 0 && T.vivo(pm) && !pm.field("_isPaused").value && !achar("BattleController").length && !achar("PauseScreen").length ? vezes + 1 : 0; if (vezes >= 2) { fator = 1; real(1); vezes = 0; log("tempo estava parado sem pausa, religuei. cena", cena()); } } catch (e) { log("tempo", e); } olhar(); }), 1000); }; olhar(); paradas.push(() => { vivo = false; }); }
    // mudou o mod com o jogo aberto: arruma o que ja esta na tela
    try { limparAntigos(); } catch (e) { log("limparAntigos", e); }
    for (const c of achar("TitleScreenController")) try { botaoSaves(c); } catch (e) { log("saves", e); }
    T.memoria.pular = null;
    for (const m of achar("FriendsListMenu")) try { abriuAmigos(m); } catch (e) { log("amigos", e); }
    for (const d of achar("DialogueTree")) if (d.field("conversationPlaying").value) vigiarConversa(d);
    for (const c of achar("RiddlerShopController")) try { botaoData(c); } catch (e) { log("data", e); }
    try { log("cantos arrumados:", arrumarCantos()); } catch (e) { log("cantos", e); }
    for (const c of achar("CharacterSelect")) try { barraEscolha(c); } catch (e) { log("colecao", e); }
    for (const c of achar("CharacterView")) try { botaoRedistribuir(c); } catch (e) { log("pontos", e); }
    try { usarServidor(); } catch (e) { log("servidor", e); }
    try { temaEmTodas(); prepararMusica(); for (const c of achar("TitleScreenController")) menuMusica(c); } catch (e) { log("musica", e); }
    // =====================================================================================================
    //  BATALHA COM AMIGO: normal, aleatoria (roleta) ou com um modificador escolhido
    //  A parte de rede fica em online.js
    // =====================================================================================================
    const MODIF = [   // tipo do jogo, nome e explicacao curta
        [4, "Esfriamento do Sr. Frio", "Mr. Freeze's Skill Chill", "Cada habilidade usada fica congelada por um tempo.", "Each ability goes into a cooldown after being used.", true],
        [6, "Trocador de Boneco", "Fig Flipper", "Usou uma habilidade, o boneco é trocado.", "Your fig is swapped after every ability.", true],
        [9, "Mantenha a Classe", "Keep It Classy", "A vantagem de classe vale muito mais.", "Class advantage matters a lot more.", true],
        [2, "Mania de Waffle", "Wafflemania", "Waffles tapam as habilidades.", "Waffles cover the abilities.", true],
        [3, "Baile!", "Dance Party!", "Todo mundo dançando!", "Everybody dance!", true],
        [0, "Fábrica de Risadas do Coringa", "Joker's Laugh Factory", "Dentes tagarelas aparecem na batalha.", "Chattering teeth show up in battle.", true],
        [1, "Tofu Maluco", "Crazy Tofu!", "Aparece tofu o tempo todo.", "Tons of tofu throughout the battle.", true],
        [5, "Batata Quente", "Hot Potato", "Devolva a bomba de batata para o adversário!", "Send the potato bomb back at your opponent!", true],
        [8, "Esquadrão Surpresa", "Surprise Squad", "Os bonecos da batalha são sorteados.", "The figs for this battle are random.", true]
    ].map(m => ({ tipo: m[0], curto: ({ 0: L("CORINGA", "JOKER"), 1: "TOFU", 2: "WAFFLE", 3: L("BAILE", "DANCE"), 4: L("SR. FRIO", "MR. FREEZE"), 5: L("BATATA", "POTATO"), 6: L("TROCADOR", "FLIPPER"), 8: L("SURPRESA", "SURPRISE"), 9: L("CLASSE", "CLASSY") })[m[0]], nome: L(m[1], m[2]), desc: L(m[3], m[4]), pronto: !!m[5] }));
    const ICONES = ["jokerlaugh", "crazytofu", "wafflemania", "danceparty", "freezeskillchill", "hotpotato", "figflipper", "bossfight", "surprisesquad", "keepitclassy"];
    function colecaoRegras() {   // os icones ficam na colecao das batalhas contra a CPU, que so carrega la
        const M = T.memoria; if (M.colRegras && T.vivo(M.colRegras.c)) return M.colRegras; if (M.colRegras === false) return null;
        const serve = c => { if (!T.vivo(c)) return null; const d = c.field("spriteDefinitions").value; if (!d || d.isNull() || !d.length) return null; const ids = {}; for (let i = 0; i < d.length; i++) { const x = d.get(i); if (!x.isNull() && !x.field("name").value.isNull()) { const b = x.field("boundsData").value.get(1); ids[x.field("name").value.content] = [i, Math.max(b.field("x").value, b.field("y").value)]; } } return ids["jla_pre-battle_rule-back"] ? { c: guarda(c), ids } : null; };
        for (const c of achar("tk2dSpriteCollectionData", true)) { const r = serve(c); if (r) return M.colRegras = r; }
        for (const guid of ["df703b1dfdd3940fa88d663a125822a7", "cdcc82c84fc7c47b1ae988c7e94d7462", "7243e6656f613405b9f53018f6d24834"]) try {
            const r = C("UnityEngine.Resources").method("Load", 1).overload("System.String").invoke(S("tk2d/tk2d_" + guid)); if (r.isNull()) { log("icone sem recurso", guid.slice(0, 4)); continue; } guarda(r);
            const o = r.field("objectReference").value; if (o.isNull()) { log("icone sem referencia", guid.slice(0, 4)); continue; } const v = serve(o.class.name === "GameObject" ? pega(o, C("tk2dSpriteCollectionData").type.object) : Obj(o.handle)); log("icones das regras:", guid.slice(0, 4), o.class.name, !!v); if (v) return M.colRegras = v;
        } catch (e) { log("icones", guid, e); }
        M.colRegras = false; return null;
    }
    function icone(pai, tipo, x, y, z, tam) {   // losango do jogo com o desenho da regra
        const g = vazio(pai, "Icone", x, y, z, 5), t = trans(g), col = colecaoRegras(); if (!col) return g; let maior = 0;
        for (const [n, dz] of [["jla_pre-battle_rule-back", 0]].concat(tipo === null ? [] : [["jla_pre-battle_rule-" + ICONES[tipo], -1]])) { const d = col.ids[n]; if (!d) continue; const go = vazio(t, n, 0, 0, dz, 5); ligar(go, false); const sp = por(go, "tk2dSprite"); sp.method("SetSprite", 2).overload("tk2dSpriteCollectionData", "System.Int32").invoke(col.c, d[0]); ligar(go, true); maior = Math.max(maior, d[1]); }
        escala(g, tam / (maior || tam)); return g;
    }
    const meuNome = () => { try { const n = jogador().method("get_pvpData").invoke().field("playerName").value; return n.isNull() ? L("Você", "You") : n.content; } catch (e) { return L("Você", "You"); } };
    // modo CLASSICO (do mod, nao e modificador do jogo): os dois lutam sem chip, sem habilidade dourada e sem acessorio. Nada muda no save: vale so enquanto a batalha dura
    const CLASSICO = { tipo: -1, nome: L("Clássico", "Classic"), curto: L("Clássico", "Classic"), desc: L("Sem chips, sem habilidades douradas e sem acessórios.", "No chips, no golden abilities, no accessories."), pronto: true };
    function ligarClassico() {
        const tirados = []; for (const c of lista(jogador().method("get_activeParty").invoke())) { const chip = c.field("_modChip").value; if (!chip.isNull()) { c.method("get_modChipSlot").invoke().method("Remove", 0).invoke(); tirados.push(guarda(c)); } }
        T.memoria.classico = { tirados }; for (const c of lista(jogador().method("get_activeParty").invoke())) c.method("set_hitPoints").invoke(c.method("get_maxHitPoints").invoke());
        for (const p of achar("AccessorySelectorBar", true)) ligar(goDe(p), false); log("modo classico ligado, chips guardados:", tirados.length);
    }
    function desligarClassico() {
        const k = T.memoria.classico; if (!k) return; T.memoria.classico = null;
        for (const c of k.tirados) try { const chip = c.field("_modChip").value, sl = c.method("get_modChipSlot").invoke(); if (!chip.isNull() && sl.field("_modChip").value.isNull()) sl.method("Insert", 1).invoke(chip); } catch (e) { log("devolver chip", e); }
        log("modo classico desligado, chips devolvidos:", k.tirados.length);
    }
    paradas.push(() => { try { desligarClassico(); } catch (e) { log("classico", e); } });
    for (const [m, n] of [["get_modChip", 0], ["get_shinyRank", 0], ["IsAbilityShiny", 1]]) T.gancho("Character", m, n, { sai(r) { if (T.memoria.classico) r.replace(ptr(0)); } });
    T.gancho("LegionOfDoomController", "OnEnable", 0, { entra() { if (T.memoria.classico) nativo(desligarClassico); } });
    T.gancho("BattleController", "Awake", 0, { entra() { if (!T.memoria.classico) return; const d = C("BattleController").field("battleDefinition").value; if (d.isNull()) return; d.field("accessoryUID").value = -1; d.field("enemyAccessoryUID").value = -1; } });
    const nomeModo = e => e.modo === "normal" ? L("Batalha normal", "Normal battle") : e.modo === "roleta" ? L("Modificador aleatório", "Random modifier") : e.m.nome;
    const descModo = e => e.modo === "normal" ? L("Sem nenhum modificador.", "No modifiers.") : e.modo === "roleta" ? L("A roleta decide quando os dois entrarem.", "The roulette decides once both players join.") : e.m.desc;
    // 1) quem convida escolhe
    function escolherModo(amigo, aoEscolher) {
        const j = janela("TT2_Modo", 340, 362, L("Tipo de batalha", "Battle type"), -330, null); j.escolha = true;
        botaoUI(j.c, "Fechar", "vermelho", null, 145, 160, -6, 32, 30, () => j.fechar(), { icone: "menu_button_cancel", is: 0.42 });
        texto(j.c, "Contra", L("Contra ", "Against ") + amigo, 0, 119, -3, 300, 24, 18, 5);
        const op = (y, est, tit, sub, f) => { botaoUI(j.c, "Opcao", est, tit, 0, y, -4, 290, 36, f, { tam: 19 }); texto(j.c, "Sub", sub, 0, y - 26, -4, 300, 16, 11, 5, { cor: [0.85, 0.88, 1] }); };
        op(89, "verde", L("Normal", "Normal"), L("Do jeito que o jogo sempre foi", "The way the game has always been"), () => { j.fechar(); aoEscolher({ modo: "normal" }); });
        op(29, "roxo", L("Aleatório", "Random"), MODIF.filter(m => m.pronto).length < 2 && !simulado() ? L("Em breve", "Coming soon") : L("Você gira a roleta e os dois veem o resultado", "You spin the roulette and both see the result"), () => { const ps = MODIF.filter(m => m.pronto); if (ps.length < 2 && !simulado()) return som("erro"); j.fechar(); aoEscolher({ modo: "roleta", m: ps[Math.floor(Math.random() * ps.length)] }); });
        op(-31, "amarelo", L("Escolher modificador", "Choose a modifier"), L("Você decide a regra da batalha", "You decide the battle rule"), () => { j.fechar(); escolherModificador(amigo, aoEscolher); });
        texto(j.c, "DoMod", L("- modo do mod -", "- mod mode -"), 0, -76, -4, 300, 15, 11, 5, { cor: [1, 0.6, 0.85] });
        op(-102, "rosa", CLASSICO.nome, CLASSICO.desc, () => { j.fechar(); aoEscolher({ modo: "classico", m: CLASSICO }); });
    }
    function escolherModificador(amigo, aoEscolher) {
        const j = janela("TT2_Modificador", 356, 360, L("Modificadores", "Modifiers"), -330, null); j.escolha = true; j.voltar = () => { j.fechar(); escolherModo(amigo, aoEscolher); };
        botaoUI(j.c, "Fechar", "vermelho", null, 152, 159, -6, 32, 30, () => j.voltar(), { icone: "menu_button_cancel", is: 0.42 });
        let sel = null; const nomeT = texto(j.c, "Nome", " ", 0, -34, -4, 320, 28, 21, 5, { cor: AMARELO, min: 10 }), descT = texto(j.c, "Desc", L("Toque em um para ver o que ele faz", "Tap one to see what it does"), 0, -64, -4, 310, 34, 14, 5, { quebra: true, min: 8 });
        const pronto = m => m.pronto, bot = botaoUI(j.c, "Escolher", "verde", L("Escolher", "Choose"), 0, -108, -4, 170, 38, () => { if (!sel || !pronto(sel)) return som("erro"); j.fechar(); aoEscolher({ modo: "fixo", m: sel }); }, { tam: 20 }); ligar(bot.go, false);
        const gs = MODIF.map((m, i) => {
            const x = (i < 5 ? -132 : -99) + 66 * (i % 5), y = 98 - 74 * Math.floor(i / 5), g = icone(j.c, m.tipo, x, y, -4, 64), base = g.method("get_transform").invoke().method("get_localScale").invoke().field("x").value;
            if (!pronto(m)) for (const f of filhos(trans(g))) pega(goDe(f), C("tk2dSprite").type.object).method("set_color").invoke(cor(0.4, 0.4, 0.45));
            area(vazio(j.c, "Toque", x, y, -5, 5), 64, 74, () => { som("clique"); sel = m; mudar(nomeT, m.nome); mudar(descT, m.desc + (pronto(m) ? "" : L(" (em breve)", " (soon)"))); ligar(bot.go, pronto(m)); for (const o of gs) escala(o.g, o.base * (o.g === g ? 1.18 : 0.92)); }); return { g, base };
        });
    }
    // 2) quem foi convidado ve a regra na tela CONVITES do proprio jogo, dentro do convite
    const convites = T.memoria.convites = T.memoria.convites || {};   // quem convidou -> regra
    function pintarConvites(menu) {
        for (const en of lista(menu.field("inviteEntries").value)) {
            const p = trans(goDe(en)), br = en.field("battleRequest").value, id = br.isNull() || br.field("playerId").value.isNull() ? null : br.field("playerId").value.content, tipoT = en.field("inviteTypeTextMesh").value, nomeT = en.field("playerNameTextMesh").value;
            const tp = en.method("get_inviteType").invoke(), batalha = Number(typeof tp === "number" ? tp : tp.field("value__").value) === 0, e = batalha && id ? convites[id] || (br.field("roomName").value.isNull() ? null : lerRegra(br.field("roomName").value.content)) : null, raizT = trans(goDe(tipoT)).method("get_parent").invoke();
            for (const f of filhos(raizT)) if (nome(f) === "TT2_Regra") destruir(goDe(f));
            if (!batalha) try {   // "convite de amigo": roxo um pouco mais claro que o do jogo
                const mat = tipoT.method("get_fontSharedMaterial").invoke(), nm = S("_FaceColor"), c = mat.method("GetColor", 1).overload("System.String").invoke(nm), cs = ["r", "g", "b"].map(k => c.field(k).value);
                if (!T.memoria.roxo) { T.memoria.roxo = cs.map(v => v + (1 - v) * 0.3); log("roxo", cs.map(v => v.toFixed(2)).join(","), "->", T.memoria.roxo.map(v => v.toFixed(2)).join(",")); }
                mat.method("SetColor", 2).overload("System.String", "UnityEngine.Color").invoke(nm, cor(...T.memoria.roxo));
            } catch (e) { log("roxo", e); }
            const M = T.memoria.lugarConvite2 = T.memoria.lugarConvite2 || {};
            for (const t of [tipoT, nomeT]) {   // abre espaco para o icone; o texto encolhe em vez de passar por baixo do botao
                const x = trans(goDe(t)), rt = t.method("get_rectTransform").invoke(), k = x.handle.toString(), l = x.method("get_localPosition").invoke(), d = rt.method("get_sizeDelta").invoke();
                if (!M[k]) { if (!e) continue; M[k] = [l.field("x").value, d.field("x").value, d.field("y").value, t.method("get_fontSizeMax").invoke(), l.field("y").value, t.method("get_enableAutoSizing").invoke(), t.method("get_fontSizeMin").invoke(), t.method("get_enableWordWrapping").invoke()]; } const [x0, w0, h0, f0, y0, au0, mi0, wr0] = M[k];   // convite comum: nem encosta
                t.method("set_enableAutoSizing").invoke(e ? true : au0); if (e) { t.method("set_fontSizeMax").invoke(f0); t.method("set_fontSizeMin").invoke(f0 * 0.5); t.method("set_enableWordWrapping").invoke(false); } else { t.method("set_fontSizeMax").invoke(f0); t.method("set_fontSizeMin").invoke(mi0); t.method("set_enableWordWrapping").invoke(wr0); }
                rt.method("set_sizeDelta").invoke(v2(e ? 58 : w0, h0)); x.method("set_localPosition").invoke(v3(e ? -44 : x0, e && e.modo !== "normal" ? (t === tipoT ? 12.5 : 0) : y0, l.field("z").value));
            }
            if (!e) continue;
            const a = trans(goDe(tipoT)).method("get_localPosition").invoke(), b = trans(goDe(nomeT)).method("get_localPosition").invoke(), g = vazio(raizT, "TT2_Regra", 0, 0, 0, 5); const bk = trans(goDe(en.field("backingSprite").value)).method("get_localPosition").invoke();
            if (e.modo !== "normal") texto(trans(g), "Nome", e.modo === "roleta" ? L("Roleta", "Roulette") : e.m.curto, -44, -13, a.field("z").value, 58, 13, 11, 5, { alinha: 513, cor: AMARELO, min: 5 });
            T.memoria.medida = [a, b, bk, trans(goDe(en.field("acceptBtn").value)).method("get_localPosition").invoke()].map(v => ["x", "y", "z"].map(k => v.field(k).value.toFixed(1)).join(",")).join(" | ");
            if (e.modo === "fixo") icone(trans(g), e.m.tipo, bk.field("x").value - 96, (a.field("y").value + b.field("y").value) / 2, a.field("z").value - 2, 38);
            else if (e.modo === "roleta") { icone(trans(g), null, bk.field("x").value - 96, (a.field("y").value + b.field("y").value) / 2, a.field("z").value - 2, 38); texto(trans(g), "Q", "?", bk.field("x").value - 96, (a.field("y").value + b.field("y").value) / 2, a.field("z").value - 6, 30, 26, 22, 5, { cor: AMARELO }); }
        }
    }
    T.gancho("InviteMenu", "Init", 1, { entra(a) {
        this.m = a[0]; this.pd = null; if (!simulado() || !convites[ID_SIM]) return;   // o convite simulado existe so enquanto a tela e montada: nao vai para o save
        try { const pd = jogador().method("get_pvpData").invoke(), r = breve(C("BattleRequest").alloc()); r.method(".ctor", 0).invoke(); r.field("playerId").value = S(ID_SIM); r.field("roomName").value = S("simulado"); r.field("region").value = S("us"); const f = amigoSimulado(); pd.field("battleRequests").value.method("Add").invoke(r); pd.field("friends").value.method("Add").invoke(f); this.pd = [pd, r, f]; } catch (e) { log("convite simulado", e); }
    }, sai() {
        if (this.pd) try { const [pd, r, f] = this.pd; pd.field("battleRequests").value.method("Remove").invoke(r); pd.field("friends").value.method("Remove").invoke(f); } catch (e) { log("convite simulado", e); }
        const p = this.m; nativo(() => { try { const m = Obj(p); if (T.vivo(m)) pintarConvites(m); } catch (e) { log("convites", e); } });
    } });
    for (const [met, aceitou] of [["HandleBattleRequestAccepted", true], ["HandleBattleRequestDeclined", false]]) {
        const m = C("InviteMenu").method(met, 2), cb = new NativeCallback((eu, br, en, mi) => { try { const id = Obj(br).field("playerId").value; if (!id.isNull() && id.content === ID_SIM) { const e = convites[ID_SIM]; delete convites[ID_SIM]; nativo(() => { if (aceitou && e) irParaBatalhaSimulada(e, { convidado: true, quem: NOME_SIM }); else { const mn = Obj(eu), linha = Obj(en); mn.field("inviteEntries").value.method("Remove").invoke(linha); goDe(linha).method("SetActive").invoke(false); mn.method("StartCoroutine", 1).overload("System.Collections.IEnumerator").invoke(mn.method("RepositionEntriesSequence", 0).invoke()); aviso(L("Recusado", "Declined"), L("O convite foi recusado.", "The invite was declined.")); } }); return; } m.invokeRaw(eu, br, en); } catch (e) { log("convite", e); } }, "void", ["pointer", "pointer", "pointer", "pointer"]);
        Interceptor.replace(m.virtualAddress, cb); trocadas.push([m.virtualAddress, cb]);
    }
    // 3) roleta: a mesma das batalhas contra a CPU. O jogo tem um modo de teste que diz onde ela para, e o mod usa isso:
    //    quem convidou para com o toque; no convidado os toques nao valem e ela para sozinha quando o resultado chega.
    const CM = C("ChallengeModeManager"), regra = T.memoria.regra = T.memoria.regra || null;
    const bancoRegras = () => C("GameManager").method("get_instance").invoke().method("get_challengeModeDatabase").invoke();
    function prepararRegra(e, op = {}) {   // chamar antes de abrir a tela antes da batalha. op: { convidado, quem, aoParar(m) }
        const li = op.lista || MODIF, m = e.modo === "roleta" ? (op.convidado ? null : e.m || li[Math.floor(Math.random() * li.length)]) : e.m;
        T.memoria.regra = { e, m, convidado: !!op.convidado, quem: op.quem, aoParar: op.aoParar, parar: false, visto: false };
        const f = n => CM.field(n); f("isChallengeModeActive").value = e.modo !== "normal"; f("isNonJLChallenge").value = false; f("challengeModeHard").value = false; f("challengeModeDirty").value = e.modo !== "normal"; f("useTestMode").value = e.modo === "roleta";
        if (m) porTipo(m);
        if (e.modo === "fixo") { const d = bancoRegras().method("GetItem", 1).overload("ChallengeModeType").invoke(m.tipo); f("modeDefinition").value = d; f("currentModeValues").value = d.method("get_easyModeValues").invoke(); }
    }
    const porTipo = m => { CM.field("testMode").value = bancoRegras().method("GetItem", 1).overload("ChallengeModeType").invoke(m.tipo).field("_challengeModeType").value; };
    function resultadoRoleta(m) { const r = T.memoria.regra; if (!r || !r.convidado) return; r.m = m; porTipo(m); r.parar = true; }
    function limparRegra() { if (!T.memoria.regra) return; T.memoria.regra = null; for (const n of ["isChallengeModeActive", "challengeModeDirty", "useTestMode", "isNonJLChallenge"]) CM.field(n).value = false; }
    // fora da sala da CPU o jogo so liga a regra com esta chave; antes da batalha ela mudaria a roleta, por isso so agora
    T.gancho("BattleController", "Awake", 0, { entra() { const r = T.memoria.regra; if (r && r.e.modo !== "normal") { CM.field("isNonJLChallenge").value = true; log("regra na batalha:", r.m ? r.m.nome : "?"); } } });
    let naRoleta = false;
    { const mv = C("ChallengeRoulette").nested("<ActivateChallengeRoulette>d__9").method("MoveNext");
      T.ouvintes.push(Interceptor.attach(mv.virtualAddress, { onEnter() { naRoleta = !!T.memoria.regra; if (naRoleta) T.memoria.regra.rodando = true; }, onLeave() { naRoleta = false; } }));
      T.ouvintes.push(Interceptor.attach(C("UnityEngine.Input").method("GetMouseButtonDown", 1).virtualAddress, { onLeave(r) {
          if (!naRoleta) return; const g = T.memoria.regra; if (!g) return;
          if (g.convidado) { r.replace(ptr(g.parar ? 1 : 0)); if (g.parar) g.visto = true; } else if ((r.toInt32() & 1 || g.toque) && !g.visto) { if (g.toque) r.replace(ptr(1)); g.visto = true; if (g.aoParar) nativo(() => g.aoParar(g.m)); }
      } })); }
    // escolha fixa: no lugar da roleta, mostra direto o icone da regra no canto
    { const m = C("ChallengeModePreBattle").method("IntroRoulette", 0), cb = new NativeCallback((eu, mi) => { try { const r = T.memoria.regra; if (r && r.e.modo === "fixo") { const o = Obj(eu); if (r.e.m.tipo === 8) o.method("SetupChallengeModeSurpiseParty", 0).invoke(); else o.method("DisplayEnemyFigurePortraits", 0).invoke(); o.method("ShowChallengeModeButton", 0).invoke(); return; } m.invokeRaw(eu); } catch (e) { log("canto", e); } }, "void", ["pointer", "pointer"]);
      Interceptor.replace(m.virtualAddress, cb); trocadas.push([m.virtualAddress, cb]); }
    T.gancho("ChallengeModePreBattle", "OnEnable", 0, { entra(a) { this.o = a[0]; }, sai() { const p = this.o, r = T.memoria.regra; if (!r) return;
        if (r.convidado && r.e.modo === "roleta") nativo(() => { try { const t = texto(C("GUICamera").method("get_instance").invoke().method("get_anchorMiddleCenter").invoke(), "TT2_Girando", r.quem + L(" está girando...", " is spinning..."), 0, -150, -480, 360, 30, 22, 5, { cor: AMARELO }); const go = goDe(t); ligar(go, false); animar("girando", () => { if (!T.vivo(go)) return false; if (T.memoria.regra && T.memoria.regra.rodando) ligar(go, true); if (T.memoria.regra && T.memoria.regra.visto || !T.memoria.regra) { destruir(go); return false; } return true; }); } catch (e) { log("girando", e); } });
    } });
    for (const c of ["LegionOfDoomController", "CityController"]) T.gancho(c, "OnEnable", 0, { entra() { nativo(limparRegra); } });
    // ---- amigo simulado: so para ver as telas; nao vai para o save nem para a internet ----
    const NOME_SIM = L("Amigo simulado", "Simulated friend"), ID_SIM = "SIMULADO";
    const simulado = () => !!T.memoria.simulado;
    function amigoSimulado() {
        const f = breve(C("FriendData").alloc()); f.method(".ctor", 0).invoke(); f.field("playerID").value = S(ID_SIM); f.field("name").value = S(NOME_SIM); f.field("level").value = 5; f.field("skillRating").value = 2500; f.field("requestAccepted").value = true; f.method("set_IsOnline", 1).invoke(true);
        const eu = jogador().method("get_pvpData").invoke().field("portraitSpriteName").value; if (!eu.isNull()) f.field("portraitSpriteName").value = eu; return f;
    }
    function listaComSimulado(orig) {
        const nova = breve(orig.class.alloc()); nova.method(".ctor", 0).invoke(); nova.method("Add").invoke(amigoSimulado());
        for (const x of lista(orig)) if (x.field("playerID").value.content !== ID_SIM) nova.method("Add").invoke(x); return nova;
    }
    function irParaBatalhaSimulada(e, op) { const l = achar("LegionOfDoomController")[0]; if (!l) return; const f = amigoSimulado(); prepararRegra(e, op); l.method("StartBattleWithPlayerRandomSettings", 1).invoke(f); const d = C("PreBattleController").field("battleDefinition").value; if (!d.isNull()) { d.field("enemyName").value = S(NOME_SIM); if (!f.field("portraitSpriteName").value.isNull()) d.field("enemyPortraitSprite").value = f.field("portraitSpriteName").value; let n = 0; const foto = () => setTimeout(() => nativo(() => { try { if (n++ > 60) return; for (const x of achar("tk2dSprite")) if (nome(goDe(x)) === "EnemyPortrait") { const dd = C("PreBattleController").field("battleDefinition").value, col = dd.field("pvpPortraitSpriteCollection").value; if (T.vivo(col) && col.method("GetSpriteIdByName", 2).invoke(dd.field("enemyPortraitSprite").value, -1) >= 0) x.method("SetSprite", 2).overload("tk2dSpriteCollectionData", "System.String").invoke(col, dd.field("enemyPortraitSprite").value); const cfg = C("GameManager").method("get_instance").invoke().method("get_legionOfDoomSettings").invoke(); for (const c of filhos(trans(goDe(x)))) { const n = nome(c), sp = pega(goDe(c), C("tk2dSprite").type.object); if (["Portrait_Backing", "Portrait_NumberPlate", "SkillIcon", "SkillRating"].includes(n)) ligar(goDe(c), true); if (n === "Portrait_Backing" && sp) sp.method("SetSprite", 1).overload("System.String").invoke(cfg.method("GetBorderSpriteForRank", 1).invoke(5)); if (n === "Portrait_NumberPlate") { if (sp) sp.method("SetSprite", 1).overload("System.String").invoke(cfg.method("GetNumberPlateSpriteForRank", 1).invoke(5)); for (const r of filhos(c)) if (nome(r) === "RankNumber") { const tt = pega(goDe(r), tipoTMP()); mudar(tt, "5"); pega(goDe(tt), C("UnityEngine.Renderer").type.object).method("set_enabled").invoke(true); } } if (n === "SkillRating") { const tt = pega(goDe(c), tipoTMP()); mudar(tt, "2500"); pega(goDe(tt), C("UnityEngine.Renderer").type.object).method("set_enabled").invoke(true); } } } foto(); } catch (e) { log("foto", e); } }), 150); foto(); } if (op && op.convidado) setTimeout(() => nativo(() => resultadoRoleta(MODIF[Math.floor(Math.random() * MODIF.length)])), 9000); }
    function convidarSimulado() {
        escolherModo(NOME_SIM, e => perguntar(L("Ver de que lado?", "Which side?"), L("Seu lado: quem convidou.\nLado do amigo: o convite chegando para ele.", "Your side: who invited.\nFriend's side: the invite arriving."), L("Meu lado", "My side"), L("Do amigo", "Friend's"), () => irParaBatalhaSimulada(e), { aoNegar: () => { convites[ID_SIM] = e; const l = achar("LegionOfDoomController")[0]; if (l) l.method("HandleInviteMenuBtnClicked", 0).invoke(); } }));
    }
    { const m = C("FriendsListMenu").method("HandleFriendBattleBtnClicked", 1), cb = new NativeCallback((eu, fd, mi) => { try { const f = Obj(fd), id = f.field("playerID").value; if (!id.isNull() && id.content === ID_SIM) { nativo(convidarSimulado); return; } if (!passarConvite && !id.isNull()) { const n = f.field("name").value, i = id.content, q = n.isNull() ? L("seu amigo", "your friend") : n.content; nativo(() => convidarAmigo(Obj(eu), i, q)); return; } m.invokeRaw(eu, fd); } catch (e) { log("convite", e); } }, "void", ["pointer", "pointer", "pointer"]);
      Interceptor.replace(m.virtualAddress, cb); trocadas.push([m.virtualAddress, cb]); }
    T.gancho("FriendsListMenu", "Init", 1, { entra(a) { if (simulado()) try { a[1] = listaComSimulado(Obj(a[1])).handle; } catch (e) { log("simulado", e); } } });

    // GO sem ninguem no time: o jogo montava uma equipe de teste (Jinx com 500 de vida). Agora o toque nao faz nada.
    { let acabou = 0; T.gancho("PreBattleController", "TT2NetCountdownTimer_CountdownTimerExpired", 0, { entra() { acabou = Date.now(); } });   // acabou o tempo no online: o jogo sorteia o time e aperta o GO sozinho; barrar aqui prendia o adversario
      const m = C("PreBattleController").method("HandleOnGoClick", 0), cb = new NativeCallback((eu, mi) => { try { if (Date.now() - acabou > 3000 && jogador().method("get_activeTeam").invoke().method("get_Count").invoke() < 1) { log("GO sem time: ignorado"); som("erro"); return; } m.invokeRaw(eu); } catch (e) { log("GO", e); } }, "void", ["pointer", "pointer"]);
      Interceptor.replace(m.virtualAddress, cb); trocadas.push([m.virtualAddress, cb]); }

    // =====================================================================================================
    //  CHIP NOVO: ANTIPARALISADOR (com o dono vivo na partida, nenhum Superparalisador dispara, dos dois lados)
    // =====================================================================================================
    const CHIP_NOVO = 9001, CHIP_STUN = 19, CHIP_PNG = "iVBORw0KGgoAAAANSUhEUgAAAQAAAAEACAMAAABrrFhUAAAWfmNhQlgAABZ+anVtYgAAAB5qdW1kYzJwYQARABCAAACqADibcQNjMnBhAAAAFlhqdW1iAAAAR2p1bWRjMm1hABEAEIAAAKoAOJtxA3VybjpjMnBhOmFkZDJlM2ZlLTVjYWItNGY4Yy05YzlmLTMzMTRjZjBkMWQzNgAAAAOTanVtYgAAAClqdW1kYzJhcwARABCAAACqADibcQNjMnBhLmFzc2VydGlvbnMAAAAAuGp1bWIAAABEanVtZGNib3IAEQAQgAAAqgA4m3ETYzJwYS5pbmdyZWRpZW50LnYzAAAAABhjMnNoQHlZ+m0p6vyv2n2WzwPXJAAAAGxjYm9yo2lkYzpmb3JtYXRpaW1hZ2UvcG5namluc3RhbmNlSUR4LHhtcDppaWQ6OTc2MjIzNzctNWQ1Ni00OTA3LTkxMTUtYTk0YjYzMDBkYmE4bHJlbGF0aW9uc2hpcGhwYXJlbnRPZgAAAeJqdW1iAAAAQWp1bWRjYm9yABEAEIAAAKoAOJtxE2MycGEuYWN0aW9ucy52MgAAAAAYYzJzaD+KeduPhnb9vLYfZcHKGfsAAAGZY2JvcqJnYWN0aW9uc4KiZmFjdGlvbmtjMnBhLm9wZW5lZGpwYXJhbWV0ZXJzoWtpbmdyZWRpZW50c4GiY3VybHgtc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5pbmdyZWRpZW50LnYzZGhhc2hYIPk2XOWPKAugP9b6vtZpLxS935D/4yfOy8AB0LsMN3r7pGZhY3Rpb254HWNvbS5hbnRocm9waWMuY2xhdWRlLnByb3ZpZGVkanBhcmFtZXRlcnOheB9jb20uYW50aHJvcGljLm9yaWdpbi1jb25maWRlbmNlZ3Vua25vd25rZGVzY3JpcHRpb254ZkNsYXVkZSBwcm92aWRlZCB0aGlzIGZpbGUgYXQgdGhlIHJlcXVlc3Qgb2YgYSB1c2VyIGFuZCBtYXkgaGF2ZSBjcmVhdGVkIG9yIG1vZGlmaWVkIHRoZSBmaWxlIGNvbnRlbnRzLm1zb2Z0d2FyZUFnZW50oWRuYW1lZkNsYXVkZXJhbGxBY3Rpb25zSW5jbHVkZWT1AAAAyGp1bWIAAABAanVtZGNib3IAEQAQgAAAqgA4m3ETYzJwYS5oYXNoLmRhdGEAAAAAGGMyc2jHGnrqo/lGFNwp2VLsnzgLAAAAgGNib3KlY2FsZ2ZzaGEyNTZjcGFkTQAAAAAAAAAAAAAAAABkaGFzaFggIsiAr9lyVfrdpacPo8wJCXZrP8q8RroZh4zwFdSSFCNkbmFtZW5qdW1iZiBtYW5pZmVzdGpleGNsdXNpb25zgaJlc3RhcnQYIWZsZW5ndGgZFooAAAI+anVtYgAAACdqdW1kYzJjbAARABCAAACqADibcQNjMnBhLmNsYWltLnYyAAAAAg9jYm9ypWNhbGdmc2hhMjU2aXNpZ25hdHVyZXhNc2VsZiNqdW1iZj0vYzJwYS91cm46YzJwYTphZGQyZTNmZS01Y2FiLTRmOGMtOWM5Zi0zMzE0Y2YwZDFkMzYvYzJwYS5zaWduYXR1cmVqaW5zdGFuY2VJRHgseG1wOmlpZDphZDMzMmI4Ni0zM2M3LTQ5N2YtODdjYS1kM2NjYmM5ZWM5YmJyY3JlYXRlZF9hc3NlcnRpb25zg6JjdXJseC1zZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmluZ3JlZGllbnQudjNkaGFzaFgg+TZc5Y8oC6A/1vq+1mkvFL3fkP/jJ87LwAHQuww3evuiY3VybHgqc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5hY3Rpb25zLnYyZGhhc2hYIB0eYWqDzt4JS8hySES83gDauz9+xQB8Tgh7hDGwufwGomN1cmx4KXNlbGYjanVtYmY9YzJwYS5hc3NlcnRpb25zL2MycGEuaGFzaC5kYXRhZGhhc2hYIFr7Dd8HO5UTMJe/cOVNW5iBSFq6I6zhfa7GnxbXBhKKdGNsYWltX2dlbmVyYXRvcl9pbmZvo2RuYW1lb0FudGhyb3BpYyBGaWxlc2d2ZXJzaW9uZTEuMC4wa3NwZWNWZXJzaW9uZTIuNC4wAAAQOGp1bWIAAAAoanVtZGMyY3MAEQAQgAAAqgA4m3EDYzJwYS5zaWduYXR1cmUAAAAQCGNib3LShFkCEqIBJhghWQIKMIICBjCCAY2gAwIBAgIUQOWgCu7COdC+uIP6BkIFPWdVEwAwCgYIKoZIzj0EAwMwSTEXMBUGA1UEChMOQW50aHJvcGljLCBQQkMxLjAsBgNVBAMTJUFudGhyb3BpYyBDb250ZW50IENyZWRlbnRpYWxzIFJvb3QgQ0EwHhcNMjYwODA3MTg0MzU2WhcNMjgwODA2MTk0MzU2WjBEMRcwFQYDVQQKEw5BbnRocm9waWMsIFBCQzEpMCcGA1UEAxMgQW50aHJvcGljIENsYXVkZSBDb250ZW50IFNpZ25pbmcwWTATBgcqhkjOPQIBBggqhkjOPQMBBwNCAASYegpry1AYBRTVNL1CpTlbROnY3dey+UrsF9C3phYrATN3ZHf93Mo8RQN0KOUuOn19P4oWNFWe5n2/She9N7eTo1gwVjAOBgNVHQ8BAf8EBAMCB4AwFQYDVR0lBA4wDAYKKwYBBAGD6F4CATAMBgNVHRMBAf8EAjAAMB8GA1UdIwQYMBaAFM5R4gSBTmRbI/jjxM+aPpzB11zCMAoGCCqGSM49BAMDA2cAMGQCMDFzHRSeAXrSy1WOzkbhPZ6Km2wGTmZ/2gK18k8BQGXyqz88Rdrz6CTX9flAnYNVxgIwcF9c3fVhqmJKpi+UhasNUMko69cyX6STPfta3Q8EjyzDjzoyrol46FP6VFHhvUcJoWNwYWRZDZ4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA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";
    const CHAVES_CHIP = { TT2MOD_ANTISTUN_N: () => L("Antiparalisador", "Stun Blocker"), TT2MOD_ANTISTUN_D: () => L("Nenhum Superparalisador funciona enquanto este boneco estiver no jogo.", "No Super Stunner works while this figure is in play.") };
    const naSala = () => { try { return !!(foto && foto.method("get_InRoom", 0).invoke()); } catch (e) { return true; } };
    const uidChip = d => !d || d.isNull() ? 0 : d.field("_uid").value;
    const bancoItens = () => C("GameManager").method("get_instance").invoke().method("get_itemDatabase").invoke();
    function chipNovo() {
        const itens = bancoItens().field("_items").value, l = lista(itens), ja = l.find(d => T.vivo(d) && uidChip(d) === CHIP_NOVO); if (ja) return ja;
        const base = l.find(d => T.vivo(d) && uidChip(d) === 64), vazio = l.find(d => T.vivo(d) && uidChip(d) === 31); if (!base || !vazio) { log("chip novo: base nao achada"); return null; }
        const c = guarda(C("UnityEngine.Object").method("Instantiate", 1).overload("UnityEngine.Object").invoke(base)), d = Obj(c.handle);
        d.method("set_name").invoke(S("ModChip_AntiStun")); d.method("set_hideFlags").invoke(C("UnityEngine.HideFlags").field("DontUnloadUnusedAsset").value);
        d.field("_uid").value = CHIP_NOVO; d.field("_codeName").value = S("Stun Blocker"); d.field("_itemName").value = S("Stun Blocker");
        for (const k of ["_itemNameKey", "_codeNameKey"]) d.field(k).value = S("TT2MOD_ANTISTUN_N");
        d.field("_itemDescriptionKey").value = S("TT2MOD_ANTISTUN_D"); d.field("_iconRow").value = 0; d.field("_iconColumn").value = 1;
        d.field("_effects").value.method("Clear").invoke(); d.field("_classRestrictions").value.method("Clear").invoke();
        itens.method("Add").invoke(d); log("chip novo criado"); return d;
    }
    T.gancho("Language", "Get", 2, { entra(a) { const p = a[0]; if (!p.isNull() && p.add(16).readS32() === 17 && p.add(20).readUtf16String(7) === "TT2MOD_") this.k = p.add(20).readUtf16String(17); }, sai(r) { if (this.k && CHAVES_CHIP[this.k]) r.replace(S(CHAVES_CHIP[this.k]()).handle); } });
    // desenho do chip: troca a figura so no retrato que mostra o chip novo e devolve quando o retrato muda de chip
    function b64(s) { const t = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/", o = []; let b = 0, n = 0; for (const c of s) { const v = t.indexOf(c); if (v < 0) continue; b = (b << 6 | v) & 0xffffff; n += 6; if (n >= 8) { n -= 8; o.push(b >> n & 255); } } return o; }
    function figuraChip() {
        const M = T.memoria; if (M.figuraChip && T.vivo(M.figuraChip)) return M.figuraChip;
        const by = b64(CHIP_PNG), arr = Il2Cpp.array(Il2Cpp.corlib.class("System.Byte"), by.length); arr.elements.handle.writeByteArray(by);
        const x = guarda(C("UnityEngine.Texture2D").alloc()); x.method(".ctor", 2).invoke(2, 2); C("UnityEngine.ImageConversion").method("LoadImage", 3).invoke(x, arr, false);
        x.method("set_hideFlags").invoke(C("UnityEngine.HideFlags").field("DontUnloadUnusedAsset").value); return M.figuraChip = x;
    }
    function pintarChip(p) {
        const r = p.field("faceRenderer").value; if (!T.vivo(r)) return; const m = r.method("get_material").invoke(), eh = uidChip(p.field("_modChip").value) === CHIP_NOVO, tx = S("_MainTex"), M = T.memoria;
        const gt = m.method("GetTexture", 1).overload("System.String"), st = m.method("SetTexture", 2).overload("System.String", "UnityEngine.Texture"), ss = m.method("SetTextureScale", 2).overload("System.String", "UnityEngine.Vector2"), so = m.method("SetTextureOffset", 2).overload("System.String", "UnityEngine.Vector2");
        const nossa = M.figuraChip && T.vivo(M.figuraChip) && gt.invoke(tx).handle.equals(M.figuraChip.handle);
        if (eh && !nossa) { const e = m.method("GetTextureScale", 1).overload("System.String").invoke(tx); M.rostosChip = guarda(gt.invoke(tx)); M.escalaChip = [e.field("x").value, e.field("y").value]; st.invoke(tx, figuraChip()); ss.invoke(tx, v2(M.escalaChip[0] * 6, M.escalaChip[1] * 6)); }
        if (eh) so.invoke(tx, v2(0, 1));
        else if (nossa && T.vivo(M.rostosChip)) { st.invoke(tx, M.rostosChip); ss.invoke(tx, v2(...M.escalaChip)); }
    }
    T.gancho("ModChipSelectPortrait", "Refresh", 0, { entra(a) { this.p = a[0]; }, sai() { try { pintarChip(Obj(this.p)); } catch (e) { log("desenho do chip", e); } } });
    // o bloqueio vale para os dois lados: se qualquer boneco vivo da partida tem o chip novo, nenhum Superparalisador dispara
    const vivoCh = c => c.method("get_isAlive").invoke();
    function chipNaPartida(bc) {
        if (T.memoria.classico) return false;
        const meus = lista(bc.field("_playerParty").value), dele = lista(bc.field("_enemyParty").value), on = naSala(); if (on && !temMod()) return false;   // contra o jogo original o chip fica desligado
        if (meus.concat(on ? [] : dele).some(c => uidChip(c.field("_modChip").value) === CHIP_NOVO && vivoCh(c))) return true; if (!on) return false;
        const l = (lerProp(outroJogador(), "TT2C") || "").split(",").filter(x => x !== "" && x !== "-1").map(Number); return dele.some(c => l.includes(c.method("get_uid").invoke()) && vivoCh(c));   // na rede, o uid do boneco e o lugar dele no time do dono
    }
    T.gancho("CharacterModChipSlot", "HandleOnFirstActive", 1, { entra(a) {
        const s = Obj(a[0]); if (uidChip(s.field("_modChip").value) !== CHIP_STUN || !s.field("_character").value.handle.equals(a[1])) return;
        if (chipNaPartida(s.field("_battleController").value)) { a[1] = NADA; log("Superparalisador bloqueado pelo chip novo"); } else log("Superparalisador disparou");
    } });
    // O chip novo NUNCA e gravado no save: o jogo carrega o save antes do mod, nao acha o item e deixa um item vazio na mochila, que derruba o salvamento.
    // Na hora de salvar ele sai da mochila e do boneco e volta logo depois; o save guarda so o numero do boneco que usa (TT2MOD_CHIP_DONO).
    const DONO = "TT2MOD_CHIP_DONO", CHIPS_SAVE = "TT2MOD_CHIPS", bolsa = () => jogador().field("_inventory").value;   // CHIPS_SAVE: "quantos na mochila;uid,uid dos bonecos que usam"
    function tirarVazios() { const b = bolsa(); if (b.isNull()) return 0; let n = 0; for (let i = b.method("get_Count").invoke() - 1; i >= 0; i--) { const x = b.method("get_Item", 1).invoke(i); if (x.isNull() || !T.vivo(x.field("item").value)) { b.method("RemoveAt", 1).invoke(i); n++; } } if (n) log("itens vazios tirados da mochila:", n); return n; }
    const usaChip = () => lista(jogador().method("get_characters").invoke()).filter(c => uidChip(c.field("_modChip").value) === CHIP_NOVO);
    let guardado = null;
    function esconderChip() {
        if (guardado) return; const b = bolsa(); if (b.isNull()) return; tirarVazios(); guardado = { itens: [], quem: usaChip() };
        for (let i = b.method("get_Count").invoke() - 1; i >= 0; i--) { const x = b.method("get_Item", 1).invoke(i); if (uidChip(x.field("item").value) === CHIP_NOVO) { guardado.itens.push(guarda2(x)); b.method("RemoveAt", 1).invoke(i); } }
        SU().method("SetString", 3).invoke(S(CHIPS_SAVE), S(`${guardado.itens.length};${guardado.quem.map(c => c.method("get_uid").invoke()).join(",")}`), false);
        for (const c of guardado.quem) c.field("_modChip").value = NADA;
    }
    const guarda2 = o => { const h = temGC ? GC.gcHandleNew(o.handle, 0) : null; return [o, h]; };
    function devolverChip() { const g = guardado; guardado = null; if (!g) return; const d = chipNovo(), b = bolsa(); for (const c of g.quem) c.field("_modChip").value = d; for (const [x, h] of g.itens) { b.method("Add", 1).invoke(x); if (h) GC.gcHandleFree(h); } }
    T.gancho("Player", "Save", 0, { entra() { try { esconderChip(); } catch (e) { log("esconder chip", e); } }, sai() { try { devolverChip(); } catch (e) { log("devolver chip", e); } } });
    function salvarSemChip() { esconderChip(); try { jogador().method("Save", 0).invoke(); } finally { devolverChip(); } }
    // cada save tem um chip novo: no boneco que usava, ou na mochila
    function darChip() {
        const d = chipNovo(), j = jogador(); if (!d || bolsa().isNull()) return; tirarVazios(); if (j.method("GetItemCount", 1).invoke(CHIP_NOVO) > 0 || usaChip().length) return;
        let s = null; try { const x = SU().method("GetString", 1).invoke(S(CHIPS_SAVE)); s = x.isNull() ? null : x.content; } catch (e) { } const x = /^(\d+);([\d,]*)$/.exec(s || ""), velho = SU().method("GetInt", 2).invoke(S(DONO), -1);
        const n = x ? Math.min(99, Number(x[1])) : velho < 0 ? 1 : 0, quem = x ? x[2].split(",").filter(u => u !== "").map(Number) : velho < 0 ? [] : [velho]; let sobra = 0;
        const cs = lista(j.method("get_characters").invoke()); for (const u of quem) { const c = cs.find(c => c.method("get_uid").invoke() === u); if (c && c.field("_modChip").value.isNull()) c.method("EquipModChip", 1).invoke(d); else sobra++; }
        for (let k = 0; k < n + sobra; k++) j.method("AddItem", 2).overload("System.Int32", "System.Int32").invoke(CHIP_NOVO, 1); log("chips novos: na mochila", n + sobra, "em bonecos", quem.length - sobra);
    }

    // =====================================================================================================
    //  SAVE COM HACK: boneco com mais pontos do que o nivel dele da
    // =====================================================================================================
    // do nivel 2 ao 20 cada nivel da uma melhoria; 3, 5 e 10 sao habilidade, personalizacao e chip. Sobram 16 pontos, no maximo 8 no mesmo status.
    const pontosDoNivel = nv => { nv = Math.min(NIVEL_MAX, Math.max(1, nv)); return nv - 1 - (nv >= 3) - (nv >= 5) - (nv >= 10); };
    const tabelas = new Map();
    function consertarBoneco(ch) {
        const nv = ch.method("get_level").invoke(), quantos = ch.method("get_selectedRewards").invoke().method("get_Count").invoke(); if (nv <= NIVEL_MAX && quantos <= Math.min(8, pontosDoNivel(nv))) return false;   // conta rapida: quase todos param aqui
        {   // tabela de melhorias lida uma vez so: a lista completa so e montada para boneco suspeito
            const tab = ch.method("get_levelTable").invoke(), k = tab.handle.toString(); let q = tabelas.get(k);
            if (!q) { q = new Map(); ["hitPointsUpgradeRewards", "attackUpgradeRewards", "dodgeUpgradeRewards", "luckUpgradeRewards", "speedUpgradeRewards"].forEach((n, i) => { for (const r of lista(tab.field(n).value)) q.set(r.field("uid").value, i); }); tabelas.set(k, q); }
            const n = [0, 0, 0, 0, 0]; let tot = 0; for (const u of numeros(ch.method("get_selectedRewards").invoke())) { const i = q.get(u); if (i !== undefined) { n[i]++; tot++; } }
            if (nv <= NIVEL_MAX && tot <= pontosDoNivel(nv) && n.every(x => x <= Math.min(8, pontosDoNivel(nv)))) return false;
        }
        const p = lerPontos(ch), max = pontosDoNivel(nv), teto = Math.min(8, max), vel = lista(ch.method("get_levelTable").invoke().field("speedUpgradeRewards").value).map(r => r.field("uid").value);
        const velN = p.sel.filter(u => vel.includes(u)).length; if (nv <= NIVEL_MAX && p.total + velN <= max && p.st.every(s => s.n <= teto)) return false;
        const n = p.st.map(() => 0), final = []; let usados = 0;
        for (const u of p.sel) { if (vel.includes(u)) continue; const i = p.st.findIndex(s => s.ids.has(u)); if (i < 0) { final.push(u); continue; } if (usados < max && n[i] < teto) { n[i]++; usados++; final.push(u); } }
        const d = ch.method("GetCharacterData").invoke(), l = d.field("selectedRewards").value; l.method("Clear").invoke(); for (const u of final) l.method("Add").invoke(u);
        if (nv > NIVEL_MAX) { d.field("level").value = NIVEL_MAX; d.field("lastRewardLevel").value = NIVEL_MAX; d.field("xp").value = ch.method("get_levelTable").invoke().method("GetXPByLevel", 1).invoke(NIVEL_MAX); }
        p.st.forEach((s, i) => { d.field(s.tier).value = n[i]; }); d.field("speedTier").value = 0;
        ch.method("Init", 1).invoke(d); log("boneco acima do limite consertado:", ch.method("get_characterDefinition").invoke().field("_characterName").value.content, "nivel", nv, JSON.stringify(p.st.map(s => s.n)), "->", JSON.stringify(n)); return true;
    }
    // aviso para quem usa save alterado: espera sair do carregamento e nao aparece em batalha
    function avisarHack(n) { T.memoria.avisoHack = (T.memoria.avisoHack || 0) + n; esperarAviso(); }
    let esperandoAviso = false;
    function esperarAviso() { if (esperandoAviso) return; esperandoAviso = true; setTimeout(() => nativo(() => {
        esperandoAviso = false; const n = T.memoria.avisoHack; if (!n) return;
        let da = false; try { da = !janelas.length && !emBatalha && !/Battle|Init|TitanTower/i.test(cena()) && !achar("LoadingScreenCover").length && !C("GUICamera").method("get_instance").invoke().isNull(); } catch (e) { }
        if (!da) return esperarAviso(); T.memoria.avisoHack = 0;
        perguntar(L("Save alterado", "Modified save"), L(`Este save tinha ${n} ${n === 1 ? "boneco" : "bonecos"} com mais pontos do que o jogo permite. ${n === 1 ? "Ele voltou" : "Eles voltaram"} ao limite normal.\n\nRespeite o jogo e os outros jogadores: status com hack estragam a partida de todo mundo no online.`,
            `This save had ${n} ${n === 1 ? "figure" : "figures"} with more points than the game allows. ${n === 1 ? "It is" : "They are"} back to the normal limit.\n\nRespect the game and other players: hacked stats ruin online matches for everyone.`), L("Entendi", "Got it"), null, null, { h: 300, tam: 19 });
    }), 1500); }
    function conferirSave() {
        const ini = Date.now(); let n = 0; const cs = lista(jogador().method("get_characters").invoke()); for (const c of cs) try { if (consertarBoneco(c)) n++; } catch (e) { log("conferir boneco", e); }
        log("bonecos conferidos:", cs.length, "em", Date.now() - ini, "ms, consertados:", n);
        if (n) { salvarSemChip(); SU().method("Save", 0).invoke(); avisarHack(n); } return n;
    }
    T.gancho("Player", "Load", 0, { entra() { try { chipNovo(); } catch (e) { log("chip novo", e); } }, sai() { T.principal(() => nativo(() => { try { conferirSave(); darChip(); } catch (e) { log("conferir save", e); } })); } });
    // antes de mandar o time para o online confere de novo; o chip novo nao vai pela rede, porque o jogo original nao conhece ele
    T.gancho("TT2NetFigureData", ".ctor", 1, { entra(a) { this.d = a[0]; try { consertarBoneco(Obj(a[1])); } catch (e) { log("conferir online", e); } }, sai() { const f = Obj(this.d).field("modChipUid"); if (f.value === CHIP_NOVO) f.value = 0; } });
    T.principal(() => { try { chipNovo(); if (jogador() && !jogador().isNull()) { conferirSave(); darChip(); } } catch (e) { log("chip novo", e); } });

    // =====================================================================================================
    //  ONLINE ENTRE QUEM TEM O MOD: a regra vai no fim do nome da sala do convite (o jogo original so repassa o nome)
    //  e cada jogador se identifica por uma propriedade sua (TT2M = versao do combinado, TT2C = lugar do boneco com o chip novo)
    // =====================================================================================================
    const COMBINADO = "1", ETIQUETA = /~TT2M(\d)([frc])(\d)$/;
    const lerRegra = n => { const x = ETIQUETA.exec(n || ""); if (!x || x[1] !== COMBINADO) return null; if (x[2] === "c") return { modo: "classico", m: CLASSICO }; const m = MODIF.find(k => k.tipo === Number(x[3])); return m ? { modo: x[2] === "f" ? "fixo" : "roleta", m } : null; };
    const etiqueta = e => e && e.m && e.modo !== "normal" ? `~TT2M${COMBINADO}${e.modo === "fixo" ? "f" : e.modo === "classico" ? "c" : "r"}${e.modo === "classico" ? 0 : e.m.tipo}` : "";
    const txt = o => !o || o.isNull() ? null : new Il2Cpp.String(o.handle).content;
    const tabela = o => { const h = breve(foto.method("SetPlayerCustomProperties", 1).parameters[0].type.class.alloc()); h.method(".ctor", 0).invoke(); for (const k in o) h.method("set_Item", 2).invoke(S(k), S(o[k])); return h; };
    const lerProp = (dono, k) => { try { const h = dono.method("get_CustomProperties").invoke(); if (h.isNull()) return null; return txt(h.method("get_Item", 1).invoke(S(k))); } catch (e) { return null; } };
    const sala = () => { const r = foto.method("get_CurrentRoom", 0).invoke(); return r.isNull() ? null : r; };
    const outroJogador = () => { try { const l = foto.method("get_PlayerListOthers", 0).invoke(); return l.isNull() || l.length < 1 ? null : l.get(0); } catch (e) { return null; } };
    function temMod() { const o = outroJogador(); return !!o && lerProp(o, "TT2M") === COMBINADO; }
    function marcarMod() {
        try { const p = lista(jogador().method("get_activeParty").invoke()), i = p.map((c, k) => uidChip(c.field("_modChip").value) === CHIP_NOVO ? k : -1).filter(k => k >= 0).join(",") || "-1"; foto.method("SetPlayerCustomProperties", 1).invoke(tabela({ TT2M: COMBINADO, TT2K: "2", TT2C: String(i), TT2I: txt(jogador().method("get_pvpData").invoke().field("playerID").value) || "" })); } catch (e) { log("marcar mod", e); }
    }
    for (const [m, n] of [["JoinRoom", 1], ["SearchForMatch", 1], ["CreateRoomForMatchmaking", 0], ["OnJoinedRoom", 0]]) T.gancho("TT2NetManager", m, n, { entra() { marcarMod(); } });
    const comEtiqueta = (id, nomeSala) => { const c = T.memoria.convidando, s = txt(Obj(nomeSala)); if (!c || !s || ETIQUETA.test(s) || txt(Obj(id)) !== c.id) return null; return S(s + etiqueta(c.e)).handle; };
    T.gancho("TT2NetManager", "CreateRoomForFriendBattle", 2, { entra(a) { marcarMod(); const n = comEtiqueta(a[1], a[2]); T.memoria.minhaSala = { t: Date.now(), e: n ? T.memoria.convidando.e : { modo: "normal" } }; if (n) { a[2] = n; log("sala com regra:", T.memoria.convidando.e.m.nome); } } });
    T.gancho("TT2NetChat", "SendBattleRequest", 3, { entra(a) { const n = comEtiqueta(a[1], a[2]); if (n) { a[2] = n; log("convite com regra"); } } });
    // batalhar com amigo de verdade: abre o menu; quem ja mandou convite para voce e aceito direto
    let passarConvite = false;
    const dadosPvp = () => jogador().method("get_pvpData").invoke();
    const regraDoConvite = br => lerRegra(txt(br.field("roomName").value)) || { modo: "normal" };
    const conviteDe = id => { const p = dadosPvp(); if (!p.method("HasBattleRequest", 1).invoke(S(id))) return null; const b = p.method("GetBattleRequest", 1).invoke(S(id)); return b.isNull() ? null : b; };
    const recusarConvite = id => { if (conviteDe(id)) dadosPvp().method("DeclineBattleRequest", 1).invoke(S(id)); };
    // mesmo tipo de batalha? (na roleta o sorteado de cada um nao conta)
    const mesmaRegra = (a, b) => a.modo === b.modo && (a.modo !== "fixo" || a.m.tipo === b.m.tipo);
    // "Fulano ja te convidou": mostra o tipo de batalha dele e deixa aceitar ou recusar. Fecha sozinha se o convite sumir
    function jaConvidou(quem, id, e, aceitar, recusar, valendo) {
        for (const x of janelas.filter(x => x.jaConvidou)) x.fechar();
        const j = janela("TT2_JaConvidou", 330, 300, L("Convite recebido", "Invite received"), -330, null); j.jaConvidou = true; j.voltar = () => j.fechar();
        botaoUI(j.c, "Fechar", "vermelho", null, 140, 129, -6, 32, 30, () => j.fechar(), { icone: "menu_button_cancel", is: 0.42 });
        texto(j.c, "Quem", quem + L(" já te convidou para:", " already invited you to:"), 0, 90, -3, 300, 28, 20, 5, { min: 10 });
        if (e.modo !== "normal" && e.modo !== "classico") icone(j.c, e.modo === "fixo" ? e.m.tipo : null, 0, 36, -4, 66); if (e.modo === "roleta") texto(j.c, "Q", "?", 0, 36, -8, 40, 40, 36, 5, { cor: AMARELO });
        texto(j.c, "Nome", nomeModo(e), 0, e.modo === "normal" ? 36 : -16, -4, 300, 30, 22, 5, { cor: AMARELO, min: 10 }); texto(j.c, "Desc", descModo(e), 0, e.modo === "normal" ? 2 : -48, -4, 296, 36, 14, 5, { quebra: true, min: 8 });
        const sumiu = () => !conviteDe(id) || valendo && !valendo();
        botaoUI(j.c, "Recusar", "vermelho", L("Recusar", "Decline"), -78, -108, -4, 146, 42, () => { j.fechar(); if (!sumiu()) recusar(); }, { tam: 19 });
        botaoUI(j.c, "Aceitar", "verde", L("Aceitar", "Accept"), 78, -108, -4, 146, 42, () => { j.fechar(); if (!sumiu()) aceitar(); }, { tam: 19 });
        const olhar = () => setTimeout(() => nativo(() => { try { if (!janelas.includes(j)) return; if (sumiu()) return j.fechar(); olhar(); } catch (x) { log("ja convidou", x); } }), 400); olhar(); log("ja convidou:", nomeModo(e)); return j;
    }
    function mandarConvite(menu, id, e) {
        if (!T.vivo(menu)) return; const f = lista(dadosPvp().field("friends").value).find(x => txt(x.field("playerID").value) === id); if (!f) return som("erro");
        T.memoria.minhaSala = null; T.memoria.convidando = !e || e.modo === "normal" ? null : { id, e };
        passarConvite = true; try { menu.method("HandleFriendBattleBtnClicked", 1).invoke(f); } finally { passarConvite = false; }
    }
    function convidarAmigo(menu, id, nomeAmigo) {
        const perguntarPrimeiro = () => { const br = conviteDe(id); if (!br) return false; jaConvidou(nomeAmigo, id, regraDoConvite(br), () => mandarConvite(menu, id, null), () => { recusarConvite(id); escolher(); }); return true; };
        const escolher = () => {
            let fim = false; escolherModo(nomeAmigo, e => {
                fim = true; const br = conviteDe(id), dele = br && regraDoConvite(br);
                if (!dele || mesmaRegra(dele, e)) return mandarConvite(menu, id, e);   // sem convite: manda; mesmo tipo: o jogo aceita o dele
                jaConvidou(nomeAmigo, id, dele, () => mandarConvite(menu, id, null), () => { recusarConvite(id); mandarConvite(menu, id, e); });
            });
            // o convite dele chegou com o menu aberto: troca o menu pela pergunta na hora
            const olhar = () => setTimeout(() => nativo(() => { try {
                const ab = janelas.filter(x => x.escolha); if (fim || !ab.length) return; if (!conviteDe(id)) return olhar();
                fim = true; for (const x of ab) x.fechar(); som("clique"); perguntarPrimeiro(); } catch (x) { log("escolhendo", x); } }), 300); olhar();
        };
        if (!perguntarPrimeiro()) escolher();
    }
    // os dois mandaram quase juntos: o jogo largava o meu e aceitava o do outro sozinho. Com tipos diferentes, agora pergunta (so em um dos celulares, o mesmo que o jogo escolheria)
    { const m = C("MatchmakingScreen").method("PvpData_BattleRequestAdded", 1), cb = new NativeCallback((eu, br, mi) => { try {
          const o = Obj(eu), b = Obj(br), minha = T.memoria.minhaSala, am = o.field("friendData").value, id = txt(b.field("playerId").value), dele = regraDoConvite(b);
          if (!minha || Date.now() - minha.t > 600000 || am.isNull() || !id || txt(am.field("playerID").value) !== id || mesmaRegra(dele, minha.e)) { m.invokeRaw(eu, br); return; }
          const esperando = o.field("waitingForResponse").value; const conta = x => x.object.method("GetHashCode", 0).invoke();   // texto do jogo nao tem .method: sem o .object dava erro e o convite era aceito sozinho (versao 7)
          if (esperando && conta(b.field("playerId").value) >= conta(dadosPvp().field("playerID").value)) { log("convites cruzados: o outro decide"); nativo(() => avisoSala((txt(am.field("name").value) || L("Seu amigo", "Your friend")) + L(" também te convidou: ", " also invited you: ") + nomeModo(dele) + L(". Esperando a resposta.", ". Waiting for the answer."))); return; }
          const tela = breve(o), pedido = breve(b), cancelou = o.field("<didCancel>k__BackingField").value, quem = txt(am.field("name").value) || L("Seu amigo", "Your friend");
          nativo(() => jaConvidou(quem, id, dele, () => { T.memoria.minhaSala = null; m.invokeRaw(tela.handle, pedido.handle); }, () => { recusarConvite(id); if (!esperando) { tela.method("CancelWaiting", 0).invoke(); avisoSala(L("Convite recusado. O seu ainda não tinha saído: convide de novo.", "Invite declined. Yours was not sent yet: invite again.")); } }, () => T.vivo(tela) && goDe(tela).method("get_activeInHierarchy").invoke() && tela.field("<didCancel>k__BackingField").value === cancelou));
      } catch (e) { log("convites cruzados", e); m.invokeRaw(eu, br); } }, "void", ["pointer", "pointer", "pointer"]);
      Interceptor.replace(m.virtualAddress, cb); trocadas.push([m.virtualAddress, cb]); }
    // chegou na tela antes da batalha com os dois na sala: liga a regra nos dois celulares, ou em nenhum
    const avisoSala = s => setTimeout(() => nativo(() => { try { const go = goDe(texto(C("GUICamera").method("get_instance").invoke().method("get_anchorMiddleCenter").invoke(), "TT2_AvisoSala", s, 0, -150, -480, 330, 46, 19, 5, { cor: AMARELO, quebra: true })), fim = Date.now() + 6000; animar("avisosala", () => { if (!T.vivo(go)) return false; if (Date.now() < fim) return true; destruir(go); return false; }); } catch (e) { log("aviso sala", e); } }), 2500);
    function prepararOnline() {
        limparRegra(); desligarClassico(); const r = sala(), e = r ? lerRegra(txt(r.method("get_Name").invoke())) || lerRegra(lerProp(r, "TT2E")) : null; log("sala: regra", e ? e.modo + " " + e.m.nome : "nenhuma", "| adversario com mod:", temMod());
        // os dois convidaram ao mesmo tempo: o jogo larga a minha sala e entra na do outro, com a regra dele. Avisa, senao parece defeito
        const minha = T.memoria.minhaSala; T.memoria.minhaSala = null;
        if (r && minha && Date.now() - minha.t < 180000 && !foto.method("get_IsMasterClient", 0).invoke() && etiqueta(minha.e) !== etiqueta(e)) { const o = outroJogador(), q = (o && txt(o.method("get_NickName").invoke())) || L("seu amigo", "your friend"); log("convites cruzados: valeu o do outro"); avisoSala(L("Vocês dois convidaram. Valeu o convite de ", "You both invited. Using the invite from ") + q + ": " + nomeModo(e || { modo: "normal" }) + "."); }
        if (!e) return;
        const o = outroJogador(), quem = (o && txt(o.method("get_NickName").invoke())) || L("Seu amigo", "Your friend");
        if (!temMod()) return avisoSala(L("Seu amigo está sem o nosso apk ou com versão antiga: batalha normal.", "Your friend doesn't have our app or has an old version: normal battle."));
        if (e.modo === "classico") { if (Number(lerProp(o, "TT2K") || 0) < 2) return avisoSala(L("O mod de ", "The mod of ") + quem + L(" está desatualizado: batalha normal.", " is outdated: normal battle.")); ligarClassico(); return avisoSala(L("Modo clássico: sem chips, habilidades douradas e acessórios.", "Classic mode: no chips, golden abilities or accessories.")); }
        const convidado = !foto.method("get_IsMasterClient", 0).invoke();
        prepararRegra(e, { convidado, quem, aoParar: m => { try { const s = sala(); if (s) s.method("SetCustomProperties", 3).invoke(tabela({ TT2R: String(m.tipo) }), NADA, NADA); } catch (x) { log("mandar resultado", x); } } });
        if (e.modo !== "roleta") return; const g = T.memoria.regra; let ini = 0;
        const olhar = () => setTimeout(() => nativo(() => { try {
            if (T.memoria.regra !== g || g.visto) return; if (g.rodando && !ini) ini = Date.now(); const s = sala(), v = convidado && s ? lerProp(s, "TT2R") : null;
            if (convidado && (v !== null || ini && Date.now() - ini > 15000)) resultadoRoleta(e.m); else if (!convidado && ini && Date.now() - ini > 10000) g.toque = true;   // ninguem fica preso na roleta
            olhar(); } catch (x) { log("roleta online", x); } }), 300); olhar();
    }
    T.gancho("LoadingScreenCover", "LoadScene", 5, { entra(a) { if (txt(Obj(a[0])) === "PreBattleLOD" && naSala()) try { prepararOnline(); } catch (e) { log("preparar online", e); } } });

    // ---- os dois celulares iguais: numero dos efeitos e sorteios ----
    // O jogo numera os efeitos na ordem em que aparecem em cada celular; com efeitos nos dois lados ao mesmo tempo a ordem sai trocada e um apaga o do outro.
    // Entre quem tem o mod, o numero passa a depender do dono do efeito (quem criou a sala ou quem entrou) e nao da ordem.
    let juntos = !!T.memoria.juntos; const conta = T.memoria.conta = T.memoria.conta || [0, 0];   // na memoria: trocar o mod no meio da partida nao separa os dois
    const mestre = () => T.memoria.fingirOnline ? !T.memoria.fingirBatata : !!foto.method("get_IsMasterClient", 0).invoke();
    T.gancho("BattleController", "Awake", 0, { entra() { conta[0] = conta[1] = 0; juntos = T.memoria.juntos = !!T.memoria.fingirOnline || naSala() && temMod(); T.memoria.batata = { n: 0, m: 0, dono: null, dl: -1, desde: 0, dito: "" }; if (juntos) { log("batalha entre dois com o mod"); if (naSala()) conferirVidas(); } } });
    // so conta efeito que entrou de verdade: o jogo recusa repetidos (o acessorio tenta varias vezes) e contar a tentativa separava os numeros dos dois
    const colher = ger => { const n = Obj(ger).field("nextUid").value, l = Math.floor(n / 1000000) - 1; if (l === 0 || l === 1) conta[l] = Math.max(conta[l], n % 1000000); };
    const numerar = (ger, meu) => { colher(ger); const l = meu === mestre() ? 0 : 1; Obj(ger).field("nextUid").value = (l + 1) * 1000000 + conta[l]; };
    const batalha = () => C("BattleController").method("get_instance").invoke();
    T.gancho("StatusEffectManager", "AddActionMeterStatusEffect", 2, { entra(a) { if (juntos) { this.g = a[0]; numerar(a[0], batalha().field("playerActionMeter").value.handle.equals(a[1])); } }, sai() { if (this.g) colher(this.g); } });
    T.gancho("StatusEffectManager", "AddCharacterStatusEffect", 2, { entra(a) { if (juntos) { this.g = a[0]; numerar(a[0], lista(batalha().field("_playerParty").value).some(c => c.handle.equals(a[1]))); } }, sai() { if (this.g) colher(this.g); } });
    // qual habilidade o waffle tapa: sorteio com a mesma semente nos dois
    const semear = n => C("UnityEngine.Random").method("InitState", 1).invoke(n);
    T.gancho("AbilityBlocker", "InitEffect", 0, { entra(a) { if (juntos) { this.s = true; semear(Obj(a[0]).method("get_uid").invoke() * 31 + 7); } }, sai() { if (this.s) semear(Date.now() & 0x7fffffff); } });
    // Trocador: cada um sorteia so o seu; a troca do outro chega pela rede.
    // O jogo trocava com SelectCharacter, que so muda neste celular. SelectIndex e o caminho do arrastar o retrato: avisa o outro e espera o ok dele.
    function trocarPelaRede(alvo) {
        const b = batalha(), ps = b.field("playerPortraits").value, i = lista(ps.field("portraits").value).findIndex(p => { const c = p.field("_character").value; return !c.isNull() && c.handle.equals(alvo.handle); });
        if (i < 0) return log("trocador: retrato nao achado"); log("trocador: pedindo troca", i); ps.method("SelectIndex", 1).invoke(i);
        const ini = Date.now(); let livre = 0;
        const ver = () => setTimeout(() => nativo(() => { try {
            if (!juntos || !naSala() || !T.vivo(ps) || !T.vivo(b) || b.field("_battleEnded").value) return;
            if (ps.field("_selectedCharacter").value.handle.equals(alvo.handle)) return log("trocador: trocou");
            if (b.method("get_waiting").invoke()) livre = 0; else if (!livre) livre = Date.now();
            if (livre && Date.now() - livre > 700) { log("trocador: recusada, tenta de novo"); const g = achar("ChallengeModeManager")[0]; if (g) g.field("playerSwapDirty").value = true; return; }
            if (Date.now() - ini < 15000) ver(); } catch (e) { log("trocador", e); } }), 250); ver();
    }
    T.gancho("ChallengeModeManager", "GetPlayerSwapCharacter", 0, { sai(r) { if (!juntos || !naSala() || r.isNull()) return; const c = breve(Obj(ptr(r.toString()))); r.replace(NADA); T.principal(() => nativo(() => { try { trocarPelaRede(c); } catch (e) { log("trocador", e); } })); } });
    T.gancho("ChallengeModeManager", "GetEnemySwapCharacter", 0, { sai(r) { if (juntos && !T.memoria.fingirOnline) r.replace(NADA); } });

    // erro do proprio jogo: a confirmacao antiga do acessorio fica na tabela e a proxima quebra ("same key"), e o acessorio para de funcionar
    { const mv = C("Accessory").nested("<WaitForTickConfirm>d__33").method("MoveNext"); T.ouvintes.push(Interceptor.attach(mv.virtualAddress, { onEnter(a) { try {
        const r = Obj(a[0]); if (r.field("<>1__state").value !== 0) return; const d = r.field("<>4__this").value.field("waitForTickActions").value, i = r.field("effectIndex").value;
        if (!d.isNull() && d.method("ContainsKey", 1).invoke(i)) { d.method("Remove", 1).invoke(i); log("acessorio destravado"); } } catch (e) { log("acessorio", e); } } })); }
    // ---- vida igual nos dois: cada celular manda a vida dos seus bonecos; diferenca parada por 2,5 s e corrigida pelo dono. Morto em um lado e morto nos dois ----
    let vigia = 0;
    function conferirVidas() {
        const meu = ++vigia, vida = c => c.method("get_hitPoints").invoke(); let mandado = "", loc = "", rem = "", tl = 0, tr = 0;
        const passo = () => setTimeout(() => nativo(() => { try {
            if (meu !== vigia || !naSala()) return; const b = achar("BattleController")[0]; if (!b) { if (emBatalha) passo(); return; } if (b.field("_battleEnded").value) return; if (!b.field("_battleStarted").value) return passo();
            const eu = mestre() ? 0 : 1, m = lista(b.field("_playerParty").value), d = lista(b.field("_enemyParty").value), s = sala(), ag = Date.now(), vm = m.map(vida), vd = d.map(vida);
            const t = vm.join(",") + "|" + vd.map(v => v > 0 ? 1 : 0).join(""); if (t !== mandado) { mandado = t; s.method("SetCustomProperties", 3).invoke(tabela({ ["TT2V" + eu]: t }), NADA, NADA); }
            const r = lerProp(s, "TT2V" + (1 - eu)), l = vm.join() + "/" + vd.join(); if (l !== loc || b.method("get_waiting").invoke()) { loc = l; tl = ag; } if (r !== rem) { rem = r; tr = ag; }
            if (r && ag - tl > 2500 && ag - tr > 2500) {
                const [v, vivos] = r.split("|"), rv = v.split(",").map(Number); if (rv.length === d.length && vivos.length === m.length) {
                    d.forEach((c, i) => { if (vd[i] > 0 && rv[i] !== vd[i]) { log("vida acertada: dele", i, vd[i], "->", rv[i]); c.method("set_hitPoints", 1).invoke(rv[i]); } });
                    m.forEach((c, i) => { if (vm[i] > 0 && vivos[i] === "0" && ag - tl > 4000) { log("vida acertada: meu", i, vm[i], "-> 0 (ja morreu no outro celular)"); c.method("set_hitPoints", 1).invoke(0); } });
                }
            }
            passo(); } catch (e) { log("vidas", e); } }), 500); passo();
    }

    if (juntos && naSala() && emBatalha) conferirVidas();
    // ---- batata quente: quem criou a sala decide com quem ela esta e quando explode; o outro celular segue ----
    // lado: 0 comigo, 1 com o adversario, -1 no ar. Na rede: 0 = quem criou a sala
    const batata = () => T.memoria.batata = T.memoria.batata || { n: 0, m: 0, dono: null, dl: -1, desde: 0, dito: "" };
    const lugarBatata = l => batalha().field(l === 0 ? "playerActionMeter" : "enemyActionMeter").value.handle.add(0xa8).readPointer();
    function ladoBatata(g) { const p = g.field("hotPotato").value; if (!T.vivo(p)) return -1; const h = p.method("get_transform").invoke().method("get_parent").invoke().handle; return h.equals(lugarBatata(0)) ? 0 : h.equals(lugarBatata(1)) ? 1 : -1; }
    function levarBatata(g, l) { const t = g.field("hotPotato").value.method("get_transform").invoke(); t.method("SetParent", 2).invoke(Obj(lugarBatata(l)), false); t.method("set_localPosition").invoke(v3(0, 0, 0)); }
    const contarBatata = (g, l) => { const B = batata(), s = `${B.n},${B.dl},${l}`; if (s === B.dito) return; B.dito = s; const r = naSala() ? sala() : null; if (r) r.method("SetCustomProperties", 3).invoke(tabela({ TT2B: s }), NADA, NADA); };
    let sortearBatata = false;
    T.gancho("ChallengeModeManager", "<HotPotatoRoutine>b__66_0", 0, { entra() { sortearBatata = juntos; if (juntos) batata().m++; }, sai() { sortearBatata = false; } });
    { const s = C("UnityEngine.Random").method("Range", 2).overload("System.Single", "System.Single");   // com quem comeca: a mesma conta nos dois celulares
      T.ouvintes.push(Interceptor.attach(s.virtualAddress, { onLeave() { if (!sortearBatata) return; const r = naSala() ? sala() : null, x = parseInt(Checksum.compute("sha256", (r ? txt(r.method("get_Name").invoke()) : "cpu") + ":" + batata().m).slice(0, 4), 16) % 2 === 0; this.context.s0 = x === mestre() ? 0.1 : 0.9; } })); }
    { const mv = C("ChallengeModeManager").nested("<HotPotatoRoutine>d__66").method("MoveNext"); let olhei = 0, erros = 0;
      T.ouvintes.push(Interceptor.attach(mv.virtualAddress, { onEnter(a) { this.g = null; if (!juntos) return; try {
          const g = Obj(a[0]).field("<>4__this").value, f = g.field("currentPotatoTimer"), B = batata(); this.g = g; this.l = ladoBatata(g); this.t = f.value;
          if (mestre()) return; const ag = Date.now(); if (ag - olhei > 200) { olhei = ag; const v = T.memoria.fingirBatata || (naSala() ? lerProp(sala(), "TT2B") : null); if (v) B.dono = v.split(",").map(Number); }
          const D = B.dono; if (D && D[0] > B.n) { if (T.vivo(g.field("hotPotato").value)) { levarBatata(g, 1 - D[1]); this.l = 1 - D[1]; f.value = this.t = 0; } return; }
          if (this.t < 0.25) f.value = this.t = 0.25;   // so explode quando quem criou a sala mandar
          if (D && D[0] === B.n && D[2] >= 0 && this.l >= 0 && this.l !== 1 - D[2]) { if (!B.desde) B.desde = ag; else if (ag - B.desde > 1500) { log("batata acertada"); levarBatata(g, 1 - D[2]); B.desde = 0; } } else B.desde = 0;
      } catch (e) { if (erros++ < 5) log("batata", e); } }, onLeave() { const g = this.g; if (!g) return; try {
          const B = batata(), t = g.field("currentPotatoTimer").value; if (this.l >= 0 && t > this.t + 1) { B.n++; B.dl = this.l; log("batata explodiu:", this.l === 0 ? "comigo" : "com o adversario", B.n); }
          if (mestre()) contarBatata(g, ladoBatata(g)); } catch (e) { if (erros++ < 5) log("batata", e); } } })); }

    // =====================================================================================================
    //  INVENTARIO DE CHIPS (Modo Veterano): todos os chips com - e +, igual ao editor
    // =====================================================================================================
    const CLIN = 8, CALT = 54, CTOPO = 199; let ci = null;
    const CLASSES = { Cute: ["Fofura", "Cute"], DarkArts: ["Dark Arts", "Dark Arts"], Super: ["Super", "Super"], Tech: ["Tech", "Tech"], MartialArts: ["Artes Marciais", "Martial Arts"], Beast: ["Fera", "Beast"] };
    function lerChips() {
        const Lg = C("Language").method("Get", 2), t = k => { const x = k.isNull() ? null : Lg.invoke(k, S("ABILS,CHIPS,ACHVS,LDBS")); return !x || x.isNull() ? "" : x.content; }, qtd = new Map();
        for (const i of lista(bolsa())) { const u = uidChip(i.field("item").value); if (u) qtd.set(u, (qtd.get(u) || 0) + i.field("count").value); }
        const r = lista(bancoItens().field("_items").value).filter(d => T.vivo(d) && d.class.name === "ModChipDefinition").map(d => {
            const u = uidChip(d), novo = u === CHIP_NOVO; let desc = ""; try { const x = novo ? null : C("TTGParseHelper").method("GetModChipDescription", 1).invoke(d); desc = novo ? CHAVES_CHIP.TT2MOD_ANTISTUN_D() : x.isNull() ? "" : x.content; } catch (e) { }
            const cl = lista(d.field("_classRestrictions").value).map(c => { const n = String(c); return CLASSES[n] ? L(...CLASSES[n]) : n; });
            return { d, uid: u, nome: (novo ? CHAVES_CHIP.TT2MOD_ANTISTUN_N() : t(d.field("_itemNameKey").value)) || String(u), desc: (cl.length ? L("Só ", "Only ") + cl.join(", ") + ". " : "") + desc.replace(/\s+/g, " "), n: qtd.get(u) || 0, orig: qtd.get(u) || 0 };
        });
        for (const i of r) i.busca = semAcento(i.nome + " " + i.desc); return r.sort((a, b) => (b.uid === CHIP_NOVO) - (a.uid === CHIP_NOVO) || a.uid - b.uid);
    }
    const mudouChip = () => ci.itens.filter(i => i.n !== i.orig);
    function filtrarChips() { const b = semAcento(ci.busca); ci.vis = ci.itens.filter(i => (ci.aba === "todos" || (ci.aba === "tenho") === (i.orig > 0)) && (!b || i.busca.includes(b))); ci.pos = 0; ci.vel = 0; }
    function retratoChip(pai) {   // o mesmo retrato que o jogo usa, sem o toque dele
        const pf = C("UnityEngine.Resources").method("Load", 1).overload("System.String").invoke(S("Prefabs/GUI/ModChipGUI")); if (pf.isNull()) return null; let ori = null;
        for (const t of todos(trans(Obj(pf.handle)))) { const p = pega(goDe(t), C("ModChipSelectPortrait").type.object); if (p) { ori = p; break; } } if (!ori) return null;
        const g = copiar(goDe(ori)), t = trans(g); t.method("SetParent", 2).invoke(pai, false); lugar(g, 0, 0, 0); escala(g, 1); ligar(g, true); const p = pega(g, C("ModChipSelectPortrait").type.object);
        for (const f of todos(t)) { goDe(f).method("set_layer").invoke(5); for (const c of ["UnityEngine.Collider2D", "UnityEngine.Animator"]) { const x = pega(goDe(f), C(c).type.object); if (x) x.method("set_enabled").invoke(false); } }
        const b = p.field("bodyRenderer").value.method("get_bounds").invoke().method("get_size").invoke(), l = trans(goDe(p)).method("get_lossyScale").invoke(); ci.escChip = Math.max(b.field("x").value, b.field("y").value) / l.field("x").value; return { g, p };
    }
    function abrirChips() {
        const ps = achar("PauseScreen")[0]; if (!ps || janelas.length) return;
        const j = janela("TT2_Chips", 368, 690, L("Inventário de chips", "Mod chip inventory"), -440, () => { ci = null; animacoes.delete("chips"); }, trans(goDe(ps)).method("get_parent").invoke());
        ci = { j, itens: lerChips(), aba: "todos", busca: "", pos: 0, vel: 0, linhas: [], abas: {} }; filtrarChips();
        botaoUI(j.c, "Fechar", "vermelho", null, 158, 323, -30, 32, 30, sairChips, { icone: "menu_button_cancel", is: 0.42 });
        [["todos", "Todos", "All"], ["tenho", "Tenho", "Owned"], ["falta", "Não tenho", "Missing"]].forEach(([k, pt, en], i) => { const x = -113 + 113 * i; ci.abas[k] = [botaoUI(j.c, "Aba", "roxo", L(pt, en), x, 281, -30, 108, 30, () => { ci.aba = k; filtrarChips(); pintarChips(); }, { tam: 15 }).go, botaoUI(j.c, "AbaSel", "verde", L(pt, en), x, 281, -30, 108, 30, () => { }, { tam: 15 }).go]; });
        ci.tBusca = botaoUI(j.c, "Buscar", "azul", " ", -85, 246, -30, 166, 28, buscarChip, { tam: 14 }).texto; ci.tCont = texto(j.c, "Contagem", " ", 85, 246, -30, 160, 22, 14, 5, { cor: AMARELO });
        for (const [y, h] of [[266, 76], [-255, 56]]) sprite(j.c, "Tampa", "color_white", -2, y, -28, 344, h, 5, [0.2, 0.2, 0.2, 0.2], COR_FUNDO);
        for (let i = 0; i <= CLIN; i++) {
            const g = vazio(j.c, "Linha", -6, CTOPO - i * CALT, -3, 5), t = trans(g); ligar(g, false); sprite(t, "Fundo", "menu_squad_square", 0, 0, 0, 336, CALT - 4, 5, [0.12, 0.2, 0.12, 0.2], [0.8, 0.8, 1]); const l = { g };
            l.nome = texto(t, "Nome", " ", -32, 12, -2, 158, 20, 15, 5, { alinha: 513, min: 8 }); l.desc = texto(t, "Desc", " ", -32, -10, -2, 158, 25, 10, 5, { alinha: 513, quebra: true, min: 5, cor: [0.85, 0.88, 1] });
            const muda = v => { if (ci.arrastando) return; const it = ci.vis[ci.linhas[i].n]; if (!it) return; const n = Math.max(0, Math.min(99, it.n + v)); if (n === it.n) return som("erro"); it.n = n; pintarChips(true); };
            botaoUI(t, "Menos", "vermelho", "-", 72, 0, -3, 32, 32, () => muda(-1), { tam: 24 }); botaoUI(t, "Mais", "verde", "+", 146, 0, -3, 32, 32, () => muda(1), { tam: 24 });
            l.n_ = botaoUI(t, "Numero", "azul", " ", 109, 0, -3, 38, 32, () => { if (!ci.arrastando && ci.vis[ci.linhas[i].n]) digitarChip(ci.vis[ci.linhas[i].n]); }, { tam: 18 }).texto;
            ligar(g, true); try { l.ret = retratoChip(t); if (l.ret) { const k = 44 / (ci.escChip || 44); trans(l.ret.g).method("set_localScale").invoke(v3(k, k, k * 0.05)); lugar(l.ret.g, -141, 0, -4); } } catch (e) { log("retrato do chip", e); } ci.linhas.push(l);
        }
        ci.barra = sprite(j.c, "Barra", "color_white", 170, 28, -8, 6, 40, 5, [0.2, 0.2, 0.2, 0.2], AMARELO);
        ci.bDesc = botaoUI(j.c, "Descartar", "vermelho", L("Descartar", "Discard"), -85, -298, -30, 164, 40, () => { for (const i of ci.itens) i.n = i.orig; pintarChips(); }, { tam: 18 }).go;
        ci.tSalvar = botaoUI(j.c, "Salvar", "verde", " ", 85, -298, -30, 164, 40, salvarChips, { tam: 18 }).texto;
        texto(j.c, "Dica", L("Para equipar, vá na torre e abra o boneco.", "To equip, open the figure in the tower."), 0, -256, -31, 330, 18, 12, 5, { cor: [0.85, 0.88, 1] });
        naFrente(j); pintarChips(); animar("chips", rolarChips);
    }
    ACOES.TT2_Chips = () => abrirChips(); TEXTOS.TT2_Chips = ["Mod chip inventory", "Inventário de chips"];
    function sairChips() { const n = mudouChip().length; if (!n) return ci.j.fechar(); perguntarNaPausa(L("Sair sem salvar?", "Leave without saving?"), L(`Você mudou ${n} ${n === 1 ? "chip" : "chips"} e ainda não salvou.`, `You changed ${n} ${n === 1 ? "chip" : "chips"} and haven't saved.`), L("Sair", "Leave"), () => { if (ci) ci.j.fechar(); }); }
    function moverChips(tudo) {
        const NL = CLIN + 1, max = Math.max(0, ci.vis.length - CLIN); ci.pos = Math.max(0, Math.min(max, ci.pos)); const topo = Math.floor(ci.pos);
        for (let n = topo; n < topo + NL; n++) { const l = ci.linhas[n % NL], it = ci.vis[n]; if (tudo || l.n !== n) { l.n = n; ligar(l.g, !!it); if (it) { mudar(l.nome, it.nome); mudar(l.desc, it.desc); mudar(l.n_, String(it.n)); pintar(l.n_, it.n !== it.orig ? AMARELO : BRANCO); if (l.ret && l.de !== it.uid) { l.de = it.uid; try { l.ret.p.method("Init", 1).invoke(it.d); pintarChip(l.ret.p); } catch (e) { log("retrato", e); } } } } if (it) lugar(l.g, -6, CTOPO - (n - ci.pos) * CALT, -3); }
        const alt = CLIN * CALT - 4, tam = max ? Math.max(30, alt * CLIN / ci.vis.length) : alt, meio = CTOPO + CALT / 2 - CLIN * CALT / 2; if (tudo) pega(ci.barra, C("tk2dSlicedSprite").type.object).method("set_dimensions").invoke(v2(6, tam)); lugar(ci.barra, 170, meio + alt / 2 - tam / 2 - (max ? (alt - tam) * ci.pos / max : 0), -8);
    }
    function pintarChips() {
        if (!ci) return; const n = mudouChip().length; for (const k in ci.abas) { ligar(ci.abas[k][0], k !== ci.aba); ligar(ci.abas[k][1], k === ci.aba); }
        mudar(ci.tBusca, ci.busca ? `"${ci.busca}"` : L("Buscar...", "Search...")); mudar(ci.tCont, `${ci.itens.reduce((a, i) => a + i.n, 0)} ${L("chips no total", "chips in total")}`); moverChips(true); ligar(ci.bDesc, n > 0); mudar(ci.tSalvar, n ? `${L("Salvar", "Save")} (${n})` : L("Salvar", "Save"));
    }
    function rolarChips() {   // arrastar a lista, com deslize
        if (!ci) return false; if (janelas[janelas.length - 1] !== ci.j || T.memoria.teclado) { ci.dedo = null; return true; } const I = C("UnityEngine.Input"), agora = Date.now(), dt = Math.min(0.05, (agora - (ci.quando || agora)) / 1000); ci.quando = agora;
        if (!I.method("GetMouseButton", 1).invoke(0)) { if (ci.dedo) { if (agora - ci.dedo.mexeu > 90) ci.vel = 0; ci.dedo = null; const eu = ci; setTimeout(() => { eu.arrastando = false; }, 120); } if (Math.abs(ci.vel) > 0.15) { const a = ci.pos; ci.pos += ci.vel * dt; ci.vel *= Math.exp(-3.2 * dt); moverChips(false); if (ci.pos === a) ci.vel = 0; } else ci.vel = 0; return true; }
        const p = I.method("get_mousePosition", 0).invoke(), y = (p.field("y").value - C("UnityEngine.Screen").method("get_height", 0).invoke() / 2) * porPixel() / ci.j.cabe;
        if (!ci.dedo) { ci.dedo = { y, ult: y, pos: ci.pos, lista: y < 228 && y > -228, mexeu: agora }; if (Math.abs(ci.vel) > 1) ci.arrastando = true; ci.vel = 0; return true; } if (!ci.dedo.lista) return true;
        const d = y - ci.dedo.y; if (Math.abs(d) > 8) ci.arrastando = true; if (!ci.arrastando) return true; if (y !== ci.dedo.ult) { if (dt > 0) ci.vel = ci.vel * 0.4 + (y - ci.dedo.ult) / CALT / dt * 0.6; ci.dedo.ult = y; ci.dedo.mexeu = agora; } ci.pos = ci.dedo.pos + d / CALT; moverChips(false); return true;
    }
    function tecladoChip(ini, tipo, dica, fim) {
        if (T.memoria.teclado) return; const k = T.memoria.teclado = C("UnityEngine.TouchScreenKeyboard").method("Open", 8).invoke(S(ini), tipo, false, false, false, false, S(dica), 40); let ref = null; try { ref = k.ref(false); } catch (e) { }
        animar("tecladoChip", () => { const n = inteiro(k.method("get_status").invoke()); if (n === 0) return true; T.memoria.teclado = null; if (n !== 2 && ci) fim(k.method("get_text").invoke().content.trim()); if (ref) try { ref.free(); } catch (e) { } return false; });
    }
    const buscarChip = () => tecladoChip(ci.busca, 0, L("Buscar chip", "Search chip"), s => { ci.busca = s; filtrarChips(); pintarChips(); });
    const digitarChip = it => tecladoChip(String(it.n), 4, L("Quantidade (0 a 99)", "Amount (0 to 99)"), s => { const n = parseInt(s.replace(/\D/g, ""), 10); if (n >= 0) it.n = Math.min(99, n); pintarChips(); });
    function salvarChips() {
        const m = mudouChip(); if (!m.length) return som("erro"); const j = jogador();
        for (const i of m) { const mt = j.method(i.n > i.orig ? "AddItem" : "RemoveItem", 2).overload("ItemDefinition", "System.Int32"); for (let k = Math.abs(i.n - i.orig); k > 0; k--) mt.invoke(i.d, 1); log("chip", i.nome, i.orig, "->", i.n); i.orig = i.n; }
        salvarSemChip(); SU().method("Save", 0).invoke(); som("clique"); pintarChips(); mudar(ci.tSalvar, L("Salvo!", "Saved!"));
    }

    // =====================================================================================================
    //  SALAS DO MOD: lista de salas abertas e sala com codigo. Tudo no servidor de BATALHA; nao gasta vaga do servidor de amigos
    // =====================================================================================================
    // Nome da sala: "TT2S-1234". A regra vai na propriedade TT2E; o jogo original nao ve estas salas (ficam no saguao "TT2MOD").
    const SALA = /^TT2S-(\d{4})$/, REGIOES = ["sa", "us", "eu", "asia", "jp", "au", "usw", "cae", "in", "kr"];   // codigo de 5 numeros: o primeiro diz a regiao
    const NOMES_REG = [["", "Automática", "Automatic"], ["sa", "América do Sul", "South America"], ["us", "Estados Unidos", "United States"], ["eu", "Europa", "Europe"], ["asia", "Ásia", "Asia"]];
    const nomeReg = r => { const x = NOMES_REG.find(n => n[0] === r); return x ? L(x[1], x[2]) : String(r).toUpperCase(); };
    const regEscolhida = () => (NOMES_REG[PP.method("GetInt", 2).invoke(S("TT2MOD_REGIAO"), 0)] || NOMES_REG[0])[0];
    const rede2 = () => C("TT2NetManager").method("get_Instance").invoke(), dorme = ms => new Promise(r => setTimeout(r, ms));
    const naTela = f => new Promise((ok, no) => nativo(() => { try { ok(f()); } catch (e) { no(e); } }));
    const estadoRede = () => { const m = rede2(); const st = String(foto.method("get_NetworkClientState", 0).invoke()); return { st, con: !!foto.method("get_IsConnected").invoke(), pronto: !!foto.method("get_IsConnectedAndReady").invoke(), sala: naSala(), lobby: !!foto.method("get_InLobby").invoke(), reg: (txt(m.method("get_CurrentRegion").invoke()) || "").split("/")[0] }; };
    const salaDoMod = () => { try { const r = naSala() ? sala() : null; return r && SALA.test(txt(r.method("get_Name").invoke())) ? r : null; } catch (e) { return null; } };
    const dados = () => jogador().method("get_pvpData").invoke();
    let ts = null, vezSala = 0;   // ts = janela aberta; vezSala muda quando a pessoa desiste, e o que estava em andamento para
    const salas = new Map();
    class Desistiu extends Error { }
    async function ligarRede(reg, vez) {   // conecta no servidor de batalha, na regiao pedida ("" = a melhor)
        const ini = Date.now(); let pediu = 0;
        while (Date.now() - ini < 25000) {
            if (vez !== vezSala) throw new Desistiu(); const s = await naTela(estadoRede), ag = Date.now();
            if (s.pronto && !s.sala && (!reg || s.reg === reg) && /^(ConnectedToMaster|ConnectedToMasterServer|JoinedLobby)$/.test(s.st)) return s.reg;   // no meio de entrar ou sair do saguao o servidor recusa
            if (ag - pediu > 3000) {
                if (s.sala) { pediu = ag; await naTela(() => rede2().method("LeaveRoom").invoke()); }
                else if (s.pronto && reg && s.reg !== reg) { pediu = ag; await naTela(() => rede2().method("Disconnect").invoke()); }
                else if (!s.con) { pediu = ag; await naTela(() => { const d = dados(); foto.method("set_NickName", 1).invoke(d.method("get_PlayerName").invoke()); rede2().method("Connect", 2).invoke(d.field("playerID").value, S(reg || "")); }); }
            }
            await dorme(300);
        }
        throw new Error("sem rede");
    }
    const saguao = () => { if (T.vivoObj(T.memoria.saguao)) return T.memoria.saguao; const l = C("Photon.Realtime.TypedLobby").alloc(); l.method(".ctor", 0).invoke(); l.field("Name").value = S("TT2MOD"); T.memoria.raizSaguao = l.ref(true); return T.memoria.saguao = l; };
    async function abrirLista(vez) {   // entra no saguao do mod; o servidor manda a lista toda e depois so o que mudar
        await ligarRede(regEscolhida(), vez); if (await naTela(() => estadoRede().lobby)) { await naTela(() => foto.method("LeaveLobby", 0).invoke()); for (let i = 0; i < 15 && await naTela(() => estadoRede().lobby || !estadoRede().pronto); i++) await dorme(200); }
        if (vez !== vezSala) throw new Desistiu(); await naTela(() => { salas.clear(); foto.method("set_NickName", 1).invoke(dados().method("get_PlayerName").invoke()); foto.method("JoinLobby", 1).invoke(saguao()); });
    }
    T.gancho("TT2NetManager", "OnRoomListUpdate", 1, { entra(a) {
        for (const r of lista(Obj(a[1]))) { const n = txt(r.method("get_Name").invoke()); if (!SALA.test(n || "")) continue;
            if (r.field("RemovedFromList").value || !r.method("get_IsOpen").invoke() || r.method("get_PlayerCount").invoke() > 1) { salas.delete(n); continue; }
            const p = k => lerProp(r, k) || ""; salas.set(n, { n, nome: p("TT2N") || "?", foto: p("TT2P"), nivel: p("TT2L"), rating: p("TT2R0"), vale: p("TT2G") === "1", e: lerRegra(p("TT2E")) || { modo: "normal" } }); }
        if (ts) { ts.chegou = Date.now(); nativo(pintarSalas); }
    } });
    // o jogo monta a sala como a de amigo; aqui ela ganha a regra, os dados da lista e o saguao do mod
    T.gancho("Photon.Pun.PhotonNetwork", "CreateRoom", 4, { entra(a) {
        const n = T.memoria.salaNova; T.memoria.salaNova = null; if (!n) return; const o = Obj(a[1]), h = o.field("CustomRoomProperties").value, ks = Object.keys(n.props);
        for (const k of ks) h.method("set_Item", 2).invoke(S(k), S(n.props[k])); const v = Il2Cpp.array(Il2Cpp.corlib.class("System.String"), ks.length); ks.forEach((k, i) => v.set(i, S(k)));
        o.field("CustomRoomPropertiesForLobby").value = v; o.method("set_IsVisible", 1).invoke(n.aberta); a[2] = saguao().handle; a[3] = NADA;   // a[3]: vaga reservada para um amigo
    } });
    // o jogo decide se vale rating pela sala ser visivel ou nao. Nas do mod quem decide e quem criou (TT2G); comecou, fecha para mais ninguem entrar
    T.gancho("LegionOfDoomController", "BeginBattle", 1, { entra() { this.r = salaDoMod(); if (this.r) { const v = lerProp(this.r, "TT2G") === "1"; this.r.handle.add(0x39).writeU8(v ? 1 : 0); log("sala do mod: vale rating", v); } }, sai() { if (!this.r || !foto.method("get_IsMasterClient", 0).invoke()) return; const r = this.r; r.handle.add(0x39).writeU8(1); r.method("set_IsVisible", 1).invoke(false); r.method("set_IsOpen", 1).invoke(false); } });
    T.gancho("LoadingScreenCover", "LoadScene", 5, { entra() { if (ts) { ts.foi = true; nativo(() => { if (ts) ts.j.fechar(); }); } } });

    function barraNivel(v) { try { const l = achar("LegionOfDoomController")[0], b = l && l.field("rankUpBar").value; if (b && T.vivo(b)) ligar(goDe(b), v); } catch (e) { log("barra de nivel", e); } }   // a barra do nivel aparece por cima da janela
    function janelaSalas(n, h, titulo) {   // troca de tela dentro das salas sem sair da rede
        const velha = ts; if (velha) { velha.troca = true; velha.j.fechar(); }
        const j = janela(n, 356, h, titulo, -330, () => { const eu = ts; animacoes.delete("salas"); ts = null; if (eu && !eu.troca) barraNivel(true); if (eu && !eu.troca && !eu.foi) largarSala(); }); barraNivel(false); ts = { j, topo: 0, linhas: null, filtro: velha ? velha.filtro : 0 };
        botaoUI(j.c, "Fechar", "vermelho", null, 153, h / 2 - 21, -6, 34, 32, () => j.voltar ? j.voltar() : j.fechar(), { icone: "menu_button_cancel", is: 0.45 }); return ts;
    }
    function largarSala() { vezSala++; try { const s = estadoRede(); if (salaDoMod()) rede2().method("LeaveRoom").invoke(); else if (s.lobby) foto.method("LeaveLobby", 0).invoke(); } catch (e) { log("largar sala", e); } }
    const dizer = (s, c) => { if (ts && T.vivo(ts.status)) { if (ts.recado) { if (Date.now() < ts.recado.ate) { s = ts.recado.s; c = [1, 0.5, 0.45]; } else ts.recado = null; } mudar(ts.status, s); pintar(ts.status, c || BRANCO); } };
    function erroSala(e, oque) { if (e instanceof Desistiu) return; log("salas:", oque, e); nativo(() => { if (!ts) return; ts.ocupado = false; som("erro"); dizer(e.message === "sem rede" ? L("Não consegui conectar. Confira a internet.", "Couldn't connect. Check your internet.") : e.message, [1, 0.5, 0.45]); }); }

    function abrirSalas(recado) {
        if (janelas.length && !ts) return; if (!lista(jogador().method("get_activeParty").invoke()).length) return aviso(L("Ops!", "Oops!"), L("Monte seu time na torre primeiro.", "Build your team in the tower first."));
        T.memoria.convidando = null; T.memoria.minhaSala = null; const w = janelaSalas("TT2_Salas", 560, L("Salas do mod", "Mod rooms")), c = w.j.c; w.lista = true;
        botaoUI(c, "Criar", "verde", L("Criar sala", "Create room"), -84, 210, -4, 160, 40, () => { if (!ts.ocupado) escolherSala(); }, { tam: 19 });
        botaoUI(c, "Codigo", "roxo", L("Tenho um código", "I have a code"), 84, 210, -4, 160, 40, () => { if (!ts.ocupado) digitarCodigo(); }, { tam: 17 });
        w.tFiltro = botaoUI(c, "Filtro", "azul", " ", -84, 168, -4, 160, 30, () => { if (!ts.arrastando) abrirFiltro(); }, { tam: 15, min: 7, dx: -8, fundo: "choosename_box", bordaLg: [0.12, 0.3, 0.32, 0.3] }).texto;
        botaoUI(c, "Atualizar", "amarelo", L("Atualizar", "Refresh"), 84, 168, -4, 160, 30, () => { if (ts.ocupado || Date.now() - (ts.pediu || 0) < 2000) return som("erro"); atualizarSalas(); }, { tam: 17 });
        w.vazia = texto(c, "Vazia", " ", 0, 10, -4, 290, 80, 17, 5, { quebra: true, min: 9 }); w.status = texto(c, "Status", " ", 0, -162, -4, 320, 24, 14, 5, { min: 8 });
        botaoUI(c, "Recentes", "amarelo", L("Batalhas recentes", "Recent battles"), 84, -194, -4, 160, 30, () => { if (!ts.ocupado) abrirRecentes(); }, { tam: 14, min: 8 });
        botaoUI(c, "Regiao", "azul", L("Região: ", "Region: ") + nomeReg(regEscolhida()), -84, -194, -4, 160, 30, () => { if (!ts.ocupado) escolherRegiao(); }, { tam: 14, min: 8 });
        botaoUI(c, "Relatorio", "roxo", L("Enviar relatório do teste", "Send test report"), 0, -238, -4, 230, 30, enviarRelatorio, { tam: 15 });
        if (recado) w.recado = { s: recado, ate: Date.now() + 5000 }; pintarSalas(); animar("salas", rolarSalas); atualizarSalas();
    }
    const nomeFiltro = f => f === 0 ? L("Todos", "All") : f === -1 ? "Normal" : f === 99 ? L("Aleatório", "Random") : f === 98 ? CLASSICO.nome : MODIF.find(m => m.tipo === f - 1).nome;
    function fecharFiltro() { if (ts && ts.drop) { const d = ts.drop; ts.drop = null; ligar(d, false); destruir(d); } }
    function abrirFiltro() {   // lista com todos os modos: toca uma vez e escolhe
        if (ts.drop) return fecharFiltro(); const fs = [0, -1, 99, 98, ...MODIF.filter(m => m.pronto).map(m => m.tipo + 1)], n = Math.ceil(fs.length / 2), alt = n * 36 + 14, topo = 150;
        const g = ts.drop = vazio(ts.j.c, "ListaModos", 0, 0, -30, 5), t = trans(g), fora = vazio(t, "Fora", 0, 0, 1, 5); ligar(fora, false); area(fora, 1400, 1400, fecharFiltro, true); ligar(fora, true);
        sprite(t, "Escuro", "color_white", 0, topo - alt / 2, -1, 334, alt, 5, [0.2, 0.2, 0.2, 0.2], [0.03, 0.09, 0.07, 1]); sprite(t, "Fundo", "multiplayermenu_friendslist_backing", 0, topo - alt / 2, -2, 340, alt + 4, 5, [0.05, 0.18, 0.05, 0.18]);
        fs.forEach((f, i) => { const q = [...salas.values()].filter(s => passaModo(s, f)).length, x = i % 2 ? 83 : -83, y = topo - 25 - Math.floor(i / 2) * 36, ic = f > 0 && f < 90, b = botaoUI(t, "Modo", f === ts.filtro ? "amarelo" : f === 98 ? "rosa" : "verde", nomeFiltro(f) + (q ? " (" + q + ")" : ""), x, y, -4, 160, 32, () => { ts.filtro = f; ts.topo = 0; fecharFiltro(); pintarSalas(); }, { tam: 14, min: 7, dx: ic ? 12 : 0 }); if (ic) icone(trans(b.go), f - 1, -64, 0, -3, 24); });
    }
    function atualizarSalas() {
        if (!ts || !ts.lista) return; const vez = ++vezSala; ts.pediu = Date.now(); ts.chegou = 0; dizer(L("Procurando salas...", "Looking for rooms...")); salas.clear(); pintarSalas();
        abrirLista(vez).then(async () => { for (let i = 0; i < 25 && vez === vezSala && ts && !ts.chegou; i++) await dorme(200); nativo(() => { if (ts && ts.lista && vez === vezSala) { ts.chegou = ts.chegou || Date.now(); pintarSalas(); } }); }).catch(e => erroSala(e, "lista"));
    }
    const passaFiltro = s => passaModo(s, ts.filtro), passaModo = (s, f) => { return f === 0 || (f === -1 ? s.e.modo === "normal" : f === 99 ? s.e.modo === "roleta" : f === 98 ? s.e.modo === "classico" : s.e.modo === "fixo" && s.e.m.tipo === f - 1); };
    const SL = 4, SALT = 72;
    function retrato(pai, nomeFoto, x, y, z, tam) {
        try { const lod = achar("LegionOfDoomController")[0], col = lod.field("rankUpBar").value.field("portrait").value.method("get_Collection").invoke(); if (!nomeFoto || col.method("GetSpriteIdByName", 2).invoke(S(nomeFoto), -1) < 0) return;
            const go = vazio(pai, "Foto", x, y, z, 5); ligar(go, false); const sp = por(go, "tk2dSprite"); sp.method("SetSprite", 2).overload("tk2dSpriteCollectionData", "System.String").invoke(col, S(nomeFoto)); ligar(go, true);
            const t = sp.method("GetUntrimmedBounds").invoke().method("get_size").invoke(), m = Math.max(t.field("x").value, t.field("y").value); if (m > 0) escala(go, tam / m); } catch (e) { log("foto da sala", e); }
    }
    function pintarSalas() {
        if (!ts || !ts.lista) return; if (T.vivo(ts.linhas)) { ligar(ts.linhas, false); destruir(ts.linhas); } const todas = [...salas.values()], vs = todas.filter(passaFiltro), max = Math.max(0, vs.length - SL); ts.topo = Math.max(0, Math.min(max, ts.topo));
        const g = ts.linhas = vazio(ts.j.c, "Linhas", 0, 0, -2, 5), t = trans(g), f = ts.filtro; mudar(ts.tFiltro, L("Modo: ", "Mode: ") + nomeFiltro(f));
        mudar(ts.vazia, vs.length || !ts.chegou ? " " : todas.length ? L("Nenhuma sala desse modo agora.", "No rooms for this mode right now.") : L("Nenhuma sala aberta agora.\nCrie a sua e espere alguém entrar!", "No open rooms right now.\nCreate yours and wait for someone to join!"));
        if (ts.chegou && !ts.ocupado) dizer(vs.length === 1 ? L("1 sala aberta", "1 open room") : vs.length + L(" salas abertas", " open rooms"), AMARELO);
        vs.slice(ts.topo, ts.topo + SL).forEach((s, i) => {
            const y = 112 - i * SALT, l = vazio(t, "Sala", -4, y, 0, 5), lt = trans(l); sprite(lt, "Fundo", "multiplayermenu_friendslist_backing", 0, 0, 0, 324, SALT - 5, 5, [0.05, 0.18, 0.05, 0.18]); retrato(lt, s.foto, -132, 0, -2, 50);
            texto(lt, "Nome", s.nome, -24, 20, -2, 152, 22, 17, 5, { alinha: 513, min: 8 }); texto(lt, "Dados", L("Nível ", "Level ") + s.nivel + L(", rating ", ", rating ") + s.rating + (s.vale ? L(" - VALENDO", " - RANKED") : ""), -24, 1, -2, 152, 17, 12, 5, { alinha: 513, min: 7, cor: [0.85, 0.88, 1] });
            if (s.e.modo === "fixo") icone(lt, s.e.m.tipo, -91, -18, -3, 20); texto(lt, "Modo", s.e.modo === "normal" ? "Normal" : s.e.modo === "roleta" ? L("Aleatório", "Random") : s.e.m.nome, s.e.modo === "fixo" ? -12 : -24, -18, -2, s.e.modo === "fixo" ? 130 : 152, 18, 13, 5, { alinha: 513, min: 7, cor: AMARELO });
            botaoUI(lt, "Entrar", "verde", L("Entrar", "Join"), 112, 0, -3, 84, 38, () => { if (ts && !ts.arrastando && !ts.ocupado) entrarNaSala(s.n, regEscolhida()); }, { tam: 18 });
        });
        if (max) { const alt = SL * SALT - 6, tam = Math.max(30, alt * SL / vs.length), y0 = 112 + SALT / 2 - 3; sprite(t, "Trilho", "color_white", 167, y0 - alt / 2, 0, 4, alt, 5, [0.2, 0.2, 0.2, 0.2], [0, 0, 0, 0.45]); sprite(t, "Barra", "color_white", 167, y0 - tam / 2 - (alt - tam) * ts.topo / max, -1, 4, tam, 5, [0.2, 0.2, 0.2, 0.2], AMARELO); }
    }
    function rolarSalas() {
        if (!ts || !ts.lista) return false; if (janelas[janelas.length - 1] !== ts.j || ts.drop) { ts.dedo = null; return true; } const I = C("UnityEngine.Input");
        if (!I.method("GetMouseButton", 1).invoke(0)) { if (ts.dedo) { ts.dedo = null; const eu = ts; setTimeout(() => { eu.arrastando = false; }, 120); } return true; }
        const y = I.method("get_mousePosition", 0).invoke().field("y").value * porPixel() / ts.j.cabe; if (!ts.dedo) { ts.dedo = { y, topo: ts.topo }; return true; }
        const d = y - ts.dedo.y; if (Math.abs(d) > 12) ts.arrastando = true; if (ts.arrastando) { const v = Math.max(0, Math.min(Math.max(0, [...salas.values()].filter(passaFiltro).length - SL), ts.dedo.topo + Math.round(d / (SALT * 0.8)))); if (v !== ts.topo) { ts.topo = v; pintarSalas(); } } return true;
    }
    function escolherRegiao() {
        const w = janelaSalas("TT2_Regiao", 340, L("Região", "Region")), c = w.j.c, at = regEscolhida(); w.j.voltar = abrirSalas;
        texto(c, "Dica", L("Você só vê as salas da sua região. Quanto mais longe, mais atraso na batalha.", "You only see rooms in your region. The farther away, the more lag."), 0, 112, -4, 310, 34, 13, 5, { quebra: true, min: 8 });
        NOMES_REG.forEach((r, i) => botaoUI(c, "Reg", r[0] === at ? "verde" : "roxo", L(r[1], r[2]), 0, 74 - i * 40, -4, 240, 34, () => { PP.method("SetInt", 2).invoke(S("TT2MOD_REGIAO"), i); PP.method("Save", 0).invoke(); abrirSalas(); }, { tam: 17 }));
    }
    // ---- criar ----
    const podeValer = () => lista(jogador().method("get_activeParty").invoke()).filter(c => c.method("get_level").invoke() >= 5).length >= 3;   // regra do jogo: batalha de rating so aceita boneco de nivel 5 para cima
    const SO_NIVEL5 = () => L("Para valer rating o jogo pede 3 bonecos de nível 5 ou mais no time.", "Ranked battles need 3 figures at level 5 or higher on your team.");
    function escolherSala() {
        const w = ts; w.troca = true; w.j.fechar(); ts = null; const antes = janelas.length;
        escolherModo(L("quem entrar", "whoever joins"), e => { const q = janelaSalas("TT2_Quem", 330, L("Quem pode entrar?", "Who can join?")), c = q.j.c; q.j.voltar = abrirSalas;
            let vale = false; const op = (y, est, tit, sub, aberta) => { botaoUI(c, "Opcao", est, tit, 0, y, -4, 280, 40, () => criarSala(e, aberta, aberta && vale), { tam: 19 }); texto(c, "Sub", sub, 0, y - 29, -4, 300, 17, 12, 5, { cor: [0.85, 0.88, 1], min: 8 }); };
            const mk = caixaMarcar(c, "Valer", L("Vale rating (só para sala aberta)", "Ranked (open rooms only)"), 0, -78, 280, () => { if (!vale && !podeValer()) { som("erro"); mudar(rodape, SO_NIVEL5()); return; } vale = !vale; som("clique"); ligar(mk, vale); }); ligar(mk, false); const rodape = texto(c, "Rodape", " ", 0, -122, -4, 310, 34, 13, 5, { quebra: true, min: 8, cor: [1, 0.6, 0.5] });
            op(96, "verde", L("Todo mundo", "Everyone"), L("A sala aparece na lista", "The room shows up on the list"), true); op(20, "roxo", L("Só com código", "Only with a code"), L("Não aparece na lista. Você passa o código para o amigo", "Not on the list. You give the code to your friend"), false); });
        if (janelas.length === antes) return; const volta = () => setTimeout(() => nativo(() => { if (ts || cena() !== "LegionOfDoomMode") return; if (janelas.some(x => x.escolha)) return volta(); abrirSalas(); }), 300); volta();   // fechou sem escolher: volta para a lista
    }
    function telaEspera(e, linha) {
        const w = janelaSalas("TT2_Espera", 330, L("Sua sala", "Your room")), c = w.j.c; w.j.voltar = () => { w.j.voltar = null; abrirSalas(); }; w.ocupado = true;
        w.modo = texto(c, "Modo", nomeModo(e), 0, 106, -4, 310, 24, 18, 5, { min: 9 }); w.rot = texto(c, "Rotulo", " ", 0, 74, -4, 300, 18, 14, 5, { cor: [0.85, 0.88, 1] }); w.cod = texto(c, "Codigo", " ", 0, 36, -4, 300, 56, 50, 5, { cor: AMARELO });
        w.status = texto(c, "Status", linha, 0, -20, -4, 310, 40, 17, 5, { quebra: true, min: 9 }); botaoUI(c, "Cancelar", "vermelho", L("Cancelar", "Cancel"), 0, -74, -4, 170, 38, () => { if (w.j.voltar) w.j.voltar(); }, { tam: 18 }); return w;
    }
    async function dentroDaSala(vez, limite) { let fora = 0; for (const ini = Date.now(); Date.now() - ini < limite;) { await dorme(250); if (vez !== vezSala) throw new Desistiu(); const s = await naTela(estadoRede); if (s.sala) return true; if (s.pronto && ++fora > 8 || !s.con && ++fora > 12) return false; } return false; }
    function criarSala(e, aberta, vale, fixo) {   // fixo: numero combinado antes (revanche)
        const w = telaEspera(e, L("Criando a sala...", "Creating the room...")), vez = ++vezSala; (async () => {
            const reg = await ligarRede(aberta ? regEscolhida() : "", vez); let cod = null;
            for (let i = 0; i < 4 && !cod; i++) {
                const c = fixo && i < 2 ? fixo : String(Math.floor(Math.random() * 10000)).padStart(4, "0");
                await naTela(() => { const d = dados(); marcarMod(); foto.method("set_NickName", 1).invoke(d.method("get_PlayerName").invoke());
                    T.memoria.salaNova = { aberta, props: { TT2E: etiqueta(e), TT2N: txt(d.method("get_PlayerName").invoke()) || "", TT2P: txt(d.method("get_PortraitSpriteName").invoke()) || "", TT2L: String(d.field("level").value), TT2R0: String(d.field("skillRating").value), TT2G: vale ? "1" : "0" } };
                    rede2().method("CreateRoomForFriendBattle", 2).invoke(S("TT2S"), S("TT2S-" + c)); T.memoria.salaNova = null; T.memoria.minhaSala = null; });
                if (await dentroDaSala(vez, 7000)) cod = c; else { log("sala nao criada, tentativa", i + 1, (await naTela(estadoRede)).st); await ligarRede(aberta ? regEscolhida() : "", vez); }
            }
            if (!cod) throw new Error(L("Não consegui criar a sala. Tente de novo.", "Couldn't create the room. Try again."));
            const ri = REGIOES.indexOf(reg); log("sala criada:", cod, reg, aberta ? "aberta" : "codigo", nomeModo(e));
            nativo(() => { if (ts !== w) return; if (ri >= 0) { mudar(w.rot, L("Código da sala", "Room code")); mudar(w.cod, ri + cod); } dizer(aberta ? L("Sua sala está na lista. Esperando alguém entrar...", "Your room is on the list. Waiting for someone to join...") : L("Passe o código para o seu amigo. Esperando ele entrar...", "Give the code to your friend. Waiting for them to join...")); });
            await vigiarSala(vez, w);
        })().catch(x => erroSala(x, "criar"));
    }
    async function vigiarSala(vez, w) {   // os dois lados: espera a batalha comecar; avisa se cair ou se o outro sair
        let dois = 0, so = 0; for (;;) {
            await dorme(500); if (vez !== vezSala || ts !== w || w.foi) return; const s = await naTela(() => { const r = salaDoMod(); return r ? { n: r.method("get_PlayerCount").invoke(), q: outroJogador() ? txt(outroJogador().method("get_NickName").invoke()) : "" } : null; });
            if (!s) throw new Error(L("A sala caiu. Volte e crie outra.", "The room was lost. Go back and create another."));
            if (s.n > 1) { so = 0; if (!dois) { dois = Date.now(); nativo(() => { if (ts === w) { som("clique"); dizer((s.q || L("Alguém", "Someone")) + L(" entrou! Preparando a batalha...", " joined! Getting the battle ready..."), VERDE); } }); } if (Date.now() - dois > 25000) throw new Error(L("A batalha não começou. Tente de novo.", "The battle didn't start. Try again.")); }
            else if (dois || w.entrei) { if (!so) so = Date.now(); if (Date.now() - so > 2500) { if (w.entrei) throw new Error(L("Quem criou a sala saiu.", "The host left the room.")); dois = 0; nativo(() => { if (ts === w) dizer(L("A pessoa saiu. Esperando outra entrar...", "They left. Waiting for someone else...")); }); } }
        }
    }
    // ---- entrar ----
    function entrarNaSala(n, reg, tentativas = 1) {
        const s = salas.get(n); if (s && s.vale && !podeValer()) { som("erro"); return abrirSalas(SO_NIVEL5()); }
        const w = telaEspera(s ? s.e : { modo: "normal" }, L("Entrando na sala...", "Joining the room...")), vez = ++vezSala; w.entrei = true; mudar(w.modo, s ? L("Sala de ", "Room by ") + s.nome + ": " + nomeModo(s.e) : L("Sala com código", "Room with code")); (async () => {
            let entrou = false; for (let k = 0; k < tentativas && !entrou; k++) { if (k) await dorme(1500);
                await ligarRede(reg, vez); await naTela(() => { marcarMod(); foto.method("set_NickName", 1).invoke(dados().method("get_PlayerName").invoke()); rede2().method("JoinRoom", 1).invoke(S(n)); });
                entrou = await dentroDaSala(vez, 9000); }
            if (!entrou) { salas.delete(n); return nativo(() => { if (ts !== w) return; som("erro"); w.j.voltar = null; abrirSalas(L("Essa sala não está mais disponível.", "That room is no longer available.")); }); }
            log("entrei na sala", n); nativo(() => { if (ts === w) dizer(L("Você entrou! Preparando a batalha...", "You're in! Getting the battle ready..."), VERDE); }); await vigiarSala(vez, w);
        })().catch(x => erroSala(x, "entrar"));
    }
    function digitarCodigo() { digitar("", L("Código da sala", "Room code"), s => { const c = s.replace(/\D/g, ""); if (!ts || !ts.lista || !c) return; if (c.length !== 5) { som("erro"); return dizer(L("O código tem 5 números.", "The code has 5 numbers."), [1, 0.5, 0.45]); } entrarNaSala("TT2S-" + c.slice(1), REGIOES[Number(c[0])]); }, 4); }

    // =====================================================================================================
    //  DEPOIS DA BATALHA: historico, revanche e amizade. Os dois se encontram numa sala escondida "TT2V-<sala da batalha>" e conversam pelas propriedades
    // =====================================================================================================
    // TT2I codigo de amizade, TT2V quer revanche, TT2A quer amizade, TT2X numero da sala nova (quem entrou primeiro na sala escondida cria)
    const HIST = "TT2MOD_HISTORICO", HIST_MAX = 30;
    const lerHist = () => { try { const s = SU().method("GetString", 1).invoke(S(HIST)), v = JSON.parse(s.isNull() ? "[]" : s.content); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
    const gravarHist = v => { SU().method("SetString", 3).invoke(S(HIST), S(JSON.stringify(v.slice(0, HIST_MAX))), true); };
    const ehAmigo = id => { try { return !!id && !!dados().method("HasFriend", 1).invoke(S(id)); } catch (e) { return false; } };
    T.gancho("LegionOfDoomController", "BeginBattle", 1, { entra(a) { try {
        const o = Obj(a[1]), r = sala(), d = dados(), n = r ? txt(r.method("get_Name").invoke()) : "", q = outroJogador(), e = r ? lerRegra(n) || lerRegra(lerProp(r, "TT2E")) : null;
        T.memoria.luta = { t: Date.now(), n: txt(o.method("get_PlayerName").invoke()) || (q && txt(q.method("get_NickName").invoke())) || "?", f: txt(o.method("get_PortraitSpriteName").invoke()) || "", nv: o.method("get_Rank").invoke(), r: o.method("get_SkillRating").invoke(), id: (q && lerProp(q, "TT2I")) || "",
            mod: temMod(), sala: n, reg: estadoRede().reg, e: e || { modo: "normal" }, doMod: SALA.test(n), vale: SALA.test(n) ? lerProp(r, "TT2G") === "1" : !!r.method("get_IsVisible").invoke(), meuR: d.field("skillRating").value, meuNv: d.field("level").value, meuXP: d.field("currentXP").value };
        if (q) vigiarCaveira(T.memoria.luta);
    } catch (e) { log("dados da batalha", e); } } });
    // o jogo espera para sempre na caveira se o outro cair (ou nao mandar o time) bem na hora de carregar a batalha: aqui a pessoa volta para a Legiao
    function soltarBonecos() { for (const c of lista(jogador().method("get_activeParty").invoke())) for (const k of ["Updated", "UpdatedCharacter"]) c.field(k).value = NADA; }   // saindo a forca, os bonecos continuavam avisando a batalha que ja nao existe
    function vigiarCaveira(l) {
        let sozinho = 0, junto = 0; const LC = C("LoadingScreenCover"), ver = () => setTimeout(() => nativo(() => { try {
            if (T.memoria.luta !== l || !avisosLigados) return; const c = cena(); if (c === "LegionOfDoomMode" && Date.now() - l.t > 20000) return;
            const presa = c === "Battle" ? LC.method("get_isActive").invoke() && !LC.field("isLoading").value : c === "PreBattleLOD" && (!outroJogador() || Date.now() - l.t > 60000); if (!presa) { sozinho = junto = 0; return ver(); }
            if (outroJogador()) { sozinho = 0; junto++; } else { junto = 0; sozinho++; } if (sozinho < 7 && junto < (c === "Battle" ? 40 : 12)) return ver();
            log("preso na caveira: voltando", sozinho, junto); l.lutou = false; l.euSai = false; l.devolver = l.vale && naSala(); for (const o of achar("LoadingScreenCover")) destruir(goDe(o)); try { if (naSala()) rede2().method("LeaveRoom").invoke(); } catch (e) { log("sair da sala", e); }
            soltarBonecos(); LC.method("LoadScene", 5).invoke(S("LegionOfDoomMode"), true, NADA, false, NADA);
        } catch (e) { log("vigiar caveira", e); } }), 1000); ver();
    }
    T.gancho("BattleController", "Awake", 0, { entra() { const l = T.memoria.luta; if (l && Date.now() - l.t < 300000) l.lutou = true; } });
    T.gancho("PreBattleController", "HandleExitClick", 0, { entra() { const l = T.memoria.luta; if (l) l.euSai = true; } });
    T.gancho("BattleController", "OnBattleEnded", 0, { entra() { const l = T.memoria.luta; if (l && l.lutou) l.acabou = true; } });

    // a sala escondida nao e uma batalha: o jogo nao pode procurar adversario nela
    { const naConversa = () => { try { const r = sala(); return !!r && /^TT2V-/.test(txt(r.method("get_Name").invoke()) || ""); } catch (e) { return false; } };
      for (const [met, n] of [["OnJoinedRoom", 0], ["OnPlayerEnteredRoom", 1], ["OnPlayerLeftRoom", 1]]) { const m = C("TT2NetManager").method(met, n), cb = new NativeCallback((eu, a, b) => { try { if (!naConversa()) { if (n) m.invokeRaw(eu, a); else m.invokeRaw(eu); } } catch (e) { log("ERRO em " + met, e); } }, "void", ["pointer", "pointer", "pointer"]); Interceptor.replace(m.virtualAddress, cb); trocadas.push([m.virtualAddress, cb]); } }

    function chegouNaLegiao() {
        const M = T.memoria, l = M.luta; M.luta = null; if (!l || Date.now() - l.t > 3600000) return;
        if (l.devolver) { const d = dados(); if (d.field("skillRating").value < l.meuR) { d.field("skillRating").value = l.meuR; salvarSemChip(); log("rating devolvido:", l.meuR); } }   // o jogo tira 50 no comeco; a batalha nem existiu
        if (!l.lutou) { if (!l.euSai) setTimeout(() => nativo(() => caixinha(l.n + L(" saiu antes de começar.", " left before the start."), 4500)), 900); return; }
        const d = dados(), res = C("BattleController").field("battleResult").value, venceu = !res.isNull() && !!res.field("isVictory").value;
        const h = { t: l.t, n: l.n, f: l.f, nv: l.nv, r: l.r, id: l.id, m: l.e.modo === "fixo" ? l.e.m.tipo : l.e.modo, v: venceu ? 1 : 0, vale: l.vale ? 1 : 0, dr: l.vale ? d.field("skillRating").value - l.meuR : 0, dn: 0 };
        const v = lerHist(); v.unshift(h); gravarHist(v); log("historico:", h.n, venceu ? "vitoria" : "derrota", "rating", h.dr);
        if (l.mod && l.sala) encontrar(l, h);
    }
    const dizerPos = (p, s, c) => { if (!p.j || !T.vivo(p.status)) { p.linha = [s, c]; return; } mudar(p.status, s); pintar(p.status, c || BRANCO); };
    const minhasProps = o => foto.method("SetPlayerCustomProperties", 1).invoke(tabela(o));
    function largarPos(p) { if (T.memoria.pos === p) T.memoria.pos = null; if (p.saiu) return; p.saiu = true; try { const r = sala(); if (r && /^TT2V-/.test(txt(r.method("get_Name").invoke()) || "")) rede2().method("LeaveRoom").invoke(); } catch (e) { log("largar conversa", e); } }
    function virarAmigos(p) {
        if (p.amigos || !p.l.id) return; p.amigos = true; if (!ehAmigo(p.l.id)) { const f = breve(C("FriendData").alloc()); f.method(".ctor", 0).invoke(); f.field("playerID").value = S(p.l.id); f.field("name").value = S(p.l.n); f.field("portraitSpriteName").value = S(p.l.f); f.field("level").value = p.l.nv; f.field("skillRating").value = p.l.r; f.field("requestAccepted").value = true; dados().method("AddFriend", 1).overload("FriendData").invoke(f); salvarSemChip(); SU().method("Save", 0).invoke(); }
        som("clique"); log("amigos:", p.l.n); if (p.bAmigo) mudar(p.bAmigo.texto, L("Amigos!", "Friends!")); dizerPos(p, L("Você e ", "You and ") + p.l.n + L(" agora são amigos!", " are now friends!"), VERDE);
    }
    async function encontrar(l, h) {
        const p = T.memoria.pos = { l, h, eu: { v: 0, a: 0 }, ele: null }, vez = ++vezSala, vale = () => T.memoria.pos === p && vez === vezSala && !p.saiu; nativo(() => abrirFim(p));
        try {
            await dorme(700); await ligarRede(l.reg, vez); if (!vale()) return;
            await naTela(() => { marcarMod(); minhasProps({ TT2V: "0", TT2A: "0", TT2X: "" }); const o = breve(C("Photon.Realtime.RoomOptions").alloc()); o.method(".ctor", 0).invoke(); o.field("MaxPlayers").value = 2; o.method("set_IsVisible", 1).invoke(false); foto.method("JoinOrCreateRoom", 4).invoke(S("TT2V-" + l.sala), o, NADA, NADA); });
            for (let i = 0; i < 30 && vale() && !await naTela(() => naSala()); i++) await dorme(250);
            const ini = Date.now(); let visto = 0;
            while (vale()) {
                await dorme(400); if (!vale()) break;
                const q = await naTela(() => { const o = outroJogador(); if (!o || !naSala()) return null; return { v: lerProp(o, "TT2V") === "1", a: lerProp(o, "TT2A") === "1", x: lerProp(o, "TT2X") || "", id: lerProp(o, "TT2I") || "", chefe: !!foto.method("get_IsMasterClient", 0).invoke() }; });
                if (!q) { if (p.ele || Date.now() - ini > 45000) { nativo(() => { if (!vale()) return; p.foi = true; dizerPos(p, l.n + L(" saiu.", " left."), [1, 0.6, 0.5]); pintarFim(p); }); break; } continue; }
                if (!visto) { visto = 1; p.ele = { v: false, a: false }; if (q.id && !l.id) { l.id = q.id; nativo(() => { const hs = lerHist(), k = hs.find(z => z.t === h.t); if (k) { k.id = q.id; gravarHist(hs); } }); } nativo(() => { if (vale() && !p.eu.v && !p.eu.a) dizerPos(p, l.n + L(" ainda está aqui.", " is still here."), VERDE); }); }
                if (q.v !== p.ele.v || q.a !== p.ele.a) { const nova = q.v && !p.ele.v ? "v" : q.a && !p.ele.a ? "a" : ""; p.ele.v = q.v; p.ele.a = q.a; nativo(() => { if (!vale()) return; if (nova && !(nova === "v" ? p.eu.v : p.eu.a)) { som("clique"); dizerPos(p, l.n + (nova === "v" ? L(" quer revanche!", " wants a rematch!") : L(" quer ser seu amigo!", " wants to be your friend!")), AMARELO); } pintarFim(p); }); }
                if (q.a && p.eu.a && !p.amigos) nativo(() => virarAmigos(p));
                if (q.v && p.eu.v) {
                    if (q.chefe) { const cod = String(Math.floor(Math.random() * 10000)).padStart(4, "0"); await naTela(() => { dizerPos(p, L("Revanche! Preparando...", "Rematch! Getting ready..."), VERDE); minhasProps({ TT2X: cod }); }); await dorme(1500); if (!vale()) return; nativo(() => { fecharFim(p, true); criarSala(novaRegra(l.e), false, l.doMod && l.vale, cod); }); return; }
                    if (q.x) { nativo(() => { fecharFim(p, true); entrarNaSala("TT2S-" + q.x, l.reg, 6); }); return; }
                }
            }
        } catch (e) { if (!(e instanceof Desistiu)) { log("depois da batalha", e); nativo(() => { if (T.memoria.pos === p) { p.foi = true; dizerPos(p, L("Não consegui falar com ", "Couldn't reach ") + l.n + ".", [1, 0.6, 0.5]); pintarFim(p); } }); } }
    }
    const novaRegra = e => { if (e.modo !== "roleta") return e; const ps = MODIF.filter(m => m.pronto); return { modo: "roleta", m: ps[Math.floor(Math.random() * ps.length)] }; };
    function fecharFim(p, segue) { if (segue) p.saiu = true; const j = p.j; p.j = null; if (j) j.fechar(); }
    function pintarFim(p) {
        if (!p.j) return; mudar(p.bRev.texto, p.eu.v ? L("Esperando...", "Waiting...") : p.ele && p.ele.v ? L("Aceitar revanche", "Accept rematch") : L("Revanche", "Rematch"));
        if (p.bAmigo) mudar(p.bAmigo.texto, p.amigos ? L("Amigos!", "Friends!") : p.eu.a ? L("Pedido enviado", "Request sent") : p.ele && p.ele.a ? L("Aceitar amizade", "Accept friend") : L("Adicionar amigo", "Add friend"));
        if (p.foi) { ligar(p.bRev.go, false); if (p.bAmigo && !p.amigos) ligar(p.bAmigo.go, false); }
    }
    function abrirFim(p) {   // espera a recompensa do jogo acabar para nao ficar por cima dela
        const ini = Date.now(), ver = () => setTimeout(() => nativo(() => { try {
            if (T.memoria.pos !== p || cena() !== "LegionOfDoomMode") return; const lod = achar("LegionOfDoomController")[0]; if (!lod) return ver();
            if (!lod.field("baseMenu").value.method("get_activeInHierarchy").invoke() || janelas.length || Date.now() - ini < 1500) return ver();
            const h = p.h, d = dados(); if (h.vale) h.dr = d.field("skillRating").value - p.l.meuR; h.dn = d.field("level").value - p.l.meuNv; { const hs = lerHist(), k = hs.find(z => z.t === h.t); if (k) { k.dn = h.dn; k.dr = h.dr; gravarHist(hs); } }
            if (p.foi) return largarPos(p);   // o outro ja foi embora: nao atrapalha
            const amigo = ehAmigo(p.l.id), j = p.j = janela("TT2_Fim", 340, 250, L("Fim de batalha", "Battle over"), -330, () => { const seg = p.j === null; p.j = null; if (!seg) largarPos(p); });
            botaoUI(j.c, "Fechar", "vermelho", null, 145, 104, -6, 32, 30, () => j.fechar(), { icone: "menu_button_cancel", is: 0.42 });
            texto(j.c, "Contra", (h.v ? L("Você venceu ", "You beat ") : L("Você perdeu para ", "You lost to ")) + p.l.n + (h.vale ? "  (" + (h.dr > 0 ? "+" : "") + h.dr + " rating)" : ""), 0, 66, -4, 310, 24, 17, 5, { min: 9, cor: h.v ? VERDE : [1, 0.6, 0.5] });
            p.status = texto(j.c, "Status", " ", 0, 32, -4, 310, 34, 15, 5, { quebra: true, min: 9 });
            p.bRev = botaoUI(j.c, "Revanche", "verde", L("Revanche", "Rematch"), 0, -12, -4, 250, 42, () => { if (p.eu.v || p.foi) return som("erro"); p.eu.v = 1; minhasProps({ TT2V: "1" }); if (!(p.ele && p.ele.v)) dizerPos(p, L("Pedido enviado. Esperando ", "Request sent. Waiting for ") + p.l.n + "..."); pintarFim(p); }, { tam: 20 });
            if (!amigo) p.bAmigo = botaoUI(j.c, "Amigo", "roxo", L("Adicionar amigo", "Add friend"), 0, -62, -4, 250, 38, () => { if (p.eu.a || p.foi) return som("erro"); p.eu.a = 1; minhasProps({ TT2A: "1" }); if (!(p.ele && p.ele.a)) dizerPos(p, L("Pedido de amizade enviado para ", "Friend request sent to ") + p.l.n + "."); pintarFim(p); }, { tam: 18 });
            if (p.linha) dizerPos(p, ...p.linha); else dizerPos(p, L("Procurando ", "Looking for ") + p.l.n + "..."); pintarFim(p);
        } catch (e) { log("fim de batalha", e); } }), 400); ver();
    }
    T.gancho("LegionOfDoomController", "OnEnable", 0, { sai() { nativo(() => { try { chegouNaLegiao(); } catch (e) { log("historico", e); } }); } });
    T.gancho("LoadingScreenCover", "LoadScene", 5, { entra() { const p = T.memoria.pos; if (p && !p.saiu) nativo(() => { fecharFim(p, false); largarPos(p); }); } });
    paradas.push(() => { const p = T.memoria.pos; if (p) { largarPos(p); T.memoria.pos = null; } });

    // ---- batalhas recentes ----
    const HL = 5, HALT = 76;
    function abrirRecentes(pag = 0) {
        const v = lerHist(), pags = Math.max(1, Math.ceil(v.length / HL)); pag = Math.max(0, Math.min(pags - 1, pag)); const w = janelaSalas("TT2_Recentes", 560, L("Batalhas recentes", "Recent battles")), c = w.j.c; w.j.voltar = () => { w.j.voltar = null; abrirSalas(); };
        if (!v.length) texto(c, "Vazio", L("Nenhuma batalha ainda.\nElas aparecem aqui depois que você jogar online.", "No battles yet.\nThey show up here after you play online."), 0, 20, -4, 300, 80, 17, 5, { quebra: true, min: 9 });
        v.slice(pag * HL, pag * HL + HL).forEach((h, i) => {
            const y = 192 - i * HALT, l = vazio(c, "Batalha", 0, y, -2, 5), t = trans(l), m = typeof h.m === "number" ? MODIF.find(x => x.tipo === h.m) : null; sprite(t, "Fundo", h.v ? "multiplayermenu_friendslist_backing" : "multiplayermenu_friendslist_backing_red", 0, 0, 0, 330, HALT - 6, 5, [0.05, 0.18, 0.05, 0.18]); retrato(t, h.f, -136, 0, -2, 50);
            texto(t, "Nome", h.n, -28, 21, -2, 156, 22, 17, 5, { alinha: 513, min: 8 }); if (m) icone(t, m.tipo, -98, 1, -3, 18); texto(t, "Modo", (m ? m.nome : h.m === "roleta" ? L("Aleatório", "Random") : h.m === "classico" ? L("Clássico", "Classic") : "Normal") + L(" - nível ", " - level ") + h.nv, m ? -17 : -28, 1, -2, m ? 134 : 156, 17, 12, 5, { alinha: 513, min: 7, cor: AMARELO });
            texto(t, "Resultado", (h.v ? L("Vitória", "Win") : L("Derrota", "Loss")) + (h.vale ? "  " + (h.dr > 0 ? "+" : "") + h.dr + " rating" : "") + (h.dn > 0 ? L("  subiu de nível", "  level up") : ""), -28, -18, -2, 156, 18, 13, 5, { alinha: 513, min: 7, cor: h.v ? VERDE : [1, 0.62, 0.55] });
            const am = ehAmigo(h.id); if (!h.id) texto(t, "Sem", L("sem código", "no code"), 110, 0, -3, 86, 20, 12, 5, { cor: [0.75, 0.8, 0.75] });
            else botaoUI(t, "Ver", am ? "azul" : "roxo", am ? L("Amigo", "Friend") : L("Adicionar", "Add"), 110, 10, -3, 92, 30, () => { if (am) return som("erro"); pedirAmizade(h, () => abrirRecentes(pag)); }, { tam: 15 });
            if (h.id) texto(t, "Codigo", h.id.replace(/(.{4})(?=.)/g, "$1-"), 110, -19, -3, 100, 15, 10, 5, { min: 6, cor: [0.75, 0.9, 0.8] });
        });
        if (pags > 1) { botaoUI(c, "Antes", "verde", "<", -90, -222, -4, 60, 34, () => abrirRecentes(pag - 1), { tam: 20 }); botaoUI(c, "Depois", "verde", ">", 90, -222, -4, 60, 34, () => abrirRecentes(pag + 1), { tam: 20 }); texto(c, "Pagina", (pag + 1) + " / " + pags, 0, -222, -4, 90, 24, 16, 5); }
    }
    function pedirAmizade(h, depois) {   // fora da batalha vale o caminho do jogo: o pedido vai pelo servidor de amigos quando os dois estiverem nele
        dados().method("AddFriend", 1).overload("System.String").invoke(S(h.id)); salvarSemChip(); log("pedido de amizade para", h.id); depois();
        nativo(() => perguntar(L("Pedido enviado", "Request sent"), h.n + L(" recebe o pedido quando vocês dois estiverem no mesmo servidor de amigos.", " gets the request when you're both on the same friends server."), "OK", null, null, { h: 200, tam: 17 }));
    }

    // mais uma opcao dentro da TV, igual as do jogo; as outras quatro apertam um pouco para caber
    const OPCOES_TV = [["battleOnlineBtn", 69, 73], ["battleNearbyBtn", 25, 38], ["friendsListBtn", -19, 3], ["battleCPUBtn", -63, -67]];
    function arrumarTV(lod, com) { for (const [campo, antes, depois] of OPCOES_TV) { const go = goDe(lod.field(campo).value), y = com ? depois : antes; lugar(go, 5, y, 0); escala(go, com ? 0.9 : 1); } }
    function botaoSalas() {
        if (!dono()) return;   // em teste: so no apk do dono do mod
        const lod = achar("LegionOfDoomController")[0]; if (!lod) return; if (T.vivo(T.memoria.botaoSalas)) destruir(T.memoria.botaoSalas);
        const modelo = goDe(lod.field("friendsListBtn").value), cam = modelo.method("get_layer").invoke(), go = vazio(trans(lod.field("baseMenu").value), "TT2_BotaoSalas", 5, -32, 0, cam); ligar(go, false);
        const t = texto(trans(go), "Texto", L("SALAS DO MOD", "MOD ROOMS"), 0, 0, 0, 260, 40, 25, cam, { cor: [0.68, 0.45, 0.92] }); trans(goDe(t)).method("set_localScale").invoke(v3(1, 1.5, 1));
        area(go, 230, 34, () => { som("clique"); abrirSalas(); }); escala(go, 0.9); arrumarTV(lod, true); ligar(go, true); T.memoria.botaoSalas = go;
    }
    // balao que ensina a abrir a Legiao pelo relogio: quem ja entrou pelo atalho nao precisa
    function pularAulaLegiao() { try { const tm = achar("TutorialManager")[0]; if (!tm) return; for (const x of tm.field("allTutorials").value) if (!x.isNull() && x.class.name === "Tutorial_LODCommunicator" && !x.method("IsComplete").invoke()) { x.method("CompleteTutorial").invoke(); log("aula do relogio da Legiao pulada"); } } catch (e) { log("aula da Legiao", e); } }
    // "Pular tutoriais da Legiao": libera no relogio, com nome sorteado (como o dado do jogo), sem a conversa do Bizarro, sem a cena do predio e sem o balao
    const MARCAS_LEGIAO = ["EnteredLegionOfDoom", "LODBuildingActivated"];
    ACOES.TT2_PularLegiao = item => { const pl = jogador(), d = dados(), temNome = !!txt(d.method("get_PlayerName").invoke()), falta = MARCAS_LEGIAO.filter(k => !pl.method("HasTriggered", 1).invoke(S(k)));
        if (temNome && !falta.length) return jaLiberado("TT2_PularLegiao"); for (const k of falta) pl.method("SetTrigger", 1).invoke(S(k)); pularAulaLegiao();
        if (!temNome) { const n = C("GameManager").method("get_instance").invoke().method("get_legionOfDoomSettings").invoke().method("GenerateRandomPlayerName").invoke(); if (txt(n)) { d.method("set_PlayerName").invoke(n); log("nome sorteado:", txt(n)); } }
        salvarSemChip(); SU().method("Save", 0).invoke(); avisar(item, ["Unlocked!", "Liberada!"]); };

    const LOJAS_JPG = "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";
    // =====================================================================================================
    //  ENTRAR NUMA LOJA: a mesma funcao que o jogo usa na porta (guarda o lugar do jogador e devolve ele la na saida)
    // =====================================================================================================
    // ordem = lugar na figura LOJAS_JPG (6 por linha, 132x99 cada); 100 = Charada e 101 = pintura, que sao cenas separadas
    const LOJAS = [[1, "Mendigo da Praia", "Beach Bum's"], [16, "Somos Todos Titãs", "Teeny B Us"], [17, "Maluco do Controle", "Control Freak"], [9, "Loja 24 Horas", "24 Hr Fig Mart"], [21, "Loja de Cinema", "Movie Magic"], [11, "Homem Brinquedo", "Toyman's"], [12, "Artes das Trevas", "Zinthos"], [6, "Loja de Chips", "Modchip Shack"], [100, "Charada", "Riddler"], [23, "Barraca de Falafel", "Falafel Stand"], [14, "Brinquedos Wayne", "Wayne Toys"], [25, "PowZap '66", "PowZap '66"], [18, "Pequeno Pinguim", "Lil Penguin"], [2, "Quadrinhos Bizarro", "Bizarro Comics"], [5, "Brinquedos LexCorp", "LexCorp Toys"], [8, "Brinquedos Safira", "Sapphire's"], [19, "Brinquedos Krypto", "Krypto's Toy Bin"], [3, "Prisão Arkham", "Jailbird Toys"], [10, "Zé Grudento", "Sticky Joe"], [15, "Estoque do Alfred", "Alfred's Stash"], [20, "Caçador de Marte", "Martian Manhunter"], [22, "Liga das Sombras", "League of Shadows"], [24, "SuperAmigos", "Super Friends"], [101, "Loja de Pintura", "Repaint Shop"]];   // nomes em portugues: os do proprio jogo, encurtados
    function materialLojas() {
        const M = T.memoria; if (M.tamLojas === LOJAS_JPG.length && T.vivo(M.matLojas) && T.vivo(M.texLojas)) return M.matLojas; M.tamLojas = LOJAS_JPG.length; const naoSome = o => { o.method("set_hideFlags").invoke(C("UnityEngine.HideFlags").field("DontUnloadUnusedAsset").value); return o; };
        const by = b64(LOJAS_JPG), arr = Il2Cpp.array(Il2Cpp.corlib.class("System.Byte"), by.length); arr.elements.handle.writeByteArray(by); const x = guarda(C("UnityEngine.Texture2D").alloc()); x.method(".ctor", 2).invoke(2, 2); C("UnityEngine.ImageConversion").method("LoadImage", 3).invoke(x, arr, false); M.texLojas = naoSome(x);
        const amostra = vazio(trans(goDe(achar("CityController")[0])), "TT2_Amostra", 0, 0, 0, 5), sp = por(amostra, "tk2dSprite"); sp.method("SetSprite", 2).overload("tk2dSpriteCollectionData", "System.String").invoke(colecao(), S("menu_button_green"));
        const base = pega(amostra, C("UnityEngine.MeshRenderer").type.object).method("get_sharedMaterial").invoke(), m = guarda(C("UnityEngine.Material").alloc()); m.method(".ctor", 1).overload("UnityEngine.Material").invoke(base); m.method("set_mainTexture").invoke(x); destruir(amostra); return M.matLojas = naoSome(m);
    }
    function fotoLoja(pai, id, x, y, z, w, h) {
        const i = LOJAS.findIndex(l => l[0] === id), go = vazio(pai, "Foto", x, y, z, 5), me = guarda(C("UnityEngine.Mesh").alloc()); me.method(".ctor", 0).invoke(); const vet = (cls, n, v) => { const a = Il2Cpp.array(C(cls), n); v.forEach((q, k) => a.elements.handle.add(k * 4).writeFloat(q)); return a; };
        const a = w / 2, b = h / 2, u0 = (i % 6 + 0.01) / 6, u1 = (i % 6 + 0.99) / 6, v1 = 1 - (Math.floor(i / 6) + 0.01) / 4, v0 = 1 - (Math.floor(i / 6) + 0.99) / 4;
        me.method("set_vertices").invoke(vet("UnityEngine.Vector3", 4, [-a, -b, 0, a, -b, 0, -a, b, 0, a, b, 0])); me.method("set_uv").invoke(vet("UnityEngine.Vector2", 4, [u0, v0, u1, v0, u0, v1, u1, v1])); me.method("set_colors", 1).overload("UnityEngine.Color[]").invoke(vet("UnityEngine.Color", 4, Array(16).fill(1)));
        const tri = Il2Cpp.array(Il2Cpp.corlib.class("System.Int32"), 6); [0, 2, 1, 2, 3, 1].forEach((q, k) => tri.elements.handle.add(k * 4).writeS32(q)); me.method("set_triangles", 1).invoke(tri); me.method("RecalculateBounds", 0).invoke();
        por(go, "UnityEngine.MeshFilter").method("set_sharedMesh").invoke(me); por(go, "UnityEngine.MeshRenderer").method("set_sharedMaterial").invoke(materialLojas()); return go;
    }
    function copiaFigura(pai, o, tam) {   // o mesmo desenho de um botao do jogo, sem o clique
        for (const f of todos(trans(o))) { const sp = pega(goDe(f), C("tk2dSprite").type.object); if (!sp) continue; const go = vazio(pai, "Desenho", 0, 0, 0, 5), n = por(go, "tk2dSprite"); n.method("SetSprite", 2).overload("tk2dSpriteCollectionData", "System.Int32").invoke(sp.method("get_Collection").invoke(), sp.method("get_spriteId").invoke()); const t = n.method("GetUntrimmedBounds").invoke().method("get_size").invoke(), m = Math.max(t.field("x").value, t.field("y").value); if (m > 0) escala(go, tam / m); return go; }
        return null;
    }
    TEXTOS.TT2_Lojas = ["Go to a shop", "Entrar numa loja"];
    ACOES.TT2_Lojas = () => {
        const ps = achar("PauseScreen")[0]; if (!ps || janelas.length) return; const j = janela("TT2_ListaLojas", 372, 652, L("Lojas", "Shops"), -440, null, trans(goDe(ps)).method("get_parent").invoke()), c = j.c;
        botaoUI(c, "Fechar", "vermelho", null, 160, 305, -6, 34, 32, () => j.fechar(), { icone: "menu_button_cancel", is: 0.45 });
        LOJAS.forEach((l, i) => { const b = botaoUI(c, "Loja", "roxo", L(l[1], l[2] || l[1]), -130.5 + 87 * (i % 4), 233 - 97 * Math.floor(i / 4), -4, 84, 93, () => irParaLoja(l[0]), { tam: 11, min: 6, dy: -35, negrito: false }).go; fotoLoja(trans(b), l[0], 0, 9, -3, 78, 66); });
        naFrente(j);
    };
    function irParaLoja(id) {
        while (janelas.length) janelas[janelas.length - 1].fechar(); C("PauseManager").method("get_instance").invoke().method("Resume").invoke(); log("indo para a loja", id);
        const cc = C("CityController").method("get_instance").invoke(), cenaDela = { 100: "RiddlerShop", 101: "RepaintShop" }[id];
        if (cenaDela) { const e = breve(C("ExitCityEvent").alloc()); e.method(".ctor", 3).invoke(S(cenaDela), S(""), false); return cc.method("HandleExitCityEvent", 1).invoke(e); }
        const d = achar("ShopDatabase", true)[0].method("GetShopDef", 1).invoke(id), ev = breve(C("EnterShopEvent").alloc()); ev.method(".ctor", 2).invoke(d, NADA); cc.method("HandleEnterShopEvent", 1).invoke(ev);
    }

    // na Legiao o jogo nao cura ninguem: depois de duas derrotas seguidas os 6 estavam mortos, o time ia vazio e o adversario ficava preso esperando
    function curarTime() { try { const pl = jogador(), mortos = lista(pl.method("get_activeParty").invoke()).filter(c => c.method("get_isDead").invoke()).length; pl.method("HealActiveParty", 0).invoke(); if (mortos) log("time curado para o online, mortos:", mortos); } catch (e) { log("curar time", e); } }
    T.gancho("LegionOfDoomController", "OnEnable", 0, { sai() { nativo(curarTime); } });
    T.gancho("LegionOfDoomController", "OnEnable", 0, { sai() { nativo(() => { try { botaoSalas(); } catch (e) { log("botao salas", e); } }); } });
    nativo(() => { try { botaoSalas(); } catch (e) { log("botao salas", e); } }); paradas.push(() => { vezSala++; try { destruir(T.memoria.botaoSalas); const l = achar("LegionOfDoomController")[0]; if (l) arrumarTV(l, false); } catch (e) { } });

    // =====================================================================================================
    //  AVISO DE ATUALIZACAO: a cada versao publicada, mudar VERSAO_MOD e por as novidades dela em NOVIDADES.
    //  Cada versao aparece uma vez so; quem pulou varias ve uma janela para cada, da mais antiga para a mais nova.
    // =====================================================================================================
    const VERSAO_MOD = 13, NOVIDADES = {
        9: [["Trocador de Boneco: a troca agora aparece igual nos dois celulares.", "Fig Flipper: swaps now show the same on both phones."],
            ["Convites: se seu amigo já te convidou, o jogo pergunta antes de entrar.", "Invites: if your friend already invited you, the game asks first."],
            ["O jogo agora avisa quando o mod é atualizado.", "The game now tells you when the mod is updated."]],
        10: [["Na tela inicial, a atualização agora entra na hora, sem fechar o jogo.", "On the title screen, updates now apply right away, without closing the game."],
            ["Em qualquer outro lugar, um aviso pede para fechar e abrir o jogo.", "Anywhere else, a notice asks you to close and reopen the game."],
            ["Quem pulou alguma versão vê as novidades de todas.", "If you skipped versions, you see what changed in each one."]],
        11: [["Música de batalha: agora dá para adicionar as suas músicas, em Configurações.", "Battle music: you can now add your own songs, in Settings."],
            ["Escolha uma só ou ligue o sorteio e marque as que podem tocar.", "Pick just one, or turn on shuffle and check the ones you want."]],
        12: [["Corrigido: os botões de Configurações apareciam por cima da janela de música.", "Fixed: Settings buttons were showing on top of the music window."]],
        13: [["Salas do mod, na Legião do Mal: veja quem está esperando e escolha onde entrar, ou jogue com um amigo por código.", "Mod rooms, in the Legion of Doom: see who is waiting and choose where to join, or play a friend by room code.", true],
            ["Batalhas recentes, dentro de Salas do mod: resultado, modo e o código de quem você enfrentou.", "Recent battles, inside Mod rooms: result, mode and the code of who you played.", true],
            ["Depois da batalha online: peça revanche ou adicione a pessoa, se ela também tiver o mod.", "After an online battle: ask for a rematch or add the player, if they have the mod too."],
            ["Modo Clássico: sem chips, sem habilidades douradas e sem acessórios.", "Classic mode: no chips, no golden abilities, no accessories."],
            ["Lista de amigos: troque seu código de amizade e entre em servidores de comunidade por código.", "Friends list: change your friend code and join community servers with a code."],
            ["Modo Veterano: \"Entrar numa loja\" leva a qualquer loja, e \"Pular tutoriais da Legião\" libera a Legião.", "Veteran Mode: \"Go to a shop\" takes you to any shop, and \"Skip Legion tutorials\" unlocks the Legion."],
            ["Suas músicas mostram o tamanho e têm botão para apagar.", "Your songs show their size and have a delete button."],
            ["Tela deitada: mais espaço entre os dois bonecos na batalha, e nada cortado antes dela.", "Landscape: more space between fighters, and nothing cut off before the battle."],
            ["Missões exclusivas de outro Titã agora mostram o Titã que você está usando.", "Missions exclusive to another Titan now show the Titan you're using."],
            ["Corrigido: a batalha online podia ficar presa se alguém saísse. O botão PULAR voltou às conversas.", "Fixed: online battles could get stuck if someone left. The SKIP button is back in conversations."]]
    };
    const dono = () => !!T.memoria.apk && T.memoria.apk.tipo === "junto";
    let avisosLigados = true; paradas.push(() => { avisosLigados = false; });
    const semCarregar = () => { try { return !achar("LoadingScreenCover").length && !C("GUICamera").method("get_instance").invoke().isNull(); } catch (e) { return false; } };
    const telaLivre = () => { try { return !janelas.length && !emBatalha && /City/i.test(cena()) && semCarregar(); } catch (e) { return false; } };
    const vista = () => PP.method("GetInt", 2).invoke(S("TT2MOD_NOVIDADE"), 0), marcarVista = v => { PP.method("SetInt", 2).invoke(S("TT2MOD_NOVIDADE"), v); PP.method("Save", 0).invoke(); };
    const faltaVer = () => { const v = vista(); return Object.keys(NOVIDADES).map(Number).filter(n => n > v && n <= VERSAO_MOD).sort((a, b) => a - b).slice(-6); };
    function mostrarNovidade() {
        const f = faltaVer(); if (!f.length) return; const v = f[0], mais = f.length > 1;
        const linhas = NOVIDADES[v].filter(n => !n[2] || dono()).map(n => "- " + L(n[0], n[1]));
        const j = perguntar(L("Mod atualizado!", "Mod updated!"), L("Versão ", "Version ") + v + "\n\n" + linhas.join(linhas.length > 7 ? "\n" : "\n\n") + (!mais && dono() && notaAntes ? "\n\n(teste: " + notaAntes.slice(0, 90) + ")" : ""), mais ? L("Próxima", "Next") : L("Entendi", "Got it"), null, mais ? mostrarNovidade : null, { h: Math.max(340, Math.min(620, 175 + 14.5 * (1 + linhas.reduce((n, x) => n + Math.ceil(x.length / 42) + (linhas.length > 7 ? 0.15 : 1), 0)))), tam: 17 });
        if (j) { naFrente(j); marcarVista(v); log("novidades da versao", v); }
    }
    function esperarNovidades() { setTimeout(() => nativo(() => { try {
        if (!avisosLigados || !faltaVer().length) return; if (telaLivre()) mostrarNovidade(); esperarNovidades();
    } catch (e) { log("novidades", e); } }), 1500); }
    esperarNovidades();
    // caixinha no canto, some sozinha
    function caixinha(s, ms) {
        const lg = naLegiao(), g = vazio(C("GUICamera").method("get_instance").invoke().method("get_anchorLowerRight").invoke(), "TT2_Atualizacao", lg ? -180 : -104, lg ? 184 : 92, -480, 5), fim = Date.now() + ms, wl = lg ? 330 : 196;   // na Legiao fica acima da barra de nivel
        try { if (lg) sprite(trans(g), "Fundo", "multiplayermenu_friendslist_backing", 0, 0, 0, wl, 40, 5, [0.05, 0.18, 0.05, 0.18]); else sprite(trans(g), "Fundo", "color_white", 0, 0, 0, wl, 40, 5, [0.2, 0.2, 0.2, 0.2], [0, 0, 0, 0.7]); } catch (e) { }   // onde a imagem nao existe fica so o texto
        texto(trans(g), "Texto", s, 0, 0, -2, wl - 12, 36, 15, 5, { quebra: true, min: 8 });
        animar("caixinha", () => { if (!T.vivo(g)) return false; if (avisosLigados && Date.now() < fim) return true; destruir(g); return false; }); paradas.push(() => destruir(g));
    }
    // ---- relatorio do teste (so no apk do dono): o registro vai para um arquivo, que a pessoa guarda no Google Drive pelo seletor do Android ----
    const ARQ_REG = C("UnityEngine.Application").method("get_persistentDataPath").invoke().content + "/tt2_registro.txt", REG = T.memoria.registro = T.memoria.registro || { linhas: [], antes: null };
    if (dono()) {
        if (REG.antes === null) REG.antes = arq.lerTexto(ARQ_REG) || "";   // o da vez passada: mostra o que houve antes de fechar ou travar
        const gravarReg = () => setTimeout(() => { if (!avisosLigados) return; if (REG.mudou) { REG.mudou = false; try { arq.gravar(ARQ_REG, REG.linhas.slice(-1500).join("\n")); } catch (e) { } } gravarReg(); }, 3000); gravarReg();
        T.log("versao do mod", VERSAO_MOD, "|", T.versao);
    }
    function enviarRelatorio() {
        abrirPasta(); let r = "?"; try { r = JSON.stringify(estadoRede()); } catch (e) { r = String(e); } const d = new Date(), z = n => String(n).padStart(2, "0"), quem = meuCodigo() || "";
        const txtR = [`TT2 relatorio | mod ${VERSAO_MOD} (${T.versao}) | ${d.toISOString()} | conta ${txt(dados().method("get_PlayerName").invoke())} ${quem} | cena ${cena()} | rede ${r}`, "", "===== AGORA =====", ...REG.linhas, "", "===== DA VEZ PASSADA =====", REG.antes].join("\n");
        arq.gravar(base + "/exportar.sav", txtR); pedirAndroid("tt2arq://exportar?nome=" + encodeURIComponent(`TT2 relatorio ${z(d.getDate())}-${z(d.getMonth() + 1)} ${z(d.getHours())}h${z(d.getMinutes())}.txt`), x => { if (x === "ok") aviso(L("Pronto!", "Done!"), L("Relatório guardado. Agora é só me avisar na conversa.", "Report saved.")); else if (x !== "cancelado") aviso(L("Ops!", "Oops!"), L("Não consegui guardar o relatório.", "Couldn't save the report.")); });
    }
    // ---- versao nova baixada com o jogo aberto: o apk so grava o arquivo; quem troca (na tela inicial) ou avisa e o mod ----
    const pastaMod = C("UnityEngine.Application").method("get_persistentDataPath").invoke().content, ARQ_MOD = pastaMod + "/tt2novo.js", ARQ_MARCA = pastaMod + "/tt2novo_marca.json";
    const cabecalho = () => { let f = null; try { f = new File(ARQ_MOD, "rb"); const u = new Uint8Array(f.readBytes(120)); let s = ""; for (const x of u) { if (x === 10) break; s += String.fromCharCode(x); } const m = /^\/\/TT2MOD v=(\d+) sha=([0-9a-f]{64})$/.exec(s.trim()); return m ? { v: Number(m[1]), sha: m[2] } : null; } catch (e) { return null; } finally { if (f) try { f.close(); } catch (e) { } } };
    const lerMod = () => { const c = cabecalho(), b = c && arq.ler(ARQ_MOD); if (!b) return null; const u = new Uint8Array(b); let i = 0; while (i < 200 && u[i] !== 10) i++; if (Checksum.compute("sha256", b.slice(i + 1)) !== c.sha) return null; const t = arq.lerTexto(ARQ_MOD); return { v: c.v, fonte: t.slice(t.indexOf("\n") + 1) }; };
    const marcaRuim = () => { try { return JSON.parse(arq.lerTexto(ARQ_MARCA)) || {}; } catch (e) { return {}; } };
    const ARQ_NOTA = pastaMod + "/tt2_atualiza.txt", notaAntes = (() => { try { return arq.lerTexto(ARQ_NOTA) || ""; } catch (e) { return ""; } })();
    const anotar = x => { log("atualizacao:", x); try { arq.gravar(ARQ_NOTA, `v${VERSAO_MOD}: ${x}`); } catch (e) { } };   // para saber depois por que nao trocou na hora
    // a tela inicial fica DENTRO da cena da cidade; o proprio jogo diz se ela esta aberta
    const tituloAberto = () => achar("TitleScreenController").some(c => !!c.method("get_titleScreenActive").invoke());
    const porQueNao = () => { try { return emBatalha ? "em batalha" : tituloAberto() ? null : "fora da tela inicial"; } catch (e) { return String(e.message || e); } };   // null = pode trocar
    { const m = cabecalho(); if (m && m.v === VERSAO_MOD) try { const p = lerMod(); if (p) T.memoria.fonteMod = p; } catch (e) { } }   // esta versao, para voltar se a proxima der erro
    function trocarMod(p) {
        try { new Function(p.fonte); } catch (e) { log("versao nova com erro de escrita", e); return false; }
        const volta = T.memoria.fonteMod, L0 = T.log;
        const rodar = q => { try { if (T.desligar) T.desligar(); } catch (e) { L0("desligar", e); } T.desligar = null; for (const o of T.ouvintes) o.detach(); T.ouvintes = []; (0, eval)(q.fonte + "\n//# sourceURL=mod.js"); T.versao = "v" + q.v; T.modPedido = T.versao; L0("mod trocado na tela inicial:", T.versao); };
        T.principal(() => { try { rodar(p); } catch (e) {
            L0("ERRO na versao nova " + p.v, e); const marcar = () => { try { const r = marcaRuim(); r.ruim = p.v; arq.gravar(ARQ_MARCA, JSON.stringify(r)); } catch (x) { } }; marcar(); setTimeout(marcar, 20000);   // o apk regrava a marca aos 15 s
            if (volta) try { rodar(volta); } catch (x) { L0("voltar", x); } } });
        return true;
    }
    { const ini = Date.now(); let vez = 0, falhas = 0; const olhar = ms => setTimeout(() => nativo(() => { try {
        if (!avisosLigados || Date.now() - ini > 900000) return; if (!/^(padrao|v\d+)$/.test(T.versao)) return olhar(5000);   // com o PC ligado quem manda e o PC
        const c = cabecalho(); if (!c || c.v <= VERSAO_MOD || marcaRuim().ruim === c.v) return olhar(2000);
        if (!semCarregar()) return olhar(500);
        const nao = porQueNao(); if (!nao) {
            if (janelas.length) { vez = 0; return olhar(700); }   // mexendo nos saves: espera fechar
            if (!vez) { vez = Date.now(); caixinha(L("Atualizando o mod...", "Updating the mod..."), 6000); return olhar(1500); }
            const p = lerMod(); if (p && p.v === c.v) { anotar("trocou na hora para a " + c.v); trocarMod(p); return; } vez = 0; anotar("arquivo da " + c.v + " incompleto"); return ++falhas < 3 ? olhar(10000) : undefined;
        }
        caixinha(L("Atualização pronta! Feche e abra o jogo para atualizar.", "Update ready! Close and reopen the game to update.") + (dono() ? `\n(${nao})` : ""), 8000); anotar(`pediu para reabrir (${nao})`); log("versao nova esperando o jogo reabrir:", c.v);
    } catch (e) { log("aviso de atualizacao", e); anotar("erro: " + (e.message || e)); } }), ms); olhar(3000); }

    T.memoria.t = { caixinha, soltarBonecos, fazerCodigo, abrirCodigo, ligarClassico, desligarClassico, meuCodigoTela, escolherServidor, SERVIDORES, aplicarTela, caixinha, abrirRecentes, chegouNaLegiao, lerHist, gravarHist, ehAmigo, cliques,  porQueNao, abrirMusicas, abrirSalas, criarSala, entrarNaSala, salas, estadoRede, telaSalas: () => ts, abrirChips, marcarMod, lerRegra, etiqueta, lerProp, tabela, temMod, prepararOnline, convidarAmigo, avisarHack, consertarBoneco, conferirSave, chipNovo, darChip, lerPontos, jogador, lista, convidarSimulado, escolherModo, escolherModificador, convites, pintarConvites, prepararRegra, resultadoRoleta, irParaBatalhaSimulada, MODIF, abrirMissoes, escolherDia, mudarDias, nativo, escolherServidor, trocarServidor, arrumarPausa, abrirEdicao, fecharEdicao, mexer, abrirSaves, botaoSaves, janelas, avisoVeterano, achar, goDe, trans, nome };   // para testar pelo PC
    if (achar("BattleController").length) { emBatalha = true; ajustarFator(); }
    for (const o of C("UnityEngine.Object").method("FindObjectsOfType", 1).invoke(C("DebugEditorOnly").type.object)) { const g = goDe(o); if (nome(g) !== "Debug") tratar(g); }
    for (const p of C("UnityEngine.Object").method("FindObjectsOfType", 1).invoke(C("PauseScreen").type.object)) arrumarPausa(p);
})();

