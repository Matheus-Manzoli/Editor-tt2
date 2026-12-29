//TT2MOD v=12 sha=eaeb65ae7d72746acb3aa1b02b5796c78586803d4c125f85bc9b75da4419011b
// MOD DO TT2 - menu DEBUG. Edite e salve: com o jogo aberto, a mudanca chega em 1 a 2 segundos.
(function () {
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
    function botao(n, pai, x, y, z, w = 70, h = 33, estilo = "rosa") {
        for (const f of filhos(pai)) if (nome(f) === n) { const v = goDe(f); if (v.method("get_activeSelf").invoke()) { rotular(v); return v; } jogarFora(v); break; }
        const go = botaoUI(pai, n, estilo, " ", x, y, z, w, h, () => { log("botao", n); ACOES[n](pega(go, tipoItem())); }, { quebra: true, tam: 15, min: 4 }).go;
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
        if (!T.vivo(go)) {
            if (!mostrar) return; const canto = C("GUICamera").method("get_instance").invoke().method("get_anchorLowerRight").invoke();
            go = T.memoria.pular = vazio(canto, "TT2_PularConversa", -34, 24, -300, 5); ligar(go, false);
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
        T.gancho(cls, met, 0, { entra() { try { this.robin = robinPendente(); } catch (e) { log("robin", e); } radicalLiberado = jaEscolheu() ? radicalDoTita() : 0; T.memoria.radicalPendente = radicalLiberado === 0; }, sai() { log("tutoriais completos, radical", radicalLiberado); radicalLiberado = null; if (this.robin) T.principal(tirarRobin); } });
    }
    // o tutorial da torre da um Robin normal so para ensinar a fundir; quem pula os tutoriais nao fica com ele
    const tutorialTorre = () => { const t = achar("TutorialManager", true)[0]; return !!t && !!t.method("IsTutorialComplete", 1).invoke(Il2Cpp.string("EnhanceFigureTower")); };
    const RT = "TT2MOD_ROBIN_TUT", SUt = () => C("SaveUtility");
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
        TT2_Missoes: ["Missions", "Missões"], CompleteAllTuts: ["Complete tutorials", "Completar tutoriais"], LegionOfDoom: ["Enter Legion of Doom", "Entrar na Legião"], TT2_Correr: 0 };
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
        if (doJogo("CityCharacterSelectRobin")) botao("TT2_TrocarTita", t, -94, 229, -33, 184, 33); if (doJogo("Gotham")) botao("TT2_TrocarCidade", t, 94, 229, -33, 184, 33);
        botao("TT2_MaxTime", t, -125.5, -250, -33, 121, 33); botao("TT2_MaxTodos", t, 0, -250, -33, 121, 33); botao("TT2_Chips", t, 125.5, -250, -33, 121, 33);
        grade("TT2_Titulo1", L("ATALHOS", "SHORTCUTS"), ATALHOS, 219, 38); grade("TT2_Titulo2", L("LIBERAR", "UNLOCK"), LIBERAR, -146);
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
    // borda: fracao do sprite que nao estica [esquerda, baixo, direita, cima]
    function sprite(pai, n, nomeSprite, x, y, z, w, h, camada, borda = [0.25, 0.25, 0.25, 0.25], tinta) {
        const go = vazio(pai, n, x, y, z, camada), sp = por(go, "tk2dSlicedSprite");
        sp.method("SetSprite", 2).overload("tk2dSpriteCollectionData", "System.String").invoke(colecao(), S(nomeSprite));
        sp.method("SetBorder").invoke(...borda); sp.method("set_anchor").invoke(4); sp.method("set_dimensions").invoke(v2(w, h));
        if (tinta) sp.method("set_color").invoke(cor(...tinta));
        return go;
    }
    function figura(pai, n, nomeSprite, x, y, z, s, camada, tinta) {   // sprite no tamanho original
        const go = vazio(pai, n, x, y, z, camada), sp = por(go, "tk2dSprite");
        sp.method("SetSprite", 2).overload("tk2dSpriteCollectionData", "System.String").invoke(colecao(), S(nomeSprite));
        if (tinta) sp.method("set_color").invoke(cor(...tinta)); escala(go, s); return go;
    }
    function texto(pai, n, s, x, y, z, w, h, tam, camada, op = {}) {
        const go = vazio(pai, n, x, y, z, camada), t = por(go, "TMPro.TextMeshPro"); acordar(t);
        t.method("get_rectTransform").invoke().method("set_sizeDelta").invoke(v2(w, h)); lugar(go, x, y, z);
        t.method("set_font").invoke(fonteJogo()); t.method("set_isOrthographic").invoke(true);   // sem isto a letra sai 10x menor
        t.method("set_enableWordWrapping").invoke(!!op.quebra); t.method("set_alignment").invoke(op.alinha || 514);
        t.method("set_fontSizeMin").invoke(op.min || tam * 0.45); t.method("set_fontSizeMax").invoke(tam); t.method("set_fontSize").invoke(tam); t.method("set_enableAutoSizing").invoke(true);
        t.method("set_color").invoke(cor(...(op.cor || BRANCO)));
        const m = t.method("get_fontMaterial").invoke(), sc = m.method("SetColor", 2).overload("System.String", "UnityEngine.Color"), sf = m.method("SetFloat", 2).overload("System.String", "System.Single");
        sc.invoke(S("_FaceColor"), cor(1, 1, 1)); sc.invoke(S("_OutlineColor"), cor(...(op.contorno || PRETO))); sf.invoke(S("_OutlineWidth"), op.semContorno ? 0 : 0.2);
        t.method("set_text").invoke(S(s)); return t;
    }
    const mudar = (t, s) => { if (T.vivo(t)) t.method("set_text").invoke(S(s)); };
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
        sprite(trans(go), "Fundo", CORES[estilo], 0, 0, 0, w, h, cam, op.borda || [0.18, 0.22, 0.18, 0.22]);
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
    function janela(n, w, h, titulo, z, aoFechar, dono) {   // dono: ancora de outra camera (a pausa usa a GUICamera2, que fica por cima)
        const meio = dono || C("GUICamera").method("get_instance").invoke().method("get_anchorMiddleCenter").invoke();
        const raiz = vazio(meio, n, 0, 0, z, 5), tr = trans(raiz), cabe = Math.min(1, (alturaVisivel() - 12) / h);   // janela alta encolhe na tela deitada
        const veu = vazio(tr, "Veu", 0, 0, 0, 5); ligar(veu, false); sprite(trans(veu), "Preto", "color_white", 0, 0, 0, 1400, 1400, 5, [0.2, 0.2, 0.2, 0.2], [0, 0, 0, 0.72]); area(veu, 1400, 1400, () => { }, true); ligar(veu, true);
        const corpo = vazio(tr, "Corpo", 0, 0, -8, 5), c = trans(corpo);
        sprite(c, "Fundo", "menu_combine_characterwindow", 0, 0, 0, w, h, 5, [0.2, 0.2, 0.2, 0.31]);
        texto(c, "Titulo", titulo, 0, h / 2 - 21, -3, w - 90, 34, 27, 5, { cor: AMARELO });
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
        const cx = vazio(pai, n, x, y, -4, 5); ligar(cx, false); sprite(trans(cx), "Caixa", "menu_squad_square", 14 - w / 2, 0, 0, 26, 26, 5, [0.25, 0.25, 0.25, 0.25]);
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
            texto(lt, "Nome", m.nome, m.fixa ? 14 : -6, 0, -2, m.fixa ? 280 : 236, 30, 17, 5, { alinha: 513, min: 9 }); area(l, 324, MUALT - 4, () => { if (tm && !tm.arrastando) marcarMusica(m.id); }); ligar(l, true);
            if (!m.fixa) botaoUI(t, "Excluir", "vermelho", null, 134, y, -6, 30, 28, () => { if (tm && !tm.arrastando) excluirMusica(m); }, { icone: "menu_button_cancel", is: 0.38 });
        });
        if (max) { const alt = MUL * MUALT - 6, tam = Math.max(30, alt * MUL / ms.length), y0 = 160 + MUALT / 2 - 3; sprite(t, "Trilho", "color_white", 167, y0 - alt / 2, 0, 4, alt, 5, [0.2, 0.2, 0.2, 0.2], [0, 0, 0, 0.45]); sprite(t, "Barra", "color_white", 167, y0 - tam / 2 - (alt - tam) * tm.topo / max, -1, 4, tam, 5, [0.2, 0.2, 0.2, 0.2], AMARELO); }
    }
    function marcarMusica(id) {
        if (mus.sortear) { if (mus.varias.includes(id)) { if (mus.varias.length < 2) return som("erro"); mus.varias = mus.varias.filter(i => i !== id); } else mus.varias.push(id); } else mus.uma = id;
        som("clique"); mudouMusica();
    }
    function excluirMusica(m) {
        perguntar(L("Excluir música?", "Delete song?"), m.nome + L("\n\nEla sai só do jogo. O arquivo do seu celular continua.", "\n\nIt is only removed from the game. The file on your phone stays."), L("Excluir", "Delete"), L("Cancelar", "Cancel"), () => {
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
        SERVIDORES.length = 2; if (!podeServidor()) return; abrirPasta(); let l = []; try { l = JSON.parse(arq.lerTexto(base + "/servidores.json")); } catch (e) { }
        for (const s of (Array.isArray(l) ? l : []).slice(0, MAX_SERV)) if (s && s.nome && APP_ID.test(s.app)) SERVIDORES.push({ nome: [s.nome, s.nome], titulo: [s.nome, s.nome], sobre: ["Servidor que você adicionou. Seu amigo precisa usar o mesmo.", "Server you added. Your friend must use the same one."], app: s.app, meu: true });
    }
    const gravarServidores = l => { abrirPasta(); arq.gravar(base + "/servidores.json", JSON.stringify(l)); lerServidores(); };
    const meusServidores = () => SERVIDORES.filter(s => s.meu).map(s => ({ nome: s.nome[0], app: s.app }));
    function digitar(ini, dica, fim) {
        if (T.memoria.teclado) return; const k = T.memoria.teclado = C("UnityEngine.TouchScreenKeyboard").method("Open", 8).invoke(S(ini), 0, false, false, false, false, S(dica), 40); let ref = null; try { ref = k.ref(false); } catch (e) { }
        animar("digitar", () => { const n = inteiro(k.method("get_status").invoke()); if (n === 0) return true; T.memoria.teclado = null; if (n !== 2) fim(k.method("get_text").invoke().content.trim()); if (ref) try { ref.free(); } catch (e) { } return false; });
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
        if (janelas.length) return; const ns = SERVIDORES.length, pode = podeServidor() && ns < 2 + MAX_SERV, h = 290 + 88 * (ns - 2) + (pode ? 46 : 0), alto = h / 2;
        const j = janela("TT2_Servidores", 340, h, L("Servidor de amigos", "Friends server"), -330, null);
        botaoUI(j.c, "Fechar", "vermelho", null, 145, alto - 21, -6, 32, 30, () => j.fechar(), { icone: "menu_button_cancel", is: 0.42 });
        SERVIDORES.forEach((v, i) => {
            const y = alto - 79 - 88 * i, uso = i === servidor();
            sprite(j.c, "Linha", "menu_squad_square", 0, y, -2, 304, 80, 5, [0.2, 0.2, 0.2, 0.2]);
            texto(j.c, "Nome", doIdioma(v.titulo), -48, y + 20, -4, 190, 24, 19, 5, { alinha: 513, cor: AMARELO }); texto(j.c, "Sobre", doIdioma(v.sobre), -48, y - 12, -4, 190, 36, 13, 5, { alinha: 513, quebra: true });
            const yb = v.meu ? y + 17 : y; if (uso) texto(j.c, "EmUso", L("Em uso", "In use"), 99, yb, -4, 84, 24, 17, 5, { cor: VERDE }); else botaoUI(j.c, "Usar", "verde", L("Usar", "Use"), 99, yb, -4, 84, v.meu ? 30 : 34, () => { j.fechar(); trocarServidor(i); }, { tam: 18 });
            if (v.meu) botaoUI(j.c, "Excluir", "vermelho", L("Excluir", "Delete"), 99, y - 18, -4, 84, 28, () => { j.fechar(); excluirServidor(i); }, { tam: 15 });
        });
        if (pode) botaoUI(j.c, "Adicionar", "roxo", L("Adicionar servidor", "Add server"), 0, -alto + 82, -4, 220, 36, () => { j.fechar(); novoServidor(); }, { tam: 17 });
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
        painel.servidor = botaoUI(t, "Servidor", "roxo", rotuloServidor(), -2, -246, -4, 232, 32, escolherServidor, { tam: 15 }).texto; lugarServidor(); pintarRede();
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
    const nomeModo = e => e.modo === "normal" ? L("Batalha normal", "Normal battle") : e.modo === "roleta" ? L("Modificador aleatório", "Random modifier") : e.m.nome;
    const descModo = e => e.modo === "normal" ? L("Sem nenhum modificador.", "No modifiers.") : e.modo === "roleta" ? L("A roleta decide quando os dois entrarem.", "The roulette decides once both players join.") : e.m.desc;
    // 1) quem convida escolhe
    function escolherModo(amigo, aoEscolher) {
        const j = janela("TT2_Modo", 340, 300, L("Tipo de batalha", "Battle type"), -330, null); j.escolha = true;
        botaoUI(j.c, "Fechar", "vermelho", null, 145, 129, -6, 32, 30, () => j.fechar(), { icone: "menu_button_cancel", is: 0.42 });
        texto(j.c, "Contra", L("Contra ", "Against ") + amigo, 0, 88, -3, 300, 24, 18, 5);
        const op = (y, est, tit, sub, f) => { botaoUI(j.c, "Opcao", est, tit, 0, y, -4, 290, 36, f, { tam: 19 }); texto(j.c, "Sub", sub, 0, y - 26, -4, 300, 16, 11, 5, { cor: [0.85, 0.88, 1] }); };
        op(58, "verde", L("Normal", "Normal"), L("Do jeito que o jogo sempre foi", "The way the game has always been"), () => { j.fechar(); aoEscolher({ modo: "normal" }); });
        op(-2, "roxo", L("Aleatório", "Random"), MODIF.filter(m => m.pronto).length < 2 && !simulado() ? L("Em breve", "Coming soon") : L("Você gira a roleta e os dois veem o resultado", "You spin the roulette and both see the result"), () => { const ps = MODIF.filter(m => m.pronto); if (ps.length < 2 && !simulado()) return som("erro"); j.fechar(); aoEscolher({ modo: "roleta", m: ps[Math.floor(Math.random() * ps.length)] }); });
        op(-62, "amarelo", L("Escolher modificador", "Choose a modifier"), L("Você decide a regra da batalha", "You decide the battle rule"), () => { j.fechar(); escolherModificador(amigo, aoEscolher); });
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
    { const m = C("PreBattleController").method("HandleOnGoClick", 0), cb = new NativeCallback((eu, mi) => { try { if (jogador().method("get_activeTeam").invoke().method("get_Count").invoke() < 1) { log("GO sem time: ignorado"); som("erro"); return; } m.invokeRaw(eu); } catch (e) { log("GO", e); } }, "void", ["pointer", "pointer"]);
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
    const COMBINADO = "1", ETIQUETA = /~TT2M(\d)([fr])(\d)$/;
    const lerRegra = n => { const x = ETIQUETA.exec(n || ""); if (!x || x[1] !== COMBINADO) return null; const m = MODIF.find(k => k.tipo === Number(x[3])); return m ? { modo: x[2] === "f" ? "fixo" : "roleta", m } : null; };
    const etiqueta = e => e && e.m && e.modo !== "normal" ? `~TT2M${COMBINADO}${e.modo === "fixo" ? "f" : "r"}${e.m.tipo}` : "";
    const txt = o => !o || o.isNull() ? null : new Il2Cpp.String(o.handle).content;
    const tabela = o => { const h = breve(foto.method("SetPlayerCustomProperties", 1).parameters[0].type.class.alloc()); h.method(".ctor", 0).invoke(); for (const k in o) h.method("set_Item", 2).invoke(S(k), S(o[k])); return h; };
    const lerProp = (dono, k) => { try { const h = dono.method("get_CustomProperties").invoke(); if (h.isNull()) return null; return txt(h.method("get_Item", 1).invoke(S(k))); } catch (e) { return null; } };
    const sala = () => { const r = foto.method("get_CurrentRoom", 0).invoke(); return r.isNull() ? null : r; };
    const outroJogador = () => { try { const l = foto.method("get_PlayerListOthers", 0).invoke(); return l.isNull() || l.length < 1 ? null : l.get(0); } catch (e) { return null; } };
    function temMod() { const o = outroJogador(); return !!o && lerProp(o, "TT2M") === COMBINADO; }
    function marcarMod() {
        try { const p = lista(jogador().method("get_activeParty").invoke()), i = p.map((c, k) => uidChip(c.field("_modChip").value) === CHIP_NOVO ? k : -1).filter(k => k >= 0).join(",") || "-1"; foto.method("SetPlayerCustomProperties", 1).invoke(tabela({ TT2M: COMBINADO, TT2C: String(i) })); } catch (e) { log("marcar mod", e); }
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
        if (e.modo !== "normal") icone(j.c, e.modo === "fixo" ? e.m.tipo : null, 0, 36, -4, 66); if (e.modo === "roleta") texto(j.c, "Q", "?", 0, 36, -8, 40, 40, 36, 5, { cor: AMARELO });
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
        limparRegra(); const r = sala(), e = r ? lerRegra(txt(r.method("get_Name").invoke())) : null; log("sala: regra", e ? e.modo + " " + e.m.nome : "nenhuma", "| adversario com mod:", temMod());
        // os dois convidaram ao mesmo tempo: o jogo larga a minha sala e entra na do outro, com a regra dele. Avisa, senao parece defeito
        const minha = T.memoria.minhaSala; T.memoria.minhaSala = null;
        if (r && minha && Date.now() - minha.t < 180000 && !foto.method("get_IsMasterClient", 0).invoke() && etiqueta(minha.e) !== etiqueta(e)) { const o = outroJogador(), q = (o && txt(o.method("get_NickName").invoke())) || L("seu amigo", "your friend"); log("convites cruzados: valeu o do outro"); avisoSala(L("Vocês dois convidaram. Valeu o convite de ", "You both invited. Using the invite from ") + q + ": " + nomeModo(e || { modo: "normal" }) + "."); }
        if (!e) return;
        const o = outroJogador(), quem = (o && txt(o.method("get_NickName").invoke())) || L("Seu amigo", "Your friend");
        if (!temMod()) return avisoSala(L("Seu amigo está sem o nosso apk ou com versão antiga: batalha normal.", "Your friend doesn't have our app or has an old version: normal battle."));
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
    //  AVISO DE ATUALIZACAO: a cada versao publicada, mudar VERSAO_MOD e por as novidades dela em NOVIDADES.
    //  Cada versao aparece uma vez so; quem pulou varias ve uma janela para cada, da mais antiga para a mais nova.
    // =====================================================================================================
    const VERSAO_MOD = 12, NOVIDADES = {
        9: [["Trocador de Boneco: a troca agora aparece igual nos dois celulares.", "Fig Flipper: swaps now show the same on both phones."],
            ["Convites: se seu amigo já te convidou, o jogo pergunta antes de entrar.", "Invites: if your friend already invited you, the game asks first."],
            ["O jogo agora avisa quando o mod é atualizado.", "The game now tells you when the mod is updated."]],
        10: [["Na tela inicial, a atualização agora entra na hora, sem fechar o jogo.", "On the title screen, updates now apply right away, without closing the game."],
            ["Em qualquer outro lugar, um aviso pede para fechar e abrir o jogo.", "Anywhere else, a notice asks you to close and reopen the game."],
            ["Quem pulou alguma versão vê as novidades de todas.", "If you skipped versions, you see what changed in each one."]],
        11: [["Música de batalha: agora dá para adicionar as suas músicas, em Configurações.", "Battle music: you can now add your own songs, in Settings."],
            ["Escolha uma só ou ligue o sorteio e marque as que podem tocar.", "Pick just one, or turn on shuffle and check the ones you want."]],
        12: [["Corrigido: os botões de Configurações apareciam por cima da janela de música.", "Fixed: Settings buttons were showing on top of the music window."]]
    };
    let avisosLigados = true; paradas.push(() => { avisosLigados = false; });
    const semCarregar = () => { try { return !achar("LoadingScreenCover").length && !C("GUICamera").method("get_instance").invoke().isNull(); } catch (e) { return false; } };
    const telaLivre = () => { try { return !janelas.length && !emBatalha && /City/i.test(cena()) && semCarregar(); } catch (e) { return false; } };
    const vista = () => PP.method("GetInt", 2).invoke(S("TT2MOD_NOVIDADE"), 0), marcarVista = v => { PP.method("SetInt", 2).invoke(S("TT2MOD_NOVIDADE"), v); PP.method("Save", 0).invoke(); };
    const faltaVer = () => { const v = vista(); return Object.keys(NOVIDADES).map(Number).filter(n => n > v && n <= VERSAO_MOD).sort((a, b) => a - b).slice(-6); };
    function mostrarNovidade() {
        const f = faltaVer(); if (!f.length) return; const v = f[0], mais = f.length > 1;
        const j = perguntar(L("Mod atualizado!", "Mod updated!"), L("Versão ", "Version ") + v + "\n\n" + NOVIDADES[v].map(n => "- " + L(n[0], n[1])).join("\n\n") + (!mais && dono() && notaAntes ? "\n\n(teste: " + notaAntes.slice(0, 90) + ")" : ""), mais ? L("Próxima", "Next") : L("Entendi", "Got it"), null, mais ? mostrarNovidade : null, { h: 340, tam: 17 });
        if (j) { marcarVista(v); log("novidades da versao", v); }
    }
    function esperarNovidades() { setTimeout(() => nativo(() => { try {
        if (!avisosLigados || !faltaVer().length) return; if (telaLivre()) mostrarNovidade(); esperarNovidades();
    } catch (e) { log("novidades", e); } }), 1500); }
    esperarNovidades();
    // caixinha no canto, some sozinha
    function caixinha(s, ms) {
        const g = vazio(C("GUICamera").method("get_instance").invoke().method("get_anchorLowerRight").invoke(), "TT2_Atualizacao", -104, 92, -480, 5), fim = Date.now() + ms;
        try { sprite(trans(g), "Fundo", "color_white", 0, 0, 0, 196, 40, 5, [0.2, 0.2, 0.2, 0.2], [0, 0, 0, 0.7]); } catch (e) { }   // onde a imagem nao existe fica so o texto
        texto(trans(g), "Texto", s, 0, 0, -2, 184, 36, 15, 5, { quebra: true, min: 8 });
        animar("caixinha", () => { if (!T.vivo(g)) return false; if (avisosLigados && Date.now() < fim) return true; destruir(g); return false; }); paradas.push(() => destruir(g));
    }
    // ---- versao nova baixada com o jogo aberto: o apk so grava o arquivo; quem troca (na tela inicial) ou avisa e o mod ----
    const pastaMod = C("UnityEngine.Application").method("get_persistentDataPath").invoke().content, ARQ_MOD = pastaMod + "/tt2novo.js", ARQ_MARCA = pastaMod + "/tt2novo_marca.json";
    const cabecalho = () => { let f = null; try { f = new File(ARQ_MOD, "rb"); const u = new Uint8Array(f.readBytes(120)); let s = ""; for (const x of u) { if (x === 10) break; s += String.fromCharCode(x); } const m = /^\/\/TT2MOD v=(\d+) sha=([0-9a-f]{64})$/.exec(s.trim()); return m ? { v: Number(m[1]), sha: m[2] } : null; } catch (e) { return null; } finally { if (f) try { f.close(); } catch (e) { } } };
    const lerMod = () => { const c = cabecalho(), b = c && arq.ler(ARQ_MOD); if (!b) return null; const u = new Uint8Array(b); let i = 0; while (i < 200 && u[i] !== 10) i++; if (Checksum.compute("sha256", b.slice(i + 1)) !== c.sha) return null; const t = arq.lerTexto(ARQ_MOD); return { v: c.v, fonte: t.slice(t.indexOf("\n") + 1) }; };
    const marcaRuim = () => { try { return JSON.parse(arq.lerTexto(ARQ_MARCA)) || {}; } catch (e) { return {}; } };
    // a tela inicial fica DENTRO da cena da cidade e nao da para reconhecer pelo nome: troca na hora enquanto o jogador ainda nao andou
    let andou = false, casa = null; T.gancho("CityCharacter", "MoveToTappedPoint", 1, { entra() { andou = true; } }); T.gancho("LoadingScreenCover", "Awake", 0, { entra() { andou = false; casa = null; } });
    const ARQ_NOTA = pastaMod + "/tt2_atualiza.txt", dono = () => !!T.memoria.apk && T.memoria.apk.tipo === "junto", notaAntes = (() => { try { return arq.lerTexto(ARQ_NOTA) || ""; } catch (e) { return ""; } })();
    const anotar = x => { log("atualizacao:", x); try { arq.gravar(ARQ_NOTA, `v${VERSAO_MOD}: ${x}`); } catch (e) { } };   // para saber depois por que nao trocou na hora
    function olharAndou() { try { if (andou || !/City/i.test(cena()) || !semCarregar()) return; const ps = achar("CityCharacter").map(c => { const p = trans(goDe(c)).method("get_position").invoke(); return [c.handle.toString(), p.field("x").value, p.field("y").value]; });
        if (!casa) { casa = new Map(ps.map(p => [p[0], p])); return; } for (const p of ps) { const q = casa.get(p[0]); if (q && Math.hypot(p[1] - q[1], p[2] - q[2]) > 20) andou = true; } } catch (e) { log("andou", e); } }
    const porQueNao = () => { try { return emBatalha ? "em batalha" : !/City/i.test(cena()) ? "tela " + cena() : andou ? "ja andou" : null; } catch (e) { return String(e.message || e); } };   // null = pode trocar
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
        if (!andou && Date.now() - ini < 120000) olharAndou(); const c = cabecalho(); if (!c || c.v <= VERSAO_MOD || marcaRuim().ruim === c.v) return olhar(2000);
        if (!semCarregar()) return olhar(500);
        const nao = porQueNao(); if (!nao) {
            if (janelas.length) { vez = 0; return olhar(700); }   // mexendo nos saves: espera fechar
            if (!vez) { vez = Date.now(); caixinha(L("Atualizando o mod...", "Updating the mod..."), 6000); return olhar(1500); }
            const p = lerMod(); if (p && p.v === c.v) { anotar("trocou na hora para a " + c.v); trocarMod(p); return; } vez = 0; anotar("arquivo da " + c.v + " incompleto"); return ++falhas < 3 ? olhar(10000) : undefined;
        }
        caixinha(L("Atualização pronta! Feche e abra o jogo para atualizar.", "Update ready! Close and reopen the game to update.") + (dono() ? `\n(${nao})` : ""), 8000); anotar(`pediu para reabrir (${nao})`); log("versao nova esperando o jogo reabrir:", c.v);
    } catch (e) { log("aviso de atualizacao", e); anotar("erro: " + (e.message || e)); } }), ms); olhar(3000); }

    T.memoria.t = { caixinha, porQueNao, abrirMusicas, abrirChips, marcarMod, lerRegra, etiqueta, lerProp, tabela, temMod, prepararOnline, convidarAmigo, avisarHack, consertarBoneco, conferirSave, chipNovo, darChip, lerPontos, jogador, lista, convidarSimulado, escolherModo, escolherModificador, convites, pintarConvites, prepararRegra, resultadoRoleta, irParaBatalhaSimulada, MODIF, abrirMissoes, escolherDia, mudarDias, nativo, escolherServidor, trocarServidor, arrumarPausa, abrirEdicao, fecharEdicao, mexer, abrirSaves, botaoSaves, janelas, cliques, avisoVeterano, achar, goDe, trans, nome };   // para testar pelo PC
    if (achar("BattleController").length) { emBatalha = true; ajustarFator(); }
    for (const o of C("UnityEngine.Object").method("FindObjectsOfType", 1).invoke(C("DebugEditorOnly").type.object)) { const g = goDe(o); if (nome(g) !== "Debug") tratar(g); }
    for (const p of C("UnityEngine.Object").method("FindObjectsOfType", 1).invoke(C("PauseScreen").type.object)) arrumarPausa(p);
})();
