// Modo demonstração: simula o servidor no próprio aparelho para testar
// o fluxo trocando de "pessoa". Não usar para o sorteio de verdade.
(function () {
  const CHAVE = "divino-presente-demo-v3";
  // Exemplo (inventado) do formato que o robô grava em estatisticas/desejos; aparece com ?demo&admin&exemplo-desejos.
  const EXEMPLO_DESEJOS = {
    atualizadoEm: "2026-12-10T06:00:00.000Z", minimo: 5, pessoas: 42,
    geral: { itens: [{ nome: "perfume", n: 9 }, { nome: "chocolate", n: 7 }, { nome: "livro", n: 6 }], categorias: [{ nome: "Perfume feminino", n: 8 }, { nome: "Tubo de M&M’s para presente", n: 7 }] },
    grupos: [{ faixa: "adulto", pessoas: 18, itens: [{ nome: "perfume", n: 6 }], categorias: [{ nome: "Perfume feminino", n: 7 }, { nome: "Kit skincare e maquiagem", n: 5 }] }],
    porValor: [{ rotulo: "R$ 31 a 50", pessoas: 15, categorias: [{ nome: "Tubo de M&M’s para presente", n: 5 }] }],
  };
  const PESSOAS = [
    { uid: "u1", nome: "Você (organizador)" },
    { uid: "u2", nome: "Vó Maria" },
    { uid: "u3", nome: "Tio João" },
    { uid: "u4", nome: "Prima Ana" },
    { uid: "u5", nome: "Pedro" },
    { uid: "u6", nome: "Visitante novo (ainda não entrou)" },
  ];

  function hojeMais(dias) {
    const d = new Date(); d.setDate(d.getDate() + dias);
    return d.toISOString().slice(0, 10);
  }

  function semente() {
    const ps = [
      ["p1", "u1", "Éber", "Livro devocional ou uma caneca bonita", "Sabedoria no trabalho novo", "adulto", "calça 42", "", "G", "42"],
      ["p2", "u2", "Vó Maria", "Manta para o sofá, cor clara", "Saúde para toda a família", "60mais", "", "Doces e perfume forte", "M", "36"],
      ["p3", "u3", "Tio João", "Camisa polo ou um vinho", "Pela viagem de janeiro", "adulto", "", "", "M", "41"],
      ["p4", "u4", "Ana", "Kit de chás ou um livro de receitas", "", "adulto", "", "Café", "", ""],
      ["p5", "u5", "Pedro", "Fone de ouvido simples", "Pelas provas da faculdade", "adolescente", "", "Roupa social", "M", "40"],
    ];
    return {
      atual: "u1",
      logado: true,
      eventos: {
        demo1: {
          nome: "Amigo Secreto da Família 2026", valor: "até R$ 80", dataRevelacao: hojeMais(25),
          organizadorUid: "u1", status: "aberto", compraram: 0,
          participantes: ps.map(([id, uid, nome, desejos, oracao, faixa, tamanhos, evitar, roupa, calcado], i) => ({
            id, uid, nome, desejos, oracao, faixa, tamanhos, evitar, roupa, calcado, comprou: false, uidsAnteriores: [], acessoReiniciado: false, ordem: i,
          })),
          pares: {}, conversas: {},
        },
      },
      usuarios: { u1: ["demo1"], u2: ["demo1"], u3: ["demo1"], u4: ["demo1"], u5: ["demo1"] },
    };
  }

  let mem = null;
  function ler() {
    if (mem) return mem;
    try { mem = JSON.parse(localStorage.getItem(CHAVE)) || semente(); } catch { mem = semente(); }
    return mem;
  }
  function gravar() { try { localStorage.setItem(CHAVE, JSON.stringify(mem)); } catch {} }

  const erro = (m) => { throw new Error(m); };
  const espera = () => new Promise((r) => setTimeout(r, 250));
  const rid = () => Math.random().toString(36).slice(2, 10);

  function ev(id) { return ler().eventos[id] || erro("Esse amigo secreto não existe."); }
  function eu(e, uid) { return e.participantes.find((p) => p.uid === uid); }
  function exigirEu(e, uid) { return eu(e, uid) || erro("Você não está neste amigo secreto."); }
  function amigoDe(e, pid) { return e.pares[pid] || erro("O sorteio ainda não foi feito."); }
  // "como": agir como um dependente meu (criança / sem celular)
  function persona(e, u, como) {
    const me = exigirEu(e, u);
    if (!como || como === me.id) return me;
    const p = e.participantes.find((x) => x.id === como);
    if (!p || p.responsavel !== me.id) erro("Você não é responsável por essa pessoa.");
    return p;
  }

  const ouvintes = [];
  function uid() {
    const s = ler();
    return s.logado ? s.atual : null;
  }
  function usuario() {
    const u = uid();
    return u ? { uid: u, nome: PESSOAS.find((p) => p.uid === u).nome, email: "demo+" + u + "@exemplo.com" } : null;
  }
  function avisar() { ouvintes.forEach((cb) => cb(usuario())); }

  // "Joãozinho > Éber": nome que precisa de responsável, e quem é o responsável
  function criarVagasDemo(e, linhas, excluir) {
    const vistos = new Set(), novas = [], semResponsavel = [];
    for (const linha of linhas || []) {
      const [a, b] = String(linha || "").split(">");
      const nome = String(a || "").trim().slice(0, 40), resp = String(b || "").trim().slice(0, 40);
      if (!nome || vistos.has(nome.toLowerCase()) || (excluir && nome.toLowerCase() === excluir.toLowerCase())) continue;
      vistos.add(nome.toLowerCase());
      novas.push({ id: "vaga_" + rid(), uid: null, vaga: true, nome, resp, desejos: "", oracao: "", comprou: false, uidsAnteriores: [], acessoReiniciado: false });
    }
    e.participantes.push(...novas);
    const porNome = (n) => e.participantes.find((p) => !p.responsavel && !p.respVaga && !p.resp && p.nome.toLowerCase() === n.toLowerCase());
    novas.forEach((v) => {
      if (v.resp) { const r = porNome(v.resp); if (r && r !== v) v.respVaga = r.id; else semResponsavel.push(v.nome); }
      delete v.resp;
    });
    return { total: novas.length, semResponsavel };
  }
  // quem foi indicado como responsável assume as crianças ao abrir o grupo
  function assumirDemo(e, me) {
    const nomes = [];
    if (e.status !== "aberto") return nomes;
    let livres = 4 - e.participantes.filter((p) => p.responsavel === me.id).length;
    e.participantes.forEach((p) => { if (p.vaga && p.respVaga === me.id && livres > 0) { p.vaga = false; p.responsavel = me.id; delete p.respVaga; p.id = "dep_" + rid(); livres--; nomes.push(p.nome); } });
    return nomes;
  }

  const acoes = {
    criarEvento(u, d) {
      if (!d.nome || !d.meuNome || !d.dataRevelacao) erro("Preencha nome, seu nome e data.");
      const id = "ev" + rid();
      ler().eventos[id] = {
        nome: d.nome, valor: d.valor || "", dataRevelacao: d.dataRevelacao, organizadorUid: u,
        status: "aberto", compraram: 0, pares: {}, conversas: {},
        participantes: [{ id: "p" + rid(), uid: u, nome: d.meuNome, desejos: "", oracao: "", comprou: false, uidsAnteriores: [], acessoReiniciado: false }],
      };
      const { semResponsavel } = criarVagasDemo(ler().eventos[id], d.nomes, String(d.meuNome));
      (ler().usuarios[u] = ler().usuarios[u] || []).push(id);
      return { eventId: id, semResponsavel };
    },
    verEvento(u, d) {
      const e = ev(d.eventId), me = eu(e, u);
      const base = { id: d.eventId, nome: e.nome, valor: e.valor, dataRevelacao: e.dataRevelacao, status: e.status, total: e.participantes.length };
      if (!me) return { ...base, souParticipante: false, acessoRemovido: e.participantes.some((p) => (p.uidsAnteriores || []).includes(u)),
        vagas: e.status === "aberto" ? e.participantes.filter((p) => p.vaga && !p.respVaga).map((p) => ({ id: p.id, nome: p.nome })) : [] };
      const org = e.organizadorUid === u;
      const assumidas = assumirDemo(e, me);
      const dados = (p) => ({ id: p.id, nome: p.nome, dependente: p !== me, desejos: p.desejos || "", oracao: p.oracao || "", faixa: p.faixa || "", roupa: p.roupa || "", calcado: p.calcado || "", tamanhos: p.tamanhos || "", evitar: p.evitar || "", contribuir: p.contribuir !== false, comprou: !!p.comprou, acessoReiniciado: p === me ? me.acessoReiniciado : false });
      const pessoas = [me, ...e.participantes.filter((p) => p.responsavel === me.id)].map(dados);
      const nomePid = (pid) => (e.participantes.find((x) => x.id === pid) || {}).nome || "?";
      return {
        ...base, souParticipante: true, souOrganizador: org,
        compraram: org ? e.compraram : undefined,
        participantes: e.participantes.map((p) => ({ id: p.id, nome: p.nome, aguardandoAcesso: org && !p.responsavel && !p.vaga ? !p.uid : undefined, vaga: !!p.vaga, email: org && p.uid ? "demo+" + p.uid + "@exemplo.com" : undefined, responsavel: p.responsavel ? nomePid(p.responsavel) : p.respVaga ? nomePid(p.respVaga) : "", responsavelId: p.respVaga || "", esperaResponsavel: !!(p.vaga && p.respVaga), meuDependente: p.responsavel === me.id })),
        eu: pessoas[0], pessoas, assumidas, pendentes: e.participantes.filter((p) => p.vaga).map((p) => p.nome),
      };
    },
    vincular(u, d) {
      const e = ev(d.eventId);
      if (e.status !== "aberto") erro("O sorteio já foi feito; não dá mais para entrar.");
      if (eu(e, u)) return { nome: eu(e, u).nome };
      const v = e.participantes.find((p) => p.id === d.vagaId && p.vaga);
      if (!v) erro("Esse nome já foi escolhido por outra pessoa. Se for você, fale com o organizador.");
      if (v.respVaga) erro("Esse nome é de alguém que entra pelo responsável. Fale com o organizador.");
      v.vaga = false; v.uid = u;
      (ler().usuarios[u] = ler().usuarios[u] || []).push(d.eventId);
      return { nome: v.nome };
    },
    adicionarNomes(u, d) {
      const e = ev(d.eventId);
      if (e.organizadorUid !== u) erro("Só o organizador pode cadastrar nomes.");
      if (e.status !== "aberto") erro("Depois do sorteio não dá mais para adicionar pessoas.");
      const r = criarVagasDemo(e, d.nomes);
      if (!r.total) erro("Escreva pelo menos um nome.");
      return r;
    },
    definirResponsavel(u, d) {
      const e = ev(d.eventId);
      if (e.organizadorUid !== u) erro("Só o organizador pode fazer isso.");
      if (e.status !== "aberto") erro("Depois do sorteio não dá mais para mudar.");
      const v = e.participantes.find((p) => p.id === d.vagaId && p.vaga) || erro("Essa pessoa já se identificou.");
      if (!d.responsavelId) { delete v.respVaga; return { ok: true }; }
      const r = e.participantes.find((p) => p.id === d.responsavelId);
      if (!r || r === v || r.responsavel || r.respVaga) erro("Escolha outra pessoa como responsável.");
      v.respVaga = r.id;
      return { ok: true };
    },
    removerParticipante(u, d) {
      const e = ev(d.eventId), me = exigirEu(e, u);
      if (e.organizadorUid !== u) erro("Só o organizador pode remover pessoas.");
      if (e.status !== "aberto") erro("Depois do sorteio não dá mais para remover. Se precisar, refaça o sorteio depois de ajustar.");
      if (d.id === me.id) erro("O organizador não pode se remover; se quiser, exclua o grupo.");
      e.participantes = e.participantes.filter((p) => p.id !== d.id);
      return { ok: true };
    },
    adicionarDependente(u, d) {
      const e = ev(d.eventId), me = exigirEu(e, u);
      if (e.status !== "aberto") erro("Depois do sorteio não dá mais para adicionar pessoas.");
      const n = String(d.nome || "").trim().slice(0, 40); if (!n) erro("Escreva o nome.");
      if (e.participantes.filter((p) => p.responsavel === me.id).length >= 4) erro("Cada responsável pode ter até 4 pessoas vinculadas.");
      const id = "dep_" + rid();
      e.participantes.push({ id, uid: null, nome: n, responsavel: me.id, desejos: "", oracao: "", comprou: false, uidsAnteriores: [], acessoReiniciado: false });
      return { id };
    },
    removerDependente(u, d) {
      const e = ev(d.eventId), me = exigirEu(e, u);
      if (e.status !== "aberto") erro("Depois do sorteio não dá mais para remover.");
      e.participantes = e.participantes.filter((p) => !(p.id === d.depId && p.responsavel === me.id));
      return { ok: true };
    },
    entrar(u, d) {
      const e = ev(d.eventId);
      if (e.status !== "aberto") erro("O sorteio já foi feito; não dá mais para entrar.");
      if (!d.nome || !String(d.nome).trim()) erro("Preencha o seu nome.");
      const ja = eu(e, u); if (ja) return { participanteId: ja.id };
      const p = { id: "p" + rid(), uid: u, nome: String(d.nome).trim().slice(0, 40), desejos: "", oracao: "", comprou: false, uidsAnteriores: [], acessoReiniciado: false };
      e.participantes.push(p);
      (ler().usuarios[u] = ler().usuarios[u] || []).push(d.eventId);
      return { participanteId: p.id };
    },
    salvarPerfil(u, d) {
      const me = persona(ev(d.eventId), u, d.como);
      me.desejos = String(d.desejos || "").slice(0, 600);
      me.oracao = String(d.oracao || "").slice(0, 400);
      me.faixa = ["", "crianca", "adolescente", "adulto", "60mais"].includes(d.faixa) ? d.faixa : "";
      me.tamanhos = String(d.tamanhos || "").slice(0, 100);
      me.roupa = String(d.roupa || "").slice(0, 12);
      me.calcado = String(d.calcado || "").slice(0, 2);
      me.evitar = String(d.evitar || "").slice(0, 200);
      me.contribuir = d.contribuir !== false && d.contribuir !== "nao";
      return { ok: true };
    },
    sortear(u, d) {
      const e = ev(d.eventId);
      if (e.organizadorUid !== u) erro("Só o organizador pode sortear.");
      if (!d.refazer && e.status !== "aberto") erro("O sorteio já foi feito.");
      if (d.refazer) { e.pares = {}; e.conversas = {}; e.lidos = {}; e.participantes.forEach((p) => { p.comprou = false; }); e.compraram = 0; }
      const pend = e.participantes.filter((p) => p.vaga).map((p) => p.nome);
      if (pend.length) erro(`Ainda falta se identificar: ${pend.join(", ")}. Peça para tocarem no próprio nome pelo link, ou remova da lista.`);
      const ids = e.participantes.map((p) => p.id);
      if (ids.length < 3) erro("São necessários pelo menos 3 participantes.");
      // um dependente nunca tira o próprio responsável
      const resp = Object.fromEntries(e.participantes.map((p) => [p.id, p.responsavel || ""]));
      let ok = false;
      for (let t = 0; t < 5000 && !ok; t++) {
        for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
        ok = ids.every((id, i) => resp[id] !== ids[(i + 1) % ids.length]);
      }
      if (!ok) erro("Não foi possível sortear com essas pessoas (crianças demais para o mesmo responsável). Adicione mais participantes.");
      e.pares = {};
      ids.forEach((id, i) => { e.pares[id] = ids[(i + 1) % ids.length]; });
      e.status = "sorteado";
      return { ok: true, total: ids.length };
    },
    meuAmigo(u, d) {
      const e = ev(d.eventId), me = persona(e, u, d.como);
      const a = e.participantes.find((p) => p.id === amigoDe(e, me.id));
      return { nome: a.nome, desejos: a.desejos, oracao: a.oracao, faixa: a.faixa || "", roupa: a.roupa || "", calcado: a.calcado || "", tamanhos: a.tamanhos || "", evitar: a.evitar || "" };
    },
    marcarCompra(u, d) {
      const e = ev(d.eventId), me = persona(e, u, d.como);
      if (me.comprou !== !!d.comprou) { me.comprou = !!d.comprou; e.compraram += me.comprou ? 1 : -1; }
      return { ok: true };
    },
    enviarMensagem(u, d) {
      const e = ev(d.eventId), me = persona(e, u, d.como);
      if (e.status !== "sorteado") erro("O correio abre depois do sorteio.");
      const t = String(d.texto || "").trim().slice(0, 500); if (!t) erro("Escreva a mensagem.");
      let alvo, de;
      if (d.para === "amigo") { alvo = amigoDe(e, me.id); de = "quemTirou"; } else { alvo = me.id; de = "amigo"; }
      (e.conversas[alvo] = e.conversas[alvo] || []).push({ de, texto: t, em: Date.now() });
      return { ok: true };
    },
    caixaPostal(u, d) {
      const e = ev(d.eventId), me = persona(e, u, d.como), a = amigoDe(e, me.id);
      const ler2 = (id, euSou) => (e.conversas[id] || []).map((m) => ({ texto: m.texto, em: m.em, minha: m.de === euSou }));
      const l = (e.lidos = e.lidos || {});
      const lido = (id, campo) => (l[id] || {})[campo] || 0;
      return { comAmigo: ler2(a, "quemTirou"), comQuemMeTirou: ler2(me.id, "amigo"),
        leitura: { amigo: { eu: lido(a, "quemTirou"), outro: lido(a, "alvo") }, quemMeTirou: { eu: lido(me.id, "alvo"), outro: lido(me.id, "quemTirou") } } };
    },
    marcarLido(u, d) {
      const e = ev(d.eventId), me = persona(e, u, d.como);
      const alvo = d.aba === "amigo" ? amigoDe(e, me.id) : me.id, campo = d.aba === "amigo" ? "quemTirou" : "alvo";
      const l = (e.lidos = e.lidos || {}); (l[alvo] = l[alvo] || {})[campo] = Math.min(Number(d.em) || Date.now(), Date.now());
      return { ok: true };
    },
    reenviarAcesso(u, d) {
      const e = ev(d.eventId);
      if (e.organizadorUid !== u) erro("Só o organizador pode reenviar acesso.");
      const p = e.participantes.find((x) => x.id === d.participanteId) || erro("Participante não encontrado.");
      if (p.uid === u) erro("Você não pode reiniciar o seu próprio acesso.");
      if (p.uid) p.uidsAnteriores.push(p.uid);
      p.uid = null; p.token = rid() + rid(); p.acessoReiniciado = true;
      return { token: p.token };
    },
    resgatarAcesso(u, d) {
      const e = ev(d.eventId);
      if (eu(e, u)) erro("Esta conta já participa deste grupo.");
      const p = e.participantes.find((x) => x.token && x.token === d.token) || erro("Link de acesso inválido ou já usado.");
      p.uid = u; delete p.token;
      (ler().usuarios[u] = ler().usuarios[u] || []).push(d.eventId);
      return { ok: true, nome: p.nome };
    },
    avisoVisto(u, d) { exigirEu(ev(d.eventId), u).acessoReiniciado = false; return { ok: true }; },
    meusEventos(u) {
      const ids = [...new Set(ler().usuarios[u] || [])];
      return { eventos: ids.filter((id) => { const e = ler().eventos[id]; return e && e.status !== "cancelado" && eu(e, u); })
        .map((id) => { const e = ler().eventos[id]; return { id, nome: e.nome, valor: e.valor, dataRevelacao: e.dataRevelacao, status: e.status, souOrganizador: e.organizadorUid === u }; }) };
    },
    excluirEvento(u, d) {
      const e = ev(d.eventId);
      if (e.organizadorUid !== u) erro("Só o organizador pode excluir o grupo.");
      e.status = "cancelado";
      return { ok: true };
    },
    sairEvento(u, d) {
      const e = ev(d.eventId), me = exigirEu(e, u);
      if (e.organizadorUid === u) erro("O organizador não pode sair; se quiser, exclua o grupo.");
      if (e.status !== "aberto") erro("Depois do sorteio não dá mais para sair.");
      e.participantes = e.participantes.filter((p) => p !== me && p.responsavel !== me.id);
      ler().usuarios[u] = (ler().usuarios[u] || []).filter((x) => x !== d.eventId);
      return { ok: true };
    },
  };

  const api = {
    demo: true,
    pessoas: PESSOAS,
    pessoaAtual: () => ler().atual,
    trocarPessoa(u) { ler().atual = u; ler().logado = true; gravar(); avisar(); },
    reiniciarDemo() { mem = semente(); gravar(); avisar(); },
    usuario,
    aoMudarLogin(cb) { ouvintes.push(cb); setTimeout(() => cb(usuario()), 0); },
    async entrarGoogle() { await espera(); ler().logado = true; gravar(); avisar(); },
    async sair() { ler().logado = false; gravar(); avisar(); },
    // painel do administrador na demonstração: aparece com ?demo&admin, com os números do grupo de exemplo
    souAdmin: () => !!usuario() && /[?&]admin\b/.test(location.search),
    async estatisticas() {
      await espera();
      const evs = Object.values(ler().eventos || {});
      const status = { aberto: 0, sorteado: 0, arquivado: 0, cancelado: 0 };
      evs.forEach((e) => { if (e.status in status) status[e.status]++; });
      const hoje = new Date().toLocaleDateString("sv-SE");
      const revelados = evs.filter((e) => e.status === "sorteado" && (e.dataRevelacao || "9999") <= hoje).length;
      return { grupos: evs.length, status, revelados,
        criados7: evs.length, sorteados7: status.sorteado, em: Date.now() };
    },
    // Na demonstração não há robô: o painel mostra o exemplo de como os totais aparecem.
    // Na demonstração não há robô: ?exemplo-uso mostra como os números de uso aparecem.
    async usoDoApp() {
      await espera();
      if (!/[?&]exemplo-uso\b/.test(location.search)) return null;
      const dia = (i) => new Date(Date.now() - i * 864e5).toISOString().slice(0, 10);
      const historico = Array.from({ length: 20 }, (_, i) => ({ data: dia(19 - i), total: 1500 + i * 20, ativos1: 60 + ((i * 37) % 90), ativos7: 400 - i * 5, ativos30: 1100 }));
      return { hoje: { ...historico[19], novos1: 12, novos7: 140, novos30: 900, voltaram7: 165 }, historico, atualizadoEm: Date.now() };
    },
    async estatisticasDesejos() {
      await espera();
      return /[?&]exemplo-desejos\b/.test(location.search) ? EXEMPLO_DESEJOS : null;
    },
    async valoresDosGrupos() {
      await espera();
      return Object.values(ler().eventos || {}).filter((e) => e.status !== "cancelado").map((e) => String(e.valor || ""));
    },
    // lembretes simulados
    async lembretesSuportados() { return true; },
    lembretesEstado() { try { const v = localStorage.getItem("dp-lembretes-demo"); return v === "sim" ? "ativo" : v === "bloqueado" ? "bloqueado" : "inativo"; } catch { return "inativo"; } },
    async ativarLembretes() {
      await espera();
      // ?bloquear-notificacoes simula o celular que nega a permissão (Samsung Internet com notificações desligadas).
      if (/[?&]bloquear-notificacoes/.test(location.search)) { try { localStorage.setItem("dp-lembretes-demo", "bloqueado"); } catch {} throw new Error("As notificações estão bloqueadas neste celular. Veja logo abaixo como liberar."); }
      try { localStorage.setItem("dp-lembretes-demo", "sim"); } catch {} return { ok: true };
    },
    async desativarLembretes() { await espera(); try { localStorage.removeItem("dp-lembretes-demo"); } catch {} return { ok: true }; },
  };
  for (const [nome, f] of Object.entries(acoes)) {
    api[nome] = async (d = {}) => {
      const u = uid(); // quem tocou, no momento do toque
      await espera();
      if (!u) erro("Entre com sua conta Google.");
      const r = JSON.parse(JSON.stringify(f(u, d)));
      gravar();
      return r;
    };
  }
  window.DemoAPI = api;
})();
