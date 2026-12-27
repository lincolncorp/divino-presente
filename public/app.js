// Divino Presente — interface
(function () {
  const VERSAO = "202612272330";
  let api = null;
  let usuario = null;
  const estado = { revelado: {}, abaCorreio: "amigo", como: {} };

  // Marca: presente com laço e uma estrela (Belém) no topo.
  const MARCA = `<svg viewBox="0 0 120 120" aria-hidden="true" class="logo">
    <defs><linearGradient id="lgCaixa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F07A5C"/><stop offset="1" stop-color="#D4573F"/></linearGradient></defs>
    <path d="M60 6l4.2 9.8L74 20l-9.8 4.2L60 34l-4.2-9.8L46 20l9.8-4.2z" fill="#F2B33D"/>
    <rect x="22" y="58" width="76" height="52" rx="14" fill="url(#lgCaixa)"/>
    <rect x="16" y="44" width="88" height="22" rx="11" fill="#F07A5C"/>
    <rect x="53" y="44" width="14" height="66" rx="4" fill="#F2B33D"/>
    <path d="M60 46c-8-14-28-18-28-6 0 9 16 8 28 6zM60 46c8-14 28-18 28-6 0 9-16 8-28 6z" fill="none" stroke="#F2B33D" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>
  </svg>`;

  // ---------- utilidades ----------
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const nl = (s) => esc(s).replace(/\n/g, "<br>");
  const base = () => location.href.split("#")[0].split("?")[0] + (api && api.demo && location.search.includes("demo") ? "?demo" : "");
  const linkEvento = (id) => `${base()}#/e/${id}`;
  // api.whatsapp.com preserva acentos e símbolos melhor que wa.me (que corrompe emojis no WhatsApp Desktop/Web)
  const whats = (t) => `https://api.whatsapp.com/send?text=${encodeURIComponent(t)}`;
  const valorTexto = (v) => (/^\s*\d/.test(v || "") ? `R$ ${String(v).trim()}` : v);
  const fmtData = (d) => (d ? d.split("-").reverse().join("/") : "");

  function diasAte(data) {
    const [a, m, d] = data.split("-").map(Number);
    const alvo = new Date(a, m - 1, d);
    const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    return Math.round((alvo - hoje) / 864e5);
  }
  function textoContagem(data) {
    const n = diasAte(data);
    if (n > 1) return `Faltam ${n} dias`;
    if (n === 1) return "É amanhã!";
    if (n === 0) return "É hoje! 🎉";
    return "A revelação já aconteceu";
  }
  function versiculoDoDia() {
    const V = window.VERSICULOS, hoje = new Date();
    const dia = Math.floor((hoje - new Date(hoje.getFullYear(), 0, 0)) / 864e5);
    return V[dia % V.length];
  }
  function versiculoPessoal(semente) {
    let h = 0; for (const c of semente) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return window.VERSICULOS[h % window.VERSICULOS.length];
  }
  // ---------- tema por época (muda sozinho pela data; o processo é sempre o mesmo) ----------
  function domingoDePascoa(ano) { // algoritmo de Meeus/Jones/Butcher
    const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100, d = Math.floor(b / 4), e = b % 4;
    const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    const mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(ano, mes - 1, dia);
  }
  function temaPara(dataStr) {
    const d = dataStr ? new Date(...dataStr.split("-").map((n, i) => Number(n) - (i === 1 ? 1 : 0))) : new Date();
    const m = d.getMonth() + 1, dia = d.getDate();
    if (m === 12 || (m === 11 && dia >= 15) || (m === 1 && dia <= 6)) return "natal";
    const p = domingoDePascoa(d.getFullYear()), dif = (d - p) / 864e5;
    if (dif >= -40 && dif <= 1) return "pascoa";
    return "ano";
  }
  const NOME_TEMA = { natal: "Natal", pascoa: "Páscoa", ano: "" };
  const COR_TEMA = { natal: "#0E2F25", pascoa: "#6E5BD6", ano: "#EFE8DD" };
  function aplicarTema(t) {
    document.documentElement.dataset.tema = t;
    const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = COR_TEMA[t];
  }
  // enfeites discretos do topo (estrela e enfeites no Natal; sol e pedra rolada na Páscoa; presente no resto do ano)
  function enfeite(t) {
    if (t === "natal") return `<svg class="enfeite" viewBox="0 0 160 150" aria-hidden="true">
      <defs><radialGradient id="enfV" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".25" stop-color="#C8323A"/><stop offset="1" stop-color="#6E1219"/></radialGradient>
      <radialGradient id="enfD" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".25" stop-color="#E2B04F"/><stop offset="1" stop-color="#8A5F17"/></radialGradient></defs>
      <line x1="96" y1="0" x2="96" y2="46" stroke="#D9B26A" stroke-width="1.5"/><rect x="89" y="44" width="14" height="10" rx="2" fill="#D9B26A"/><circle cx="96" cy="86" r="32" fill="url(#enfV)"/>
      <line x1="140" y1="0" x2="140" y2="100" stroke="#D9B26A" stroke-width="1.5"/><rect x="134" y="98" width="12" height="8" rx="2" fill="#D9B26A"/><circle cx="140" cy="124" r="18" fill="url(#enfD)"/>
      <path d="M36 20c1 12 2 13 14 14-12 1-13 2-14 14-1-12-2-13-14-14 12-1 13-2 14-14z" fill="#E2B04F"/></svg>`;
    if (t === "pascoa") return `<svg class="enfeite" viewBox="0 0 160 150" aria-hidden="true">
      <defs><radialGradient id="enfS" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FFE6A6"/><stop offset=".55" stop-color="#FFB86B"/><stop offset="1" stop-color="#FF8A5B" stop-opacity="0"/></radialGradient>
      <radialGradient id="enfP" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".3" stop-color="#C9B8F2"/><stop offset="1" stop-color="#4E3CA8"/></radialGradient></defs>
      <circle cx="96" cy="92" r="80" fill="url(#enfS)"/><path d="M56 150v-40q0-30 30-30t30 30v40z" fill="#3B2C8C"/><path d="M70 150v-34q0-20 16-20t16 20v34z" fill="#FFE6A6" opacity=".9"/><circle cx="136" cy="128" r="22" fill="url(#enfP)"/></svg>`;
    return `<svg class="enfeite" viewBox="0 0 160 150" aria-hidden="true"><rect x="60" y="56" width="80" height="70" rx="14" fill="#E9D9BE"/><rect x="93" y="56" width="14" height="70" fill="#B07A2A"/><path d="M100 56c-16-30-40-24-30-8 6 8 30 8 30 8zm0 0c16-30 40-24 30-8-6 8-30 8-30 8z" fill="#B07A2A"/></svg>`;
  }
  function blocoContador(data) {
    const n = diasAte(data);
    if (n < 2) return `<div class="contagem contador"><span class="contador-txt">${textoContagem(data)}</span></div>`;
    const pct = Math.max(6, Math.min(100, 100 - (n / 45) * 100));
    return `<div class="contagem contador"><span class="contador-num">${n}</span>
      <span class="contador-info"><b>dias até a revelação</b><small>${fmtData(data)}</small><i class="barra"><i style="width:${pct.toFixed(0)}%"></i></i></span></div>`;
  }

  // ---------- sequência de oração (guardada só neste celular) ----------
  const hojeISO = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const chaveOracao = (evId, pid) => `dp-ore:${evId}:${pid}`;
  function diasOrados(evId, pid) { try { return JSON.parse(localStorage.getItem(chaveOracao(evId, pid)) || "[]"); } catch { return []; } }
  function marcarOracao(evId, pid) {
    const dias = new Set(diasOrados(evId, pid)); dias.add(hojeISO());
    try { localStorage.setItem(chaveOracao(evId, pid), JSON.stringify([...dias].slice(-60))); } catch {}
  }
  function sequenciaOracao(evId, pid) {
    const dias = new Set(diasOrados(evId, pid)); let n = 0; const d = new Date();
    if (!dias.has(hojeISO(d))) d.setDate(d.getDate() - 1);
    while (dias.has(hojeISO(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function blocoSequencia(evId, pid) {
    const dias = new Set(diasOrados(evId, pid)), letras = ["D", "S", "T", "Q", "Q", "S", "S"];
    const semana = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return d; });
    const n = sequenciaOracao(evId, pid), oreiHoje = dias.has(hojeISO());
    return `<div class="sequencia" aria-label="Dias em que você orou nesta semana">${semana.map((d) => `<span class="${dias.has(hojeISO(d)) ? "orou" : ""}"><i>${CORACAO}</i><small>${letras[d.getDay()]}</small></span>`).join("")}</div>
      <div class="oracao-acoes">${n ? `<span class="selo">${n} ${n === 1 ? "dia" : "dias seguidos"}</span>` : ""}
      <button class="btn orei" data-acao="orei" ${oreiHoje ? "disabled" : ""}>${oreiHoje ? "✓ Orou hoje" : "Orei hoje"}</button></div>`;
  }
  const CORACAO = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z"/></svg>`;

  const blocoVersiculo = ([ref, txt]) => `<blockquote class="versiculo">${esc(txt)}<cite>${esc(ref)} · ARC</cite></blockquote>`;

  // Aviso no topo da tela, grande e com contraste; um por vez.
  function aviso(msg, tipo = "ok") {
    document.querySelectorAll(".toast").forEach((x) => x.remove());
    const t = document.createElement("div");
    t.className = "toast " + tipo;
    t.setAttribute("role", tipo === "erro" ? "alert" : "status");
    t.innerHTML = `<span class="toast-icone">${tipo === "erro" ? "!" : "✓"}</span><span>${esc(msg)}</span>`;
    document.body.appendChild(t);
    setTimeout(() => t.classList.add("sai"), 3800);
    setTimeout(() => t.remove(), 4300);
  }

  function janela(html) {
    return new Promise((ok) => {
      const f = document.createElement("div");
      f.className = "fundo";
      f.innerHTML = `<div class="janela">${html}</div>`;
      document.body.appendChild(f);
      f.addEventListener("click", (e) => {
        const b = e.target.closest("[data-resp]");
        if (b) { f.remove(); ok(b.dataset.resp); }
      });
    });
  }
  // Ajuda para quem organiza: os dois jeitos de cadastrar, crianças e o resto
  const TEXTO_AJUDA = `
    <div class="ajuda-texto">
      <h3>❓ Como funciona</h3>
      <p>Há <b>dois jeitos</b> de montar o amigo secreto, e dá para usar os dois juntos:</p>
      <div class="ajuda-item"><b>1. Você cadastra os nomes</b>
        <p>Ao criar o grupo (ou depois, em "Cadastrar nomes na lista"), escreva um nome por linha. Mande o link: cada pessoa entra com o Google, <b>acha o próprio nome e toca em "Sou eu"</b>. Ninguém precisa digitar nada.</p></div>
      <div class="ajuda-item"><b>2. Cada um se cadastra</b>
        <p>Mande o link no grupo do WhatsApp. Quem não estiver na lista toca em <b>"Não achou seu nome?"</b> e entra informando como a família o chama.</p></div>
      <div class="ajuda-item"><b>👶 Crianças e quem não tem celular</b>
        <p>O pai, a mãe ou outro responsável adiciona a pessoa em "Crianças e quem não tem celular". Pelo botão <b>"Ver como"</b>, ele preenche os desejos dela, vê quem ela tirou e cuida do presente. No sorteio, <b>a criança nunca tira o próprio responsável</b>. Na lista aparece assim: "Joãozinho (responsável: Éber)". <b>Quer cadastrar as crianças você mesmo?</b> Coloque o nome na lista e toque em <b>"👶 Responsável"</b> ao lado dele para escolher quem cuida dela (atalho: escreva "Joãozinho &gt; Éber"). Quando o responsável abrir o link, a criança fica ligada a ele automaticamente.</p></div>
      <div class="ajuda-item"><b>🎲 Sorteio</b>
        <p>Só você, que organiza, sorteia. O botão libera quando todos os nomes da lista tiverem se identificado (ou forem removidos). <b>Nem você vê quem tirou quem</b>: cada um vê só o próprio amigo. Se precisar, dá para refazer o sorteio.</p></div>
      <div class="ajuda-item"><b>✏️ Correções</b>
        <p>Alguém tocou no nome errado? Use <b>Remover</b> na lista e cadastre o nome de novo. Você também vê o e-mail de quem já entrou (só você vê).</p></div>
      <div class="ajuda-item"><b>🙏 Durante o período</b>
        <p>Cada um ora pela pessoa que tirou, conversa pelo correio secreto (anônimo) e marca "já comprei". Use "Compartilhar no grupo" para mandar o versículo do dia.</p></div>
      <div class="linha"><button class="btn" data-resp="sim">Entendi</button></div>
    </div>`;
  // Ajuda para quem está chegando: achar o nome, preencher, cadastrar filhos
  const TEXTO_AJUDA_PARTICIPANTE = `
    <div class="ajuda-texto">
      <h3>❓ Como participar</h3>
      <div class="ajuda-item"><b>1. Entre no grupo</b>
        <p>Se o seu nome aparecer em <b>"Ache seu nome na lista"</b>, toque em <b>"Sou eu"</b>. Se não aparecer, use <b>"Não achou seu nome?"</b> e escreva como a família te chama. Não precisa de senha: você entra com a sua conta Google.</p></div>
      <div class="ajuda-item"><b>2. Conte o que gostaria de ganhar</b>
        <p>Em "Meus desejos", escreva algumas ideias de presente. Se quiser, coloque a faixa de idade, os tamanhos (roupa e calçado), o que prefere não ganhar e um pedido de oração. Só quem tirar você vai ver.</p></div>
      <div class="ajuda-item"><b>👶 Tem filhos ou alguém sem celular?</b>
        <p>Em <b>"Crianças e quem não tem celular"</b>, adicione o nome de cada um. Se o organizador já cadastrou a criança e indicou você como responsável, <b>ela aparece com você sozinha</b>: não precisa adicionar de novo. Depois, no botão <b>"Ver como"</b>, escolha o nome da criança para preencher os desejos dela. No sorteio, <b>a criança nunca tira você</b>.</p></div>
      <div class="ajuda-item"><b>🎁 Depois do sorteio</b>
        <p>Toque para ver quem você tirou. Ninguém mais vê, nem o organizador. Ore por essa pessoa, veja os desejos e as ideias de presente e marque <b>"Já comprei"</b>. Pelo correio secreto, você manda mensagens sem dizer quem é. Para ver quem cada criança tirou, use "Ver como".</p></div>
      <div class="ajuda-item"><b>✏️ Errou alguma coisa?</b>
        <p>Tocou no nome errado? Peça ao organizador para remover e entre de novo. Os seus desejos você pode mudar quando quiser.</p></div>
      <div class="linha"><button class="btn" data-resp="sim">Entendi</button></div>
    </div>`;
  const mostrarAjuda = (tipo) => janela(tipo === "participante" ? TEXTO_AJUDA_PARTICIPANTE : TEXTO_AJUDA);
  const botaoAjudaParticipante = `<button class="btn secundario btn-ajuda" type="button" data-ajuda="participante">❓ Como participar</button>`;

  const avisarSemResponsavel = (nomes) => {
    if (nomes && nomes.length) setTimeout(() => aviso(`Não achei o responsável de: ${nomes.join(", ")}. Toque em "Responsável" ao lado do nome para escolher.`), 1600);
  };

  // Confirmação bem visível de que a pessoa entrou no sorteio
  const listaNomes = (ns) => ns.length < 2 ? ns.join("") : ns.slice(0, -1).join(", ") + " e " + ns[ns.length - 1];
  const boasVindas = (nomeGrupo, nome, deps = []) => janela(`
    <div class="boas-vindas">
      <div class="bv-icone">🎉</div>
      <h3>Pronto, ${esc(nome)}!<br>${deps.length ? `Você e ${esc(listaNomes(deps))} entraram no sorteio` : "Você entrou no sorteio"}</h3>
      <p class="bv-grupo">${esc(nomeGrupo)}</p>
      ${deps.length ? `<p class="bv-deps">👶 <b>${esc(listaNomes(deps))}</b> já ${deps.length > 1 ? "estavam cadastrados e agora estão ligados" : "estava cadastrado(a) e agora está ligado(a)"} a você. <b>Não precisa cadastrar de novo.</b></p>` : ""}
      <p>Agora é só esperar o organizador sortear. Depois, abra este mesmo link para ver quem você tirou.</p>
      <p><b>Enquanto isso:</b> conte o que você gostaria de ganhar. Só quem tirar você vai ver.</p>
      <div class="linha"><button class="btn grande" data-resp="sim">Contar o que eu gostaria de ganhar</button></div>
    </div>`);

  const confirmar = (msg, sim = "Confirmar") =>
    janela(`<p>${msg}</p><div class="linha"><button class="btn secundario" data-resp="nao">Cancelar</button><button class="btn" data-resp="sim">${esc(sim)}</button></div>`).then((r) => r === "sim");

  document.addEventListener("click", (e) => { const a = e.target.closest && e.target.closest("a[data-loja]"); if (a) medir("clique_presente", { loja: a.dataset.loja, origem: a.dataset.origem || "ideia" }); });
  const medir = (n, p) => { try { window.Medicao && window.Medicao.medir(n, p); } catch {} };

  // ---------- nomes repetidos ----------
  // "João", "joao " e "Joaõ" contam como o mesmo nome; nomes de 5+ letras aceitam 1 letra diferente.
  const normNome = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  function distancia(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  const nomesParecidos = (a, b) => {
    const x = normNome(a), y = normNome(b);
    if (!x || !y) return false;
    return x === y || (Math.min(x.length, y.length) >= 5 && distancia(x, y) <= 1);
  };
  const quemE = (p) => `<b>${esc(p.nome)}</b>${p.responsavel ? ` <small>(responsável: ${esc(p.responsavel)})</small>` : p.vaga ? ` <small>(cadastrado pelo organizador)</small>` : ""}`;
  // Pessoas da lista com nome igual ou parecido
  const iguais = (lista, nome) => (lista || []).filter((p) => nomesParecidos(p.nome, nome));
  // Pede confirmação quando o nome já existe. true = pode seguir.
  async function confirmarRepetidos(achados) {
    if (!achados.length) return true;
    return confirmar(`⚠️ <b>Esse nome já está na lista:</b><br>${achados.map(([novo, ja]) =>
      `• ${quemE(ja)}${normNome(novo) !== normNome(ja.nome) ? ` <small>(parecido com "${esc(novo)}")</small>` : ""}`).join("<br>")}
      <br><br>Se for a mesma pessoa, ela <b>já está no sorteio</b> e não precisa ser cadastrada de novo.<br>Deseja adicionar mesmo assim?`, "Adicionar mesmo assim");
  }
  // Pares de nomes parecidos dentro do próprio grupo (para conferir antes do sorteio)
  function paresParecidos(lista) {
    const pares = [];
    for (let i = 0; i < lista.length; i++) for (let j = i + 1; j < lista.length; j++)
      if (nomesParecidos(lista[i].nome, lista[j].nome)) pares.push([lista[i], lista[j]]);
    return pares;
  }

  async function tentar(fn, botao, esperando = "Aguarde…") {
    const txt = botao && botao.innerHTML;
    if (botao) { botao.disabled = true; botao.innerHTML = esperando; }
    try { return await fn(); }
    catch (e) { aviso(e.message || "Algo deu errado.", "erro"); return undefined; }
    finally { if (botao && document.body.contains(botao)) { botao.disabled = false; botao.innerHTML = txt; } }
  }

  const app = () => $("#app");
  const carregando = () => { app().innerHTML = `<div class="carregando"><div class="giro"></div></div>`; };

  // ---------- roteamento ----------
  // Normal: usa o #/ da URL. Na demonstração publicada, a rota fica em memória.
  let rotaMem = "#/";
  const memoria = () => !!window.ROTA_EM_MEMORIA;
  const hashAtual = () => (memoria() ? rotaMem : location.hash);
  function ir(h) {
    if (memoria()) { rotaMem = h; render(); } else location.hash = h;
  }
  function rota() {
    const h = hashAtual().replace(/^#\/?/, "").split("/");
    if (h[0] === "e" && h[1] && h[2] === "acesso" && h[3]) return { tela: "acesso", id: h[1], token: h[3] };
    if (h[0] === "e" && h[1]) return { tela: "evento", id: h[1] };
    if (h[0] === "criar") return { tela: "criar" };
    if (h[0] === "admin" || (!h[0] && /[?&]admin\b/.test(location.search))) return { tela: "admin" };
    return { tela: "inicio" };
  }

  // ---------- app na Play Store ----------
  // Preencha quando o app estiver publicado; vazio = o aviso não aparece (exceto com ?banner=1, para testar).
  const LINK_PLAY = "";
  // Teste fechado da Play: quem entra no grupo vira testador e pode instalar o app antes de todos.
  const GRUPO_TESTE = "https://groups.google.com/g/testadores-divino-presente";
  const LINK_TESTE = "https://play.google.com/apps/testing/br.com.lincolncorp.divinopresente";
  (function marcarOrigem() {
    try { if (/[?&]origem=app\b/.test(location.search)) localStorage.setItem("dp-no-app", "1"); } catch {}
  })();
  function dentroDoApp() {
    try { if (localStorage.getItem("dp-no-app") === "1") return true; } catch {}
    return document.referrer.startsWith("android-app://");
  }
  function mostrarAvisoApp() {
    const forcar = /[?&]banner=1\b/.test(location.search);
    if (!forcar && ((!LINK_PLAY && !LINK_TESTE) || !/Android/i.test(navigator.userAgent))) return false;
    if (dentroDoApp()) return false;
    try { const ate = Number(localStorage.getItem("dp-aviso-app-ate") || 0); if (!forcar && Date.now() < ate) return false; } catch {}
    return true;
  }
  const avisoApp = () => !mostrarAvisoApp() ? "" : LINK_PLAY ? `
    <section class="cartao aviso-app" id="avisoApp">
      <div class="aviso-app-topo"><span class="aviso-app-icone">${MARCA}</span>
        <div><h3>Baixe o app Divino Presente</h3>
        <p class="pequeno">No app você recebe lembretes: <b>orar pelo pedido</b> de quem você tirou e <b>não esquecer o presente</b>. Um aviso por dia, no máximo.</p></div></div>
      <a class="btn grande" href="${esc(LINK_PLAY)}" target="_blank" rel="noopener" data-acao-app="baixar">Baixar na Play Store</a>
      <button class="btn secundario" data-acao-app="depois">Agora não, continuar no site</button>
    </section>` : `
    <section class="cartao aviso-app" id="avisoApp">
      <div class="aviso-app-topo"><span class="aviso-app-icone">${MARCA}</span>
        <div><h3>Quer o app no Android antes de todo mundo?</h3>
        <p class="pequeno">Seja testador do app Divino Presente. É grátis e leva 1 minuto. Você só precisa estar com a sua conta Google no celular.</p></div></div>
      <ol class="pequeno passos-teste">
        <li><a href="${esc(GRUPO_TESTE)}" target="_blank" rel="noopener" data-acao-app="grupo">Entre no grupo de testadores</a> (toque em <b>Participar do grupo</b>).</li>
        <li>Depois, <a href="${esc(LINK_TESTE)}" target="_blank" rel="noopener" data-acao-app="teste">ative o teste e instale o app</a> pela Play Store.</li>
      </ol>
      <button class="btn secundario" data-acao-app="depois">Agora não</button>
    </section>`;
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-acao-app]"); if (!b) return;
    if (b.dataset.acaoApp === "grupo") return; // o passo 2 continua visível
    try { localStorage.setItem("dp-aviso-app-ate", String(Date.now() + 14 * 864e5)); } catch {}
    if (b.dataset.acaoApp === "depois") { e.preventDefault(); const c = $("#avisoApp"); if (c) c.remove(); }
  });

  // ---------- lembretes ----------
  function cartaoLembretes() {
    if (!api.lembretesEstado) return "";
    const st = api.lembretesEstado();
    const corpo = st === "ativo"
      ? `<p><b>✓ Lembretes ligados neste celular.</b></p><p class="pequeno">De manhã, um convite para orar por quem você tirou; mais perto da data, um lembrete do presente. No máximo um aviso por dia, e nunca com o nome do seu amigo.</p>
         <button class="mini" data-acao="desligarLembretes">Desligar lembretes</button>`
      : st === "bloqueado"
        ? `<p class="pequeno"><b>As notificações estão bloqueadas neste celular.</b> Para receber os lembretes:</p>
           <ol class="pequeno passos-lembrete">${/SamsungBrowser/i.test(navigator.userAgent)
             ? `<li>No Samsung Internet, toque em <b>☰ → Configurações → Sites e downloads → Notificações</b> e permita <b>divino-presente.web.app</b>.</li>
                <li>Nas <b>Configurações do celular → Aplicativos → Samsung Internet → Notificações</b>, deixe ligado.</li>`
             : `<li>Toque no <b>cadeado 🔒</b> ao lado do endereço do site → <b>Permissões</b> (ou Configurações do site) → <b>Notificações → Permitir</b>.</li>
                <li>Nas <b>Configurações do celular → Aplicativos</b>, abra o seu navegador → <b>Notificações</b> e deixe ligado.</li>`}
             <li>Volte aqui e toque em <b>Tentar de novo</b>.</li></ol>
           <p class="pequeno"><b>Tem o app Divino Presente instalado?</b> Aí quem decide as notificações deste site é o app: ligue os lembretes por ele, ou em <b>Configurações do celular → Aplicativos → Divino Presente → Notificações → Permitir</b>.</p>
           <button class="btn" data-acao="ligarLembretes">Tentar de novo</button>`
        : st === "sem-suporte"
          ? `<p class="pequeno">Este navegador não recebe lembretes. No iPhone, toque em <b>Compartilhar → Adicionar à Tela de Início</b> e abra pelo ícone.</p>`
          : `<p class="pequeno">Receba um convite de manhã para <b>orar pelo pedido</b> de quem você tirou e, mais perto da data, um lembrete para <b>comprar o presente</b>. No máximo um aviso por dia, e nunca com o nome do seu amigo.</p>
             <button class="btn" data-acao="ligarLembretes">Ligar lembretes</button>`;
    return `<section class="cartao" id="lembretes"><h3>🔔 Lembretes</h3>${corpo}</section>`;
  }

  // Escuta de mudanças do grupo aberto. Para economizar leituras do banco (plano grátis):
  // - a escuta continua ligada enquanto a pessoa está no mesmo grupo (só sair dele desliga);
  // - a tela se atualiza sozinha no máximo a cada 15 s;
  // - com o app em segundo plano não atualiza; atualiza uma vez ao voltar, se algo mudou.
  const INTERVALO_AUTO = 15000;
  const escuta = { id: null, ev: null, status: "", parar: null, tempo: null, pendente: false, ultima: 0 };
  function pararGrupo() {
    if (escuta.parar) escuta.parar();
    clearTimeout(escuta.tempo);
    Object.assign(escuta, { id: null, ev: null, parar: null, tempo: null, pendente: false });
    if (api && api.pararEscutas) api.pararEscutas();
  }
  function mudouNoGrupo() {
    clearTimeout(escuta.tempo);
    if (document.hidden) { escuta.pendente = true; return; }
    const espera = Math.max(1500, escuta.ultima + INTERVALO_AUTO - Date.now());
    escuta.tempo = setTimeout(() => {
      if (!escuta.ev) return;
      escuta.ultima = Date.now();
      atualizarSozinho(escuta.ev, escuta.status);
    }, espera);
  }
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && escuta.pendente) { escuta.pendente = false; mudouNoGrupo(); }
  });
  function escutarGrupo(ev) {
    if (!api.observarEvento) return;
    if (escuta.id !== ev.id) { pararGrupo(); escuta.ultima = 0; }
    else if (escuta.parar) escuta.parar();
    Object.assign(escuta, { id: ev.id, ev, status: ev.status });
    escuta.parar = api.observarEvento(ev.id, mudouNoGrupo, !!ev.souParticipante);
  }
  // Depois de uma ação dentro do grupo (remover, definir responsável, adicionar nomes),
  // redesenha a tela sem voltar ao topo: a pessoa continua no ponto da lista onde estava.
  async function renderNoLugar() {
    const y = window.scrollY;
    await render({ manterRolagem: true });
    window.scrollTo(0, y);
  }
  async function atualizarSozinho(ev, statusAntes) {
    if (Date.now() - (estado.ultimoRender || 0) < 3000) return;           // fui eu mesmo que mudei
    const ativo = document.activeElement;
    const digitando = ativo && /^(INPUT|TEXTAREA|SELECT)$/.test(ativo.tagName) && ativo.value;
    if (digitando || document.querySelector(".fundo") || estado.revelado[ev.id + ":" + (ev.atual && ev.atual.id)]) {
      aviso("O grupo foi atualizado. Toque em ↻ para ver.", "ok"); return;
    }
    const y = window.scrollY;
    await render({ manterRolagem: true });
    window.scrollTo(0, y);
    const novo = rota();
    if (novo.tela === "evento" && novo.id === ev.id) aviso(statusAntes === "aberto" && $("#revelacao") ? "O sorteio foi feito! Toque para ver quem você tirou." : "O grupo foi atualizado.");
  }

  async function render(op = {}) {
    estado.evAtual = null;
    if (estado.rota !== location.hash) { // trocou de tela: fecha janelas e tour abertos
      document.querySelectorAll(".fundo, .tour").forEach((f) => f.remove());
      estado.rota = location.hash;
    }
    const r = rota();
    // fora do grupo que está sendo escutado, desliga a escuta (no mesmo grupo ela continua)
    if (escuta.id && !(r.tela === "evento" && r.id === escuta.id)) pararGrupo();
    estado.ultimoRender = Date.now();
    if (!op.manterRolagem) window.scrollTo(0, 0);
    barraDemo();
    app().onclick = null; app().onchange = null;
    aplicarTema(temaPara());
    if (!usuario) { pararGrupo(); return telaLogin(r); }
    carregando();
    if (r.tela === "criar") return telaCriar();
    if (r.tela === "evento") return telaEvento(r.id);
    if (r.tela === "acesso") return telaAcesso(r.id, r.token);
    if (r.tela === "admin" && souAdmin()) return telaAdmin();
    return telaInicio();
  }

  // ---------- telas ----------
  function telaLogin(r) {
    const convite = r.tela !== "inicio";
    app().innerHTML = `
      <section class="capa">
        <div class="marca">${MARCA}</div><h1>Divino <span>presente</span></h1>
        <p class="subtitulo">Amigo secreto da família</p>
        <p>${convite ? "Você foi convidado para um amigo secreto! Entre para participar." : "Sorteio justo, em segredo, com a Palavra de Deus abençoando cada presente."}</p>
        <button class="btn grande google" id="entrar"><span class="g">G</span> Entrar com Google</button>
        <p class="pequeno">Sem senha para decorar. Seu celular fica lembrado.</p>
      </section>
      ${convite ? "" : `<section class="cartao">
        <h3>Como funciona</h3>
        <ol class="passos">
          <li>Crie o amigo secreto e mande o link no grupo do WhatsApp.</li>
          <li>Cada pessoa entra pelo próprio celular e diz o que gostaria de ganhar.</li>
          <li>O sorteio é feito em segredo: nem quem organizou sabe quem tirou quem.</li>
        </ol>
      </section>`}
      ${blocoVersiculo(versiculoDoDia())}`;
    $("#entrar").onclick = (e) => tentar(() => api.entrarGoogle(), e.currentTarget);
  }

  const STATUS = { aberto: "Aguardando sorteio", sorteado: "Sorteio feito", arquivado: "Encerrado" };

  async function telaInicio() {
    const r = await tentar(() => api.meusEventos());
    if (!r) {
      app().innerHTML = `<section class="cartao alerta"><h3>Não consegui carregar seus grupos</h3>
        <p>Seus grupos continuam salvos. Pode ser a conexão: verifique a internet e tente de novo.</p>
        <button class="btn" data-acao="recarregar">Tentar de novo</button></section>${rodape()}`;
      app().onclick = (e) => { if (e.target.closest("[data-acao=recarregar]")) render(); };
      ligarRodape();
      return;
    }
    const evs = r.eventos || [];
    const primeiro = (usuario.nome || "").split(" ")[0];
    const cartaoGrupo = (e) => `
      <article class="grupo" data-id="${esc(e.id)}">
        <a class="grupo-abrir" href="#/e/${esc(e.id)}">
          <span class="grupo-nome">${esc(e.nome)}</span>
          <span class="grupo-info">${e.semDetalhes ? "Toque em Abrir para ver os detalhes · " : ""}${e.dataRevelacao ? "📅 " + fmtData(e.dataRevelacao) + " · " : ""}${STATUS[e.status] || ""}${e.souOrganizador ? " · você organiza" : ""}</span>
        </a>
        <div class="grupo-acoes">
          <a class="btn pequeno-btn" href="#/e/${esc(e.id)}">Abrir</a>
          ${e.status === "aberto" ? `<a class="btn secundario pequeno-btn whats-txt" target="_blank" rel="noopener" href="${whats(textoConvite(e))}">Convidar</a>` : ""}
          ${e.souOrganizador
            ? `<button class="mini perigo" data-acao="excluirGrupo" data-id="${esc(e.id)}" data-nome="${esc(e.nome)}">Excluir</button>`
            : e.status === "aberto" ? `<button class="mini perigo" data-acao="sairGrupo" data-id="${esc(e.id)}" data-nome="${esc(e.nome)}">Sair</button>` : ""}
        </div>
      </article>`;
    app().innerHTML = `
      <header class="topo hero">${enfeite(temaPara())}
        <div class="hero-linha"><span class="marca-texto">divino <i>presente</i></span></div>
        <p class="sobrancelha">${NOME_TEMA[temaPara()] ? "Tempo de " + NOME_TEMA[temaPara()] : "Amigo secreto"}</p>
        <h1 class="hero-titulo">Olá${primeiro ? ", " + esc(primeiro) : ""}!</h1>
        <p class="conta">Conectado como <b>${esc(usuario.email || usuario.nome || "")}</b></p></header>
      ${avisoApp()}
      ${evs.map((e) => cartaoFaltaSortear(e, true)).join("")}
      ${evs.length ? `
        <section class="cartao">
          <h3>Meus amigos secretos (${evs.length})</h3>
          ${evs.map(cartaoGrupo).join("")}
        </section>
        <a class="btn secundario" href="#/criar">➕ Criar outro amigo secreto</a>`
      : `
        <section class="cartao">
          <h3>Você ainda não participa de nenhum</h3>
          <p class="suave">Crie um agora ou abra o link que mandaram no grupo da família.</p>
          <a class="btn grande" href="#/criar">➕ Criar amigo secreto</a>
        </section>`}
      ${blocoVersiculo(versiculoDoDia())}
      ${rodape()}`;
    app().onclick = async (ev) => {
      const b = ev.target.closest("[data-acao]"); if (!b) return;
      const { id, nome } = b.dataset;
      if (b.dataset.acao === "excluirGrupo") {
        if (!(await confirmar(`Excluir <b>${esc(nome)}</b>?<br><br>O grupo deixa de funcionar para todos os participantes, inclusive o sorteio e as mensagens. Isso não pode ser desfeito.`, "Excluir grupo"))) return;
        if (await tentar(() => api.excluirEvento({ eventId: id }), b)) { aviso("Grupo excluído."); render(); }
      }
      if (b.dataset.acao === "sairGrupo") {
        if (!(await confirmar(`Sair de <b>${esc(nome)}</b>?<br><br>Seu nome e sua lista de desejos saem do grupo.`, "Sair do grupo"))) return;
        if (await tentar(() => api.sairEvento({ eventId: id }), b)) { aviso("Você saiu do grupo."); render(); }
      }
    };
    ligarRodape();
  }

  function telaCriar() {
    const ano = new Date().getMonth() === 11 && new Date().getDate() > 24 ? new Date().getFullYear() + 1 : new Date().getFullYear();
    app().innerHTML = `
      <header class="topo"><a href="#/" class="voltar">‹ Voltar</a><h2>Novo amigo secreto</h2>
        <button class="btn secundario btn-ajuda" type="button" data-ajuda>❓ Como funciona</button></header>
      <form class="cartao" id="f">
        <label>Nome do amigo secreto<input name="nome" required maxlength="60" value="Amigo Secreto da Família ${ano}"></label>
        <label>Seu nome (como a família te chama)<input name="meuNome" required maxlength="40" value="${esc((usuario.nome || "").split(" ")[0])}"></label>
        <label>Data da revelação<input name="dataRevelacao" type="date" required value="${ano}-12-24"></label>
        <label>Valor sugerido<input name="valor" maxlength="30" placeholder="ex.: até R$ 80"></label>
        <label>Quem vai participar? <small>(opcional — um nome por linha)</small>
          <textarea name="nomes" rows="5" placeholder="Vó Maria&#10;Tio João&#10;Joãozinho &gt; Tio João"></textarea></label>
        <p class="pequeno">Cada pessoa abre o link, acha o próprio nome e toca em <b>"Sou eu"</b>. Quem não estiver na lista pode entrar informando o nome.</p>
        <p class="pequeno">👶 <b>Criança ou quem não tem celular?</b> Depois de criar, toque em <b>"Responsável"</b> ao lado do nome e escolha quem cuida dela. Atalho: escreva <b>Joãozinho &gt; Éber</b>.</p>
        <button class="btn grande" type="submit">Criar e convidar</button>
      </form>`;
    $("#f").onsubmit = async (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(e.target));
      d.nomes = String(d.nomes || "").split(/\n|,|;/).map((n) => n.trim()).filter(Boolean);
      const r = await tentar(() => api.criarEvento(d), e.target.querySelector("button[type=submit]"), "Criando seu grupo…");
      if (r) { medir("grupo_criado"); avisarSemResponsavel(r.semResponsavel); ir(`#/e/${r.eventId}`); }
    };
  }

  async function telaAcesso(id, token) {
    const r = await tentar(() => api.resgatarAcesso({ eventId: id, token }));
    if (r) aviso(`Acesso recuperado, ${r.nome}! 🙌`);
    ir(`#/e/${id}`);
  }

  async function telaEvento(id) {
    const ev = await tentar(() => api.verEvento({ eventId: id }));
    if (!ev) { app().innerHTML = `<section class="cartao"><p>Não foi possível abrir este amigo secreto.</p><a class="btn" href="#/">Voltar ao início</a></section>`; return; }

    const tema = temaPara(ev.dataRevelacao);
    aplicarTema(tema);
    const ano = (ev.dataRevelacao || "").slice(0, 4);
    const cabecalho = `
      <header class="topo hero">${enfeite(tema)}
        <div class="hero-linha"><a href="#/" class="voltar">‹ Início</a><span class="marca-texto">divino <i>presente</i></span></div>
        <p class="sobrancelha">${NOME_TEMA[tema] ? NOME_TEMA[tema] + " " + esc(ano) : "Amigo secreto"}</p>
        <h1 class="hero-titulo">${esc(ev.nome)}</h1>
        <div class="chips">${ev.valor ? `<span>${esc(valorTexto(ev.valor))}</span>` : ""}${ev.total ? `<span>${ev.total} ${ev.total === 1 ? "pessoa" : "pessoas"}</span>` : ""}</div>
        ${blocoContador(ev.dataRevelacao)}
      </header>`;

    if (!ev.souParticipante) {
      let corpo;
      if (ev.status === "cancelado") corpo = `<section class="cartao alerta"><h3>Este amigo secreto foi excluído</h3><p>O organizador excluiu este grupo. Se foi engano, peça um link novo.</p><a class="btn" href="#/">Ir para o início</a></section>`;
      else if (ev.acessoRemovido) corpo = `<section class="cartao alerta"><h3>Seu acesso foi reiniciado</h3><p>O organizador gerou um novo acesso para você. Peça a ele o link novo no privado.</p></section>`;
      else if (ev.status !== "aberto") corpo = `<section class="cartao"><p>O sorteio deste grupo já foi feito, então não dá mais para entrar.</p></section>`;
      else if ((ev.vagas || []).length) corpo = `
        <section class="cartao destaque">
          <h3>Ache seu nome na lista 👇</h3>
          ${botaoAjudaParticipante}
          <p class="pequeno">O organizador já cadastrou os participantes. Toque no seu nome.</p>
          <div class="vagas">${ev.vagas.map((v) => `<button class="btn secundario vaga-btn" data-acao="souEu" data-id="${esc(v.id)}" data-nome="${esc(v.nome)}">Sou eu: <b>${esc(v.nome)}</b></button>`).join("")}</div>
        </section>
        <form class="cartao" id="fEntrar">
          <h3>Não achou seu nome?</h3>
          <p class="pequeno">Sem problema: informe como a família te chama e entre assim mesmo.</p>
          <label>Seu nome<input name="nome" required maxlength="40" value="${esc((usuario.nome || "").split(" ")[0])}"></label>
          <button class="btn" type="submit">Entrar com este nome</button>
        </form>`;
      else corpo = `
        <form class="cartao" id="fEntrar">
          <h3>Participar 🎉</h3>
          ${botaoAjudaParticipante}
          <label>Seu nome (como a família te chama)<input name="nome" required maxlength="40" value="${esc((usuario.nome || "").split(" ")[0])}"></label>
          <button class="btn grande" type="submit">Entrar no amigo secreto</button>
        </form>`;
      app().innerHTML = cabecalho + corpo + rodape();
      escutarGrupo(ev);
      app().onclick = async (ev2) => {
        const b = ev2.target.closest("[data-acao=souEu]"); if (!b) return;
        if (!(await confirmar(`Você é <b>${esc(b.dataset.nome)}</b>?`, "Sim, sou eu"))) return;
        const r = await tentar(() => api.vincular({ eventId: id, vagaId: b.dataset.id }), b);
        if (r) { medir("entrou_no_grupo"); estado.recemEntrou = r.nome; render(); }
      };
      const f = $("#fEntrar");
      if (f) f.onsubmit = async (e) => {
        e.preventDefault();
        // Nome igual a um já cadastrado pelo organizador? Provavelmente é a própria pessoa.
        const mesmo = iguais(ev.vagas, new FormData(f).get("nome"))[0];
        if (mesmo) {
          const esc1 = await janela(`<h3>Já tem <b>${esc(mesmo.nome)}</b> na lista</h3>
            <p>O organizador já cadastrou esse nome. Se for você, toque em <b>"Sim, sou eu"</b> para não ficar repetido no sorteio.</p>
            <div class="vagas"><button class="btn" data-resp="eu">Sim, sou eu: ${esc(mesmo.nome)}</button>
            <button class="btn secundario" data-resp="outro">Não, sou outra pessoa</button>
            <button class="btn texto" data-resp="cancelar">Cancelar</button></div>`);
          if (esc1 === "cancelar") return;
          if (esc1 === "eu") {
            const r = await tentar(() => api.vincular({ eventId: id, vagaId: mesmo.id }), f.querySelector("button"));
            if (r) { medir("entrou_no_grupo"); estado.recemEntrou = r.nome; render(); }
            return;
          }
        }
        const r = await tentar(() => api.entrar({ eventId: id, nome: new FormData(f).get("nome") }), f.querySelector("button"));
        if (r) { medir("entrou_no_grupo"); estado.recemEntrou = r.nome || new FormData(f).get("nome"); render(); }
      };
      ligarRodape();
      return;
    }

    // "Ver como": eu ou um dependente meu (criança / sem celular)
    ev.pessoas = ev.pessoas || [ev.eu];
    estado.evAtual = ev;
    const escolhido = estado.como[ev.id];
    ev.atual = ev.pessoas.find((p) => p.id === escolhido) || ev.eu;
    const partes = [cabecalho];
    if (ev.pessoas.length > 1) partes.push(cartaoPersona(ev));
    if (ev.eu.acessoReiniciado) partes.push(`
      <section class="cartao alerta"><h3>⚠️ Seu acesso foi reiniciado pelo organizador</h3>
      <p>Se foi você quem pediu, está tudo certo. Se não pediu, fale com o organizador.</p>
      <button class="btn secundario" data-acao="vistoAviso">Entendi</button></section>`);

    if (ev.status === "aberto") {
      partes.push(cartaoFaltaSortear(ev));
      if (!ev.souOrganizador) partes.push(`
        <section class="cartao confirmado" id="estouDentro">
          <h3>✅ Você está participando!</h3>
          <p>Seu nome no sorteio: <b>${esc(ev.eu.nome)}</b></p>
          <p class="pequeno">Assim que o organizador sortear, abra este link para ver quem você tirou.</p>
        </section>`);
      partes.push(avisoApp(), cartaoConvite(ev), cartaoPerfil(ev), cartaoIdeiasFaixa(ev), cartaoLembretes(), cartaoDependentes(ev), cartaoParticipantes(ev));
      if (ev.souOrganizador && api.adicionarNomes) partes.push(`
        <form class="cartao" id="fNomes">
          <h3>➕ Cadastrar nomes na lista</h3>
          <p class="pequeno">Cada pessoa vai achar o próprio nome pelo link e tocar em "Sou eu". Um nome por linha.</p>
          <textarea name="nomes" rows="3" placeholder="Vó Maria&#10;Joãozinho &gt; Tio João"></textarea>
          <p class="pequeno">👶 <b>Criança ou quem não tem celular?</b> Depois de adicionar, toque em <b>"Responsável"</b> ao lado do nome e escolha quem cuida dela. Atalho: escreva <b>Joãozinho &gt; Éber</b>.</p>
          <button class="btn secundario" type="submit">Adicionar à lista</button>
        </form>`);
      const pend = ev.pendentes || [];
      const pendCriancas = ev.participantes.filter((p) => p.esperaResponsavel);
      const pendAdultos = ev.participantes.filter((p) => p.vaga && !p.esperaResponsavel).map((p) => p.nome);
      partes.push(ev.souOrganizador
        ? `<section class="cartao destaque" id="prontoSortear"><h3>Pronto para sortear?</h3>
            <p>Espere todos entrarem. Depois do sorteio ninguém mais entra.</p>
            ${pendAdultos.length ? `<p class="aviso-pendente">⏳ Ainda falta se identificar: <b>${pendAdultos.map(esc).join(", ")}</b>. Peça para abrirem o link e tocarem no próprio nome, ou remova da lista.</p>` : ""}
            ${pendCriancas.length ? `<p class="aviso-pendente">👶 Esperando o responsável abrir o link: <b>${pendCriancas.map((p) => `${esc(p.nome)} (${esc(p.responsavel)})`).join(", ")}</b>.</p>` : ""}
            <button class="btn grande" data-acao="sortear" ${ev.total < 3 || pend.length ? "disabled" : ""}>🎲 Sortear agora</button>
            ${ev.total < 3 ? `<p class="pequeno">São necessárias pelo menos 3 pessoas.</p>` : ""}</section>`
        : `<section class="cartao"><p class="suave">⏳ Aguardando o organizador fazer o sorteio. Volte por este mesmo link depois.</p></section>`);
    } else if (ev.status === "sorteado") {
      partes.push(`<div id="avisoCorreio"></div>`, avisoApp(), cartaoRevelacao(ev), cartaoLembretes(), cartaoDia(ev), cartaoCompra(ev), cartaoCorreio(), cartaoPerfil(ev));
      if (!ev.souOrganizador) partes.push(`<section class="cartao"><p class="pequeno">Dúvidas sobre o que fazer agora?</p>${botaoAjudaParticipante}</section>`);
      if (ev.souOrganizador) partes.push(cartaoParticipantes(ev), `
        <section class="cartao">
          <h3>Refazer sorteio</h3>
          <p class="pequeno">Use se alguém entrou errado ou precisa ser trocado. Todos passam a ter um novo amigo; mensagens do correio e "já comprei" são apagados.</p>
          <button class="btn secundario" data-acao="refazer">🔄 Refazer sorteio</button>
        </section>`);
    } else {
      partes.push(`<section class="cartao"><p>Este amigo secreto foi encerrado. Os pares e mensagens já foram apagados. 🙏</p></section>`);
    }
    partes.push(rodape());
    app().innerHTML = partes.join("");
    pendenciasDaTela(ev);
    if (estado.focarDesejos) {
      estado.focarDesejos = false;
      const alvo = $("#fPerfil");
      if (alvo) { alvo.classList.add("realce"); alvo.scrollIntoView({ block: "start" }); }
    }
    ligarEvento(ev);
    escutarGrupo(ev);
    ligarRodape();
    if (ev.status === "sorteado") { estado.correioAberto = false; carregarCorreio(ev.id, ev.atual.id); }
    if (ev.status === "sorteado" && estado.revelado[ev.id + ":" + ev.atual.id]) mostrarAmigo(ev);
  }

  // ---------- depois de desenhar o grupo: boas-vindas, crianças ligadas e tour ----------
  async function pendenciasDaTela(ev) {
    const deps = (ev.pessoas || []).filter((p) => p.dependente).map((p) => p.nome);
    if (estado.recemEntrou) {
      const nome = estado.recemEntrou; estado.recemEntrou = null;
      await boasVindas(ev.nome, nome, deps);
    } else if (ev.assumidas && ev.assumidas.length) {
      if (ev.souOrganizador) aviso(`${ev.assumidas.join(", ")} agora ${ev.assumidas.length > 1 ? "estão ligados" : "está ligado(a)"} a você. Use "Ver como" para preencher os desejos.`);
      else {
        const n = esc(listaNomes(ev.assumidas)), varios = ev.assumidas.length > 1;
        await janela(`<h3>👶 ${n} já ${varios ? "estão" : "está"} no sorteio</h3>
          <p>O organizador já cadastrou ${n} e escolheu você como responsável. ${varios ? "Eles já estão ligados" : "Já está ligado(a)"} à sua conta.</p>
          <p><b>Não precisa cadastrar de novo.</b> Toque em <b>"Ver como"</b> no alto da tela para preencher os desejos.</p>
          <div class="linha"><button class="btn" data-resp="ok">Entendi</button></div>`);
      }
    }
    tourDoGrupo(ev);
  }

  // ---------- tour de primeiro acesso ----------
  const lsLer = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const lsGravar = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  function passosDoTour(ev) {
    const deps = (ev.pessoas || []).filter((p) => p.dependente).map((p) => p.nome);
    if (ev.status === "sorteado") return ["dp-tour-sorteio", [
      ["#revelacao", "🎁 Veja quem você tirou", "Toque no botão longe dos olhares curiosos. Só você vê o seu amigo secreto."],
      ["#lembretes", "🔔 Lembretes", "Ligue para receber, de manhã, um convite para orar por quem você tirou e, perto da data, um lembrete do presente."],
      ["#compra", "🛍️ Já comprou?", "Marque aqui quando comprar. O organizador vê só quantos já compraram, nunca quem."],
      ["#correio", "✉️ Correio secreto", "Pergunte o tamanho ou a cor preferida sem se revelar. Também dá para responder quem tirou você."],
    ]];
    if (ev.status !== "aberto") return null;
    if (ev.souOrganizador) return ["dp-tour-organizador", [
      ["#convite", "💬 Convide a família", "Mande o link no grupo do WhatsApp. Cada pessoa entra pelo próprio celular, com a conta Google."],
      ["#fNomes", "➕ Cadastre os nomes (se quiser)", "Escreva um nome por linha e cada um só toca em \"Sou eu\". Para criança, escreva <b>Joãozinho &gt; Mãe dele</b>."],
      ["#dependentes", "👶 Seus filhos e quem não tem celular", "Adicione aqui quem participa pelo seu celular. Você preenche os desejos e vê quem a pessoa tirou."],
      ["#fPerfil", "🎁 Seus desejos também", "Você também participa: conte o que gostaria de ganhar e deixe um pedido de oração."],
      ["#prontoSortear", "🎲 Hora do sorteio", "Quando todos tiverem entrado, toque em Sortear. Nem você vai saber quem tirou quem."],
    ]];
    return ["dp-tour-participante", [
      ["#fPerfil", "📝 O que você gostaria de ganhar?", "Escreva sua lista de desejos, tamanhos e o que não gosta. Só quem tirar você vai ver."],
      ["#fPerfil textarea[name=oracao]", "🙏 Pedido de oração", "Quem tirar você vai orar por esse pedido todos os dias até a revelação."],
      deps.length ? [".persona", `👶 Ver como ${esc(listaNomes(deps))}`, `Troque aqui para preencher os desejos de ${esc(listaNomes(deps))}.`] : null,
      ["#dependentes", "👶 Filhos e quem não tem celular", deps.length ? "Os seus já estão aqui. Só adicione se faltar alguém." : "Se alguém participa pelo seu celular, adicione aqui. Antes, veja se o organizador já não cadastrou."],
      ["#lembretes", "🔔 Lembretes", "Ligue para ser avisado quando for a hora de orar e de comprar o presente. No máximo um aviso por dia."],
      ["#estouDentro", "⏳ Agora é esperar", "Quando o organizador sortear, abra este mesmo link para ver quem você tirou."],
    ].filter(Boolean)];
  }
  function tourDoGrupo(ev, forcar = false) {
    const t = passosDoTour(ev);
    if (!t) return;
    const [chave, lista] = t;
    if (!forcar && (lsLer(chave) || lsLer("dp-tour-off"))) return;
    const passos = lista.filter(([sel]) => $(sel));
    if (!passos.length) return;
    lsGravar(chave, "1");
    document.querySelectorAll(".tour").forEach((x) => x.remove());
    let i = 0;
    const cam = document.createElement("div");
    cam.className = "tour";
    cam.innerHTML = `<div class="tour-luz"></div><div class="tour-balao" role="dialog" aria-modal="true"></div>`;
    document.body.appendChild(cam);
    const luz = cam.querySelector(".tour-luz"), bal = cam.querySelector(".tour-balao");
    const posicionar = () => {
      const el = $(passos[i][0]); if (!el) return;
      const r = el.getBoundingClientRect(), m = 8, h = innerHeight;
      const top = Math.max(r.top - m, 4), bottom = Math.min(r.bottom + m, h - 4);
      Object.assign(luz.style, { top: top + "px", left: Math.max(r.left - m, 4) + "px", width: Math.min(r.width + 2 * m, innerWidth - 8) + "px", height: Math.max(bottom - top, 40) + "px" });
      bal.classList.toggle("em-cima", r.top > h * 0.5);
    };
    const fechar = () => { removeEventListener("resize", posicionar); removeEventListener("scroll", posicionar, true); cam.remove(); };
    const mostrar = () => {
      const [sel, titulo, texto] = passos[i];
      const el = $(sel); if (!el) return avancar();
      el.scrollIntoView({ block: "start", behavior: "instant" });
      scrollBy(0, -90);
      bal.innerHTML = `<p class="tour-passo">${i + 1} de ${passos.length}</p><h4>${titulo}</h4><p>${texto}</p>
        <div class="linha"><button class="btn texto" data-tour="pular">${i === passos.length - 1 ? "" : "Pular"}</button><button class="btn" data-tour="prox">${i === passos.length - 1 ? "Entendi! 🙌" : "Próximo"}</button></div>`;
      requestAnimationFrame(posicionar);
    };
    const avancar = () => { i++; if (i >= passos.length) { medir("tour_concluido", { tipo: chave.replace("dp-tour-", "") }); fechar(); } else mostrar(); };
    cam.addEventListener("click", (e) => {
      const b = e.target.closest("[data-tour]"); if (!b) return;
      if (b.dataset.tour === "pular") fechar(); else avancar();
    });
    addEventListener("resize", posicionar);
    addEventListener("scroll", posicionar, true);
    mostrar();
  }

  // ---------- cartões ----------
  // Só símbolos do plano básico Unicode (✨ ▸ ✝ ❤): aparecem certo em qualquer WhatsApp.
  function textoConvite(ev) {
    const [ref, txt] = versiculoDoDia();
    return `✨ Vamos fazer o *${ev.nome}*!\n▸ Revelação: ${fmtData(ev.dataRevelacao)}${ev.valor ? `\n▸ Valor: ${valorTexto(ev.valor)}` : ""}\n\nEntre pelo link, coloque seu nome e o que gostaria de ganhar:\n${linkEvento(ev.id)}\n\n✝ "${txt}" (${ref})`;
  }
  // Lembrete para quem ainda não entrou no grupo (o organizador reenvia no WhatsApp).
  function textoLembreteConvite(ev) {
    const n = diasAte(ev.dataRevelacao);
    const quando = n > 1 ? `Faltam ${n} dias para a revelação` : n === 1 ? "A revelação é amanhã" : "A revelação está chegando";
    return `⏳ *${ev.nome}*
${quando} e o sorteio ainda não foi feito!

Quem ainda não entrou, toque no link, coloque seu nome e o que gostaria de ganhar:
${linkEvento(ev.id)}

Assim que todos entrarem, eu faço o sorteio. 🎁`;
  }
  // Aviso "falta sortear": aparece no app para o organizador de grupo aberto, mesmo sem lembretes ligados.
  // "Lembrar amanhã" esconde só até o dia seguinte.
  const chaveFaltaSortear = (id) => "dp-falta-sortear-" + id;
  function faltaSortearEscondido(id) {
    try { return localStorage.getItem(chaveFaltaSortear(id)) === new Date().toISOString().slice(0, 10); } catch { return false; }
  }
  function esconderFaltaSortear(id) {
    try { localStorage.setItem(chaveFaltaSortear(id), new Date().toISOString().slice(0, 10)); } catch {}
  }
  function cartaoFaltaSortear(ev, noInicio = false) {
    if (ev.status !== "aberto" || !ev.souOrganizador || faltaSortearEscondido(ev.id)) return "";
    const n = ev.dataRevelacao ? diasAte(ev.dataRevelacao) : null;
    const prazo = n == null ? "" : n > 1 ? `Faltam <b>${n} dias</b> para a revelação.` : n === 1 ? "A revelação é <b>amanhã</b>." : n === 0 ? "A revelação é <b>hoje</b>." : "";
    let situacao = "", pronto = false;
    if (!noInicio) {
      const pendAdultos = (ev.participantes || []).filter((p) => p.vaga && !p.esperaResponsavel).map((p) => p.nome);
      if (pendAdultos.length) situacao = `Ainda falta entrar: <b>${pendAdultos.map(esc).join(", ")}</b>.`;
      else if ((ev.total || 0) < 3) situacao = `Só ${ev.total || 0} ${ev.total === 1 ? "pessoa entrou" : "pessoas entraram"}. São necessárias pelo menos 3.`;
      else { situacao = `<b>${ev.total} pessoas</b> já entraram.`; pronto = !(ev.pendentes || []).length; }
    }
    return `
      <section class="cartao destaque falta-sortear" data-falta-sortear="${esc(ev.id)}">
        <h3>⏳ Falta fazer o sorteio${noInicio ? ` de <i>${esc(ev.nome)}</i>` : ""}</h3>
        <p>${prazo} ${situacao}</p>
        <p class="pequeno">Reenvie o link no grupo da família para quem ainda não entrou. ${pronto ? "Se já estão todos, pode sortear agora." : "Quando todos entrarem, é só sortear."}</p>
        ${n != null && n >= 0 && n <= 14 ? `<p class="pequeno">🚚 Sorteie o quanto antes: quem tirar precisa de tempo para escolher e comprar, e pela internet a entrega leva alguns dias.</p>` : ""}
        <a class="btn grande whats" target="_blank" rel="noopener" href="${whats(textoLembreteConvite(ev))}" data-reenviar>💬 Reenviar o link no WhatsApp</a>
        ${noInicio ? `<a class="btn secundario" href="#/e/${esc(ev.id)}">🎲 Abrir e sortear</a>` : pronto ? `<button class="btn secundario" data-acao="irSortear">🎲 Ir para o sorteio</button>` : ""}
        <button class="mini" data-acao-falta="depois" data-id="${esc(ev.id)}">Lembrar amanhã</button>
      </section>`;
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("[data-acao-falta]"); if (!b) return;
    esconderFaltaSortear(b.dataset.id);
    const c = b.closest("[data-falta-sortear]"); if (c) c.remove();
  });

  function textoDoDia(ev) {
    const [ref, txt] = versiculoDoDia();
    return `✨ *${ev.nome}*\n▸ ${textoContagem(ev.dataRevelacao)} para a revelação!\n\n✝ "${txt}" (${ref})\n\n❤ Já orou hoje pela pessoa que você tirou?\nJá comprou o presente? Mandou uma mensagem secreta?\n${linkEvento(ev.id)}`;
  }

  const cartaoConvite = (ev) => `
    <section class="cartao" id="convite">
      <h3>Convide a família</h3>
      ${ev.souOrganizador ? `<button class="btn secundario btn-ajuda" type="button" data-ajuda>❓ Como funciona</button>` : botaoAjudaParticipante}
      <p>Mande o link no grupo do WhatsApp. Cada pessoa entra pelo próprio celular.</p>
      <a class="btn grande whats" target="_blank" rel="noopener" href="${whats(textoConvite(ev))}">💬 Enviar no WhatsApp</a>
      <button class="btn secundario" data-acao="copiar" data-texto="${esc(linkEvento(ev.id))}">Copiar link</button>
    </section>`;

  const FAIXAS = [["", "Prefiro não dizer"], ["crianca", "Criança (até 12)"], ["adolescente", "Adolescente (13 a 17)"], ["adulto", "Adulto"], ["60mais", "60 anos ou mais"]];
  const ROUPAS = ["PP", "P", "M", "G", "GG", "XG", "XGG"];
  const ROUPAS_INFANTIS = ["2", "4", "6", "8", "10", "12", "14", "16"];
  const opcoesRoupa = (atual = "") =>
    `<option value="">Não informar</option>` +
    `<optgroup label="Adulto">${ROUPAS.map((t) => `<option ${atual === t ? "selected" : ""}>${t}</option>`).join("")}</optgroup>` +
    `<optgroup label="Infantil">${ROUPAS_INFANTIS.map((t) => `<option value="Infantil ${t}" ${atual === "Infantil " + t ? "selected" : ""}>Infantil ${t}</option>`).join("")}</optgroup>`;
  const opcoesCalcado = (atual = "") =>
    `<option value="">Não informar</option>` +
    Array.from({ length: 32 }, (_, i) => String(15 + i)).map((n) => `<option ${atual === n ? "selected" : ""}>${n}</option>`).join("");
  const nomeFaixa = (v) => (FAIXAS.find(([k]) => k === v) || [, ""])[1];

  const cartaoPerfil = (ev) => `
    <form class="cartao" id="fPerfil">
      <h3>${ev.atual.dependente
        ? (ev.status === "aberto" ? `O que ${esc(ev.atual.nome)} gostaria de ganhar?` : `Desejos e oração de ${esc(ev.atual.nome)}`)
        : (ev.status === "aberto" ? "O que você gostaria de ganhar?" : "Meus desejos e oração")}</h3>
      <label>Lista de desejos <small>(só quem te tirar vai ver)</small>
        <textarea name="desejos" rows="3" maxlength="600" placeholder="ex.: livro, manta, chocolate meio amargo…">${esc(ev.atual.desejos)}</textarea>
        <small class="suave">Separe os itens por vírgula ou um por linha: quem te tirar pode procurar cada um na loja com um toque.</small></label>
      <div class="ajuda" role="group" aria-labelledby="tituloAjuda">
        <h4 id="tituloAjuda" class="ajuda-titulo">Ajude quem te tirar <small>(opcional)</small></h4>
        <label>Faixa de idade
          <select name="faixa">${FAIXAS.map(([v, t]) => `<option value="${v}" ${ev.atual.faixa === v ? "selected" : ""}>${t}</option>`).join("")}</select></label>
        <div class="duas-colunas">
          <label>👕 Roupa
            <select name="roupa">${opcoesRoupa(ev.atual.roupa)}</select></label>
          <label>👟 Calçado (nº)
            <select name="calcado">${opcoesCalcado(ev.atual.calcado)}</select></label>
        </div>
        <label>Outros tamanhos <small>(anel, calça, sutiã…)</small>
          <input name="tamanhos" maxlength="100" placeholder="ex.: calça 42, anel 16" value="${esc(ev.atual.tamanhos)}"></label>
        <label>Não gosto de / não posso
          <input name="evitar" maxlength="200" placeholder="ex.: perfume, doces, chocolate" value="${esc(ev.atual.evitar)}"></label>
      </div>
      <label>🙏 Pedido de oração <small>(opcional — quem te tirar vai orar por você)</small>
        <textarea name="oracao" rows="2" maxlength="400" placeholder="ex.: pela saúde da família">${esc(ev.atual.oracao)}</textarea></label>
      <button class="btn" type="submit">Salvar</button>
    </form>`;

  // Seletor "Ver como": aparece quando a pessoa é responsável por alguém
  const cartaoPersona = (ev) => `
    <section class="persona" aria-label="Ver como">
      <span class="persona-rotulo">Ver como:</span>
      ${ev.pessoas.map((p) => `<button class="persona-op ${p.id === ev.atual.id ? "ativa" : ""}" data-acao="persona" data-id="${esc(p.id)}">${p.dependente ? "👶 " + esc(p.nome) : "Eu (" + esc(p.nome) + ")"}</button>`).join("")}
    </section>`;

  // Crianças e pessoas sem celular, vinculadas a mim
  const cartaoDependentes = (ev) => {
    const meus = ev.pessoas.filter((p) => p.dependente);
    const idsMeus = new Set(meus.map((p) => p.id));
    // Quem já está no grupo e é criança / sem celular de outra pessoa, ou nome cadastrado pelo organizador
    const outros = (ev.participantes || []).filter((p) => !idsMeus.has(p.id) && p.id !== ev.eu.id && (p.responsavel || p.vaga));
    return `
    <section class="cartao" id="dependentes">
      <h3>👶 Crianças e quem não tem celular</h3>
      ${meus.length ? `<div class="ja-cadastrado"><p>✅ <b>Já ${meus.length > 1 ? "estão" : "está"} no sorteio e ${meus.length > 1 ? "ligados" : "ligado(a)"} a você:</b></p>
        <ul class="pessoas">${meus.map((p) => `<li><span>${esc(p.nome)} <em class="resp">(responsável: você)</em></span>
        <button class="mini perigo" data-acao="remDep" data-id="${esc(p.id)}" data-nome="${esc(p.nome)}">Remover</button></li>`).join("")}</ul>
        <p class="pequeno">Não precisa cadastrar de novo. Use <b>"Ver como"</b> lá em cima para preencher os desejos.</p></div>` : ""}
      ${outros.length ? `<div class="ja-no-grupo"><p class="pequeno"><b>Já estão na lista do grupo:</b></p>
        <ul class="nomes-grupo">${outros.map((p) => `<li>${quemE(p)}</li>`).join("")}</ul>
        <p class="pequeno">Se a sua criança aparece acima, ela <b>já está cadastrada</b>. Peça ao organizador para escolher você como responsável, em vez de cadastrar outra vez.</p></div>` : ""}
      <p class="pequeno">${meus.length ? "Falta alguém?" : "Ainda não está na lista?"} Adicione quem vai participar pelo seu celular. Você será o <b>responsável</b>: preenche os desejos, vê quem a pessoa tirou e cuida do presente com ela. No sorteio, ela nunca tira você.</p>
      ${meus.length < 4 ? `<form class="enviar" id="fDep"><input name="nome" maxlength="40" placeholder="Nome (ex.: Joãozinho)" autocomplete="off"><button class="btn" type="submit">Adicionar</button></form>` : `<p class="pequeno">Limite de 4 pessoas por responsável.</p>`}
    </section>`;
  };

  const cartaoParticipantes = (ev) => `
    <section class="cartao">
      <h3>Quem já entrou (${ev.participantes.length})</h3>
      ${ev.souOrganizador && ev.status === "sorteado" ? `<p class="progresso">🛍️ ${ev.compraram || 0} de ${ev.total} já compraram o presente</p>` : ""}
      <ul class="pessoas">${ev.participantes.map((p) => `
        <li class="${p.vaga ? "pendente" : ""}"><span>${esc(p.nome)}${p.id === ev.eu.id ? " <em>(você)</em>" : ""}${p.responsavel ? ` <em class="resp">(responsável: ${esc(p.responsavel)})</em>` : ""}${p.esperaResponsavel ? ` <em class="aguardando">⏳ entra quando ${esc(p.responsavel)} abrir o link</em>` : p.vaga ? ` <em class="aguardando">⏳ ainda não se identificou</em>` : ""}${p.email ? `<small class="email">${esc(p.email)}</small>` : ""}${p.aguardandoAcesso ? ` <em class="aguardando">aguardando novo acesso</em>` : ""}</span>
        ${ev.souOrganizador && ev.status === "aberto" && p.vaga && api.definirResponsavel ? `<button class="mini" data-acao="escolherResp" data-id="${esc(p.id)}" data-nome="${esc(p.nome)}">👶 Responsável</button>` : ""}
        ${ev.souOrganizador && ev.status === "aberto" && p.id !== ev.eu.id && api.removerParticipante ? `<button class="mini perigo" data-acao="removerPessoa" data-id="${esc(p.id)}" data-nome="${esc(p.nome)}">Remover</button>` : ""}
        ${ev.souOrganizador && api.reenviarAcesso && p.id !== ev.eu.id && !p.responsavel && !p.vaga ? `<button class="mini" data-acao="reenviar" data-id="${esc(p.id)}" data-nome="${esc(p.nome)}">Reenviar acesso</button>` : ""}</li>`).join("")}
      </ul>
      ${ev.souOrganizador && api.reenviarAcesso ? `<p class="pequeno">Use "Reenviar acesso" só se a pessoa perdeu o acesso. O acesso antigo dela para de funcionar e ela é avisada.</p>` : ""}
    </section>`;

  const cartaoRevelacao = (ev) => `
    <section class="cartao revelacao" id="revelacao">
      <div class="fechado">
        <div class="marca pulsa">${MARCA}</div>
        <p>O sorteio foi feito!</p>
        <button class="btn grande" data-acao="revelar">Toque para ver quem ${ev.atual && ev.atual.dependente ? esc(ev.atual.nome) : "você"} tirou</button>
        <p class="pequeno">Confira se ninguém está olhando sua tela 😉</p>
      </div>
    </section>`;

  const cartaoDia = (ev) => `
    <section class="cartao">
      <h3>📖 Versículo do dia</h3>
      ${blocoVersiculo(versiculoDoDia())}
      <a class="btn whats" target="_blank" rel="noopener" href="${whats(textoDoDia(ev))}">💬 Compartilhar no grupo</a>
    </section>`;

  // Prazo honesto para o presente chegar: pela internet, até uma semana antes da revelação.
  function prazoEntrega(ev) {
    if (!ev.dataRevelacao || (ev.atual && ev.atual.comprou)) return "";
    const n = diasAte(ev.dataRevelacao);
    if (n < 0) return "";
    if (n > 7) {
      const [a, m, d] = ev.dataRevelacao.split("-").map(Number);
      const ate = new Date(a, m - 1, d - 7);
      const dm = `${String(ate.getDate()).padStart(2, "0")}/${String(ate.getMonth() + 1).padStart(2, "0")}`;
      return `<p class="prazo-entrega">🚚 Para chegar a tempo pela internet, compre até <b>${dm}</b>. O prazo de entrega varia por loja e CEP: confira antes de fechar a compra.</p>`;
    }
    if (n >= 2) return `<p class="prazo-entrega">🚚 Faltam <b>${n} dias</b>: escolha entrega rápida (Full no Mercado Livre, Prime na Amazon) e confira a data de entrega antes de comprar, ou compre numa loja perto de você.</p>`;
    return `<p class="prazo-entrega">🏃 A revelação é <b>${n === 1 ? "amanhã" : "hoje"}</b>: o mais seguro é comprar numa loja perto de você.</p>`;
  }

  const cartaoCompra = (ev) => `
    <section class="cartao" id="compra">
      ${prazoEntrega(ev)}
      <label class="interruptor"><input type="checkbox" data-acao="comprei" ${ev.atual.comprou ? "checked" : ""}>
        <span>🛍️ Já comprei o presente</span></label>
      <p class="pequeno">O organizador vê só quantos já compraram, nunca quem.</p>
    </section>`;

  const cartaoCorreio = () => `
    <section class="cartao" id="correio">
      <h3>✉️ Correio secreto</h3>
      <div class="abas">
        <button data-aba="amigo" class="${estado.abaCorreio === "amigo" ? "ativa" : ""}">Com quem eu tirei <span class="selo-novo" data-novas="amigo" hidden></span></button>
        <button data-aba="quemMeTirou" class="${estado.abaCorreio === "quemMeTirou" ? "ativa" : ""}">Com quem me tirou <span class="selo-novo" data-novas="quemMeTirou" hidden></span></button>
      </div>
      <p class="pequeno" id="dicaAba">${dicaAba()}</p>
      <div class="mensagens" id="msgs"><div class="giro pequeno"></div></div>
      <form id="fMsg" class="enviar">
        <input name="texto" maxlength="500" placeholder="Escreva uma mensagem…" autocomplete="off">
        <button class="btn" type="submit">Enviar</button>
      </form>
      <button class="mini" data-acao="atualizarCorreio">↻ Atualizar</button>
    </section>`;

  const dicaAba = () => estado.abaCorreio === "amigo"
    ? "Pergunte o tamanho, a cor preferida… Seu amigo não sabe que é você."
    : "Alguém tirou você e pode mandar perguntas aqui. Você não sabe quem é!";

  // Mensagens novas: guarda neste aparelho até quando cada conversa já foi lida.
  const chaveLido = (id, como, aba) => `dp-correio-lido:${id}:${como || "eu"}:${aba}`;
  const lidoAte = (r, id, como, aba) => Math.max(Number(lsLer(chaveLido(id, como, aba)) || 0), (r.leitura && r.leitura[aba] && r.leitura[aba].eu) || 0);
  const novasDe = (r, lista, id, como, aba) => {
    const lido = lidoAte(r, id, como, aba);
    return lista.filter((m) => !m.minha && m.em > lido).length;
  };
  function avisarNovas(r, id, como) {
    const n = { amigo: novasDe(r, r.comAmigo, id, como, "amigo"), quemMeTirou: novasDe(r, r.comQuemMeTirou, id, como, "quemMeTirou") };
    document.querySelectorAll("[data-novas]").forEach((s) => {
      const q = n[s.dataset.novas]; s.hidden = !q; s.textContent = q ? String(q) : "";
    });
    const box = $("#avisoCorreio"); if (!box) return;
    const aba = n.quemMeTirou ? "quemMeTirou" : n.amigo ? "amigo" : "";
    if (!aba) { box.innerHTML = ""; return; }
    const total = n.amigo + n.quemMeTirou;
    const quem = aba === "quemMeTirou" ? "de quem tirou você 🤫" : "da pessoa que você tirou";
    box.innerHTML = `<section class="cartao aviso-correio" role="status">
        <p>📬 <b>Você tem ${total === 1 ? "1 mensagem nova" : total + " mensagens novas"}</b> no correio secreto, ${quem}.</p>
        <button class="btn" data-acao="lerCorreio" data-aba-alvo="${aba}">Ler agora</button>
      </section>`;
  }

  async function carregarCorreio(id, como) {
    const caixa = $("#msgs"); if (!caixa) return;
    const r = await tentar(() => api.caixaPostal({ eventId: id, como }));
    if (!r || !$("#msgs")) return;
    const lista = estado.abaCorreio === "amigo" ? r.comAmigo : r.comQuemMeTirou;
    // a aba aberta só conta como lida quando a pessoa chega ao correio
    if (estado.correioAberto) {
      const ult = Math.max(0, ...lista.filter((m) => !m.minha).map((m) => m.em));
      if (ult) {
        lsGravar(chaveLido(id, como, estado.abaCorreio), String(ult));
        const noServidor = (r.leitura && r.leitura[estado.abaCorreio] && r.leitura[estado.abaCorreio].eu) || 0;
        // avisa o outro lado que foi lida (só a hora); falha aqui não atrapalha a leitura
        if (ult > noServidor && api.marcarLido) Promise.resolve(api.marcarLido({ eventId: id, aba: estado.abaCorreio, em: ult, como })).catch(() => {});
      }
    }
    avisarNovas(r, id, como);
    const outro = estado.abaCorreio === "amigo" ? "Seu amigo" : "Anônimo 🤫";
    // "✓ Lida" só na sua última mensagem, para não poluir a conversa
    const ultimaMinha = lista.map((m) => m.minha).lastIndexOf(true);
    const lidaEm = (r.leitura && r.leitura[estado.abaCorreio] && r.leitura[estado.abaCorreio].outro) || 0;
    const selo = (m) => `<small class="lida">${lidaEm >= m.em ? "✓✓ Lida" : "✓ Enviada"}</small>`;
    $("#msgs").innerHTML = lista.length
      ? lista.map((m, i) => `<div class="msg ${m.minha ? "minha" : ""}"><b>${m.minha ? "Você" : outro}</b>${nl(m.texto)}${m.minha && i === ultimaMinha ? selo(m) : ""}</div>`).join("")
      : `<p class="suave">Nenhuma mensagem ainda.</p>`;
    $("#msgs").scrollTop = 1e6;
  }

  async function mostrarAmigo(ev) {
    const box = $("#revelacao"); if (!box) return;
    const a = await tentar(() => api.meuAmigo({ eventId: ev.id, como: ev.atual.id }));
    if (!a) return;
    estado.revelado[ev.id + ":" + ev.atual.id] = true;
    const nome = esc(a.nome);
    const linhas = [
      a.faixa && ["Idade", esc(nomeFaixa(a.faixa))],
      a.roupa && ["Roupa", esc(a.roupa)],
      a.calcado && ["Calçado", "nº " + esc(a.calcado)],
      a.tamanhos && ["Outros tamanhos", esc(a.tamanhos)],
      a.evitar && ["Evite", nl(a.evitar)],
    ].filter(Boolean);
    box.innerHTML = `
      <div class="aberto">
        <p class="suave">${ev.atual.dependente ? esc(ev.atual.nome) + " tirou" : "Você tirou"}</p>
        <div class="nome-amigo">${nome}</div>

        <div class="cartao-oracao">
          <div class="oracao-titulo">Ore por <i>${nome}</i></div>
          ${a.oracao
            ? `<p class="oracao-pedido">“${nl(a.oracao)}”</p><p class="oracao-dica">Esse é o pedido de oração de ${nome}. Leve-o a Deus todos os dias até a revelação.</p>`
            : `<p class="oracao-dica">${nome} não deixou um pedido, mas você pode orar mesmo assim: peça a Deus bênção, saúde e paz para ${nome} e a família, todos os dias até a revelação.</p>`}
          <p class="oracao-verso">“Orai uns pelos outros.” <span>Tiago 5:16</span></p>
          <div id="sequencia">${blocoSequencia(ev.id, ev.atual.id)}</div>
        </div>

        <div class="bloco desejos"><h4>🎁 Gostaria de ganhar</h4>
          <p>${a.desejos ? nl(a.desejos) : `<span class="suave">Ainda não escreveu. Pergunte pelo correio secreto!</span>`}</p>
          ${blocoProcurar(a, ev)}</div>

        <div class="bloco dicas">
          <h4>💡 Dicas para o presente</h4>
          ${linhas.length ? `<dl class="fichas">${linhas.map(([k, v]) => `<div class="ficha ${k === "Evite" ? "ficha-evite" : ""}"><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>` : ""}
          ${blocoSugestoes(a, ev)}
        </div>

        ${blocoVersiculo(versiculoPessoal(ev.id + ev.atual.id))}
        <button class="mini" data-acao="esconder">🙈 Esconder</button>
      </div>`;
  }

  const linkLoja = (l, origem) => `<a class="btn secundario pequeno-btn" data-loja="${esc(l.nome)}" data-origem="${origem}" target="_blank" rel="noopener noreferrer sponsored" referrerpolicy="no-referrer" href="${esc(l.url)}">${esc(l.nome)}</a>`;

  // "Procurar este desejo": cada item da lista vira uma busca na loja, aberta só quando a pessoa toca.
  // O link leva só o texto daquele item; nunca o nome, o grupo, os tamanhos ou o pedido de oração.
  const avisoShopee = () => (window.Sugestoes.temShopee ? " Na Shopee, confira o prazo de entrega antes de comprar." : "");
  function blocoProcurar(a, ev) {
    if (!window.Sugestoes || !window.Sugestoes.itensDoDesejo) return "";
    const itens = window.Sugestoes.itensDoDesejo(a.desejos);
    const links = window.Sugestoes.linksDoDesejo ? window.Sugestoes.linksDoDesejo(a.desejos) : [];
    if (!itens.length && !links.length) return "";
    return `<div class="procurar"><p class="ideias-titulo">Procurar o que foi pedido</p>${ev ? prazoEntrega(ev) : ""}
      <ul class="ideias">${links.map((l) => `
        <li><span><b>Link deixado na lista</b><small>${esc(l.site)}</small></span>
          <span class="lojas"><a class="btn secundario pequeno-btn" data-loja="link-da-pessoa" data-origem="desejo" target="_blank" rel="noopener noreferrer nofollow" referrerpolicy="no-referrer" href="${esc(l.url)}">Abrir link</a></span></li>`).join("")}${itens.map((t) => `
        <li><span><b>${esc(t)}</b></span>
          <span class="lojas">${window.Sugestoes.buscarDesejo(t, { faixa: a.faixa, valor: ev && ev.valor }).map((l) => linkLoja(l, "desejo")).join("")}</span></li>`).join("")}
      </ul>
      <p class="pequeno aviso-parceiro">Ao tocar, só o texto daquele item vai como busca para a loja, sem nome nem grupo. Links de parceiros: o app pode receber uma pequena comissão, sem custo a mais para você.${avisoShopee()}</p>
    </div>`;
  }

  // Antes do sorteio: os presentes mais pedidos no app que cabem no valor do grupo. Usa só o valor do grupo
  // e as somas anônimas do painel; nada de ninguém do grupo.
  function cartaoIdeiasFaixa(ev) {
    if (!window.Sugestoes || !window.Sugestoes.ideiasDaFaixa || !ev.valor) return "";
    const lista = window.Sugestoes.ideiasDaFaixa(ev.valor);
    if (!lista.length) return "";
    return `<section class="cartao" id="ideiasFaixa"><h3>🎁 Os mais pedidos ${esc(/^\s*até/i.test(valorTexto(ev.valor)) ? valorTexto(ev.valor).trim() : "até " + valorTexto(ev.valor))}</h3>
      <p class="pequeno">Os presentes que mais aparecem nas listas do Divino Presente e cabem no valor do seu grupo. Bom para já ir pensando, ou para inspirar a sua própria lista.</p>
      <ul class="ideias">${lista.map((s) => `
        <li><span><b>${esc(s.titulo)}</b><small>~R$ ${s.preco}</small></span>
          <span class="lojas">${s.lojas.map((l) => linkLoja(l, "faixa")).join("")}</span></li>`).join("")}
      </ul>
      <p class="pequeno aviso-parceiro">Links de parceiros: o app pode receber uma pequena comissão, sem custo a mais para você. Nenhum dado seu vai no link.${avisoShopee()}</p>
    </section>`;
  }

  // Sugestões de presente: escolhidas no próprio celular; o link nunca leva nome nem desejos.
  function blocoSugestoes(a, ev) {
    if (!window.Sugestoes) return "";
    const lista = window.Sugestoes.sugerir({ desejos: a.desejos, faixa: a.faixa, evitar: a.evitar, valor: ev.valor });
    if (!lista.length) return "";
    return `<div class="sugestoes"><p class="ideias-titulo">Outras ideias que combinam</p>
      <ul class="ideias">${lista.map((s) => `
        <li><span><b>${esc(s.titulo)}</b><small>${s.combinaComDesejo ? "✓ combina com o pedido · " : ""}~R$ ${s.preco}</small></span>
          <span class="lojas">${s.lojas.map((l) => linkLoja(l, "ideia")).join("")}</span></li>`).join("")}
      </ul>
      <p class="pequeno aviso-parceiro">Links de parceiros: o app pode receber uma pequena comissão, sem custo a mais para você. Nenhum dado seu vai no link.${window.Sugestoes.temAmazon ? " Como Associado da Amazon, o Divino Presente ganha com compras qualificadas." : ""}${avisoShopee()}</p>
    </div>`;
  }

  // ---------- ações do evento ----------
  function ligarEvento(ev) {
    const raiz = app();
    raiz.onclick = async (e) => {
      const b = e.target.closest("[data-acao],[data-aba]");
      if (!b) return;
      if (b.dataset.aba) {
        estado.abaCorreio = b.dataset.aba; estado.correioAberto = true;
        raiz.querySelectorAll("[data-aba]").forEach((x) => x.classList.toggle("ativa", x === b));
        $("#dicaAba").textContent = dicaAba();
        $("#msgs").innerHTML = `<div class="giro pequeno"></div>`;
        return carregarCorreio(ev.id, ev.atual.id);
      }
      const a = b.dataset.acao;
      if (a === "copiar") {
        try { await navigator.clipboard.writeText(b.dataset.texto); aviso("Link copiado!"); }
        catch { await janela(`<p>Copie o link:</p><input class="copiavel" readonly value="${esc(b.dataset.texto)}"><div class="linha"><button class="btn" data-resp="sim">Ok</button></div>`); }
      }
      if (a === "irSortear") { const alvo = $("#prontoSortear"); if (alvo) alvo.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
      if (a === "sortear") {
        const comResp = ev.participantes.filter((p) => p.responsavel);
        const pares = paresParecidos(ev.participantes);
        if (comResp.length || pares.length) {
          // Há crianças / pessoas sem celular ou nomes parecidos: conferir a lista antes
          const adultos = ev.participantes.filter((p) => !p.responsavel);
          const r = await janela(`<h3>Confira os nomes antes de sortear</h3>
            <p class="pequeno">Veja se ninguém foi cadastrado duas vezes (por exemplo, a criança cadastrada por você e de novo pelo responsável).</p>
            ${pares.length ? `<div class="alerta-repetido"><p>⚠️ <b>Estes nomes parecem repetidos:</b></p><ul>${pares.map(([x, y]) => `<li>${quemE(x)} e ${quemE(y)}</li>`).join("")}</ul>
              <p class="pequeno">Se for a mesma pessoa, volte e toque em <b>Remover</b> em um deles.</p></div>` : ""}
            <p><b>Com celular (${adultos.length}):</b></p><ul class="nomes-grupo">${adultos.map((p) => `<li>${esc(p.nome)}</li>`).join("")}</ul>
            ${comResp.length ? `<p><b>👶 Pelo responsável (${comResp.length}):</b></p><ul class="nomes-grupo">${comResp.map((p) => `<li><b>${esc(p.nome)}</b> <small>(${esc(p.responsavel)})</small></li>`).join("")}</ul>` : ""}
            <p>Total: <b>${ev.total}</b> pessoas. Depois do sorteio ninguém mais entra.</p>
            <div class="linha"><button class="btn secundario" data-resp="nao">Voltar e corrigir</button><button class="btn" data-resp="sim">${pares.length ? "Não são repetidos, sortear" : "Conferi, sortear"}</button></div>`);
          if (r !== "sim") return;
        } else {
          const nomes = ev.participantes.map((p) => esc(p.nome)).join(", ");
          if (!(await confirmar(`Sortear entre <b>${ev.total}</b> pessoas?<br><small>${nomes}</small><br><br>Depois disso ninguém mais entra.`, "Sortear"))) return;
        }
        const r = await tentar(() => api.sortear({ eventId: ev.id }), b);
        if (r) { medir("sorteio_feito"); aviso("Sorteio feito! 🎉 Avise o grupo."); render(); }
      }
      if (a === "refazer") {
        if (!(await confirmar(`Refazer o sorteio entre <b>${ev.total}</b> pessoas?<br><br>O sorteio atual é apagado do banco, todos recebem um novo amigo, e as mensagens e os "já comprei" são zerados. Avise o grupo depois.`, "Refazer sorteio"))) return;
        const r = await tentar(() => api.sortear({ eventId: ev.id, refazer: true }), b);
        if (r) { estado.revelado = {}; aviso("Sorteio refeito! 🎉 Avise o grupo."); render(); }
      }
      if (a === "escolherResp") {
        const vaga = ev.participantes.find((p) => p.id === b.dataset.id);
        // candidatos: quem não é dependente nem criança esperando responsável
        const cands = ev.participantes.filter((p) => p.id !== vaga.id && !p.responsavel);
        const r = await janela(`
          <h3>👶 Quem é o responsável por ${esc(vaga.nome)}?</h3>
          <p class="pequeno">Use para criança ou quem não tem celular. Quando o responsável abrir o link, ${esc(vaga.nome)} fica ligado(a) a ele, que preenche os desejos e vê quem ${esc(vaga.nome)} tirou. No sorteio, ${esc(vaga.nome)} nunca tira o próprio responsável.</p>
          <div class="vagas">${cands.map((c) => `<button class="btn secundario vaga-btn" data-resp="${esc(c.id)}">${esc(c.nome)}${c.id === ev.eu.id ? " (você)" : ""}${c.vaga ? " <small>(ainda não entrou)</small>" : ""}</button>`).join("")}</div>
          <div class="linha">
            ${vaga.esperaResponsavel ? `<button class="btn texto" data-resp="__nenhum">Tem celular (tirar responsável)</button>` : ""}
            <button class="btn secundario" data-resp="__cancelar">Cancelar</button></div>`);
        if (!r || r === "__cancelar") return;
        const responsavelId = r === "__nenhum" ? "" : r;
        if (await tentar(() => api.definirResponsavel({ eventId: ev.id, vagaId: vaga.id, responsavelId }), b)) {
          aviso(responsavelId ? `${vaga.nome} vai ficar com ${(cands.find((c) => c.id === r) || {}).nome}.` : `${vaga.nome} vai entrar pelo próprio celular.`);
          renderNoLugar();
        }
        return;
      }
      if (a === "removerPessoa") {
        if (!(await confirmar(`Remover <b>${esc(b.dataset.nome)}</b> da lista?<br><br>Use também para desfazer quando alguém tocou no nome errado.`, "Remover"))) return;
        if (await tentar(() => api.removerParticipante({ eventId: ev.id, id: b.dataset.id }), b)) { aviso("Removido da lista."); renderNoLugar(); }
      }
      if (a === "persona") { estado.como[ev.id] = b.dataset.id; estado.abaCorreio = "amigo"; return render(); }
      if (a === "remDep") {
        if (!(await confirmar(`Remover <b>${esc(b.dataset.nome)}</b> do amigo secreto?`, "Remover"))) return;
        if (await tentar(() => api.removerDependente({ eventId: ev.id, depId: b.dataset.id }), b)) { delete estado.como[ev.id]; aviso("Removido."); renderNoLugar(); }
      }
      if (a === "revelar") tentar(() => mostrarAmigo(ev), b);
      if (a === "ligarLembretes") {
        const ok = await tentar(() => api.ativarLembretes(), b);
        if (ok) aviso("Pronto! Você vai receber os lembretes.");
        const c = $("#lembretes"); if (c) c.outerHTML = cartaoLembretes(); // ok ou bloqueado: mostra o passo a passo
        return;
      }
      if (a === "desligarLembretes") {
        if (await tentar(() => api.desativarLembretes(), b)) { aviso("Lembretes desligados."); const c = $("#lembretes"); if (c) c.outerHTML = cartaoLembretes(); }
        return;
      }
      if (a === "orei") {
        marcarOracao(ev.id, ev.atual.id);
        const caixa = $("#sequencia"); if (caixa) caixa.innerHTML = blocoSequencia(ev.id, ev.atual.id);
        aviso("Amém! Continue orando todos os dias até a revelação.");
      }
      if (a === "esconder") { estado.revelado[ev.id + ":" + ev.atual.id] = false; $("#revelacao").outerHTML = cartaoRevelacao(ev); }
      if (a === "reenviar") {
        if (!(await confirmar(`Gerar um novo acesso para <b>${esc(b.dataset.nome)}</b>?<br><br>O acesso atual dela para de funcionar e ela verá um aviso de que o acesso foi reiniciado.`, "Gerar novo acesso"))) return;
        const r = await tentar(() => api.reenviarAcesso({ eventId: ev.id, participanteId: b.dataset.id }), b);
        if (!r) return;
        const link = `${linkEvento(ev.id)}/acesso/${r.token}`;
        const msg = `Oi! Aqui está seu novo acesso ao *${ev.nome}* ✨\nToque no link e entre com sua conta Google:\n${link}`;
        const demoBtn = api.demo ? `<button class="btn secundario" data-resp="abrir">▶ Demo: abrir como a pessoa</button>` : "";
        const resp = await janela(`<h3>Novo acesso de ${esc(b.dataset.nome)}</h3><p>Mande este link <b>no privado</b> para a pessoa. Ele só funciona uma vez.</p>
          <input class="copiavel" readonly value="${esc(link)}">
          <div class="linha"><a class="btn whats" target="_blank" rel="noopener" href="${whats(msg)}">💬 Mandar no WhatsApp</a><button class="btn secundario" data-resp="sim">Fechar</button></div>${demoBtn}`);
        if (resp === "abrir") {
          estado.revelado = {};
          const destino = `#/e/${ev.id}/acesso/${r.token}`;
          if (memoria()) { rotaMem = destino; api.trocarPessoa("u6"); }
          else { api.trocarPessoa("u6"); location.hash = destino; }
          return;
        }
        renderNoLugar();
      }
      if (a === "vistoAviso") { await tentar(() => api.avisoVisto({ eventId: ev.id })); b.closest(".cartao").remove(); }
      if (a === "lerCorreio") {
        estado.abaCorreio = b.dataset.abaAlvo; estado.correioAberto = true;
        raiz.querySelectorAll("[data-aba]").forEach((x) => x.classList.toggle("ativa", x.dataset.aba === estado.abaCorreio));
        $("#dicaAba").textContent = dicaAba();
        $("#correio").scrollIntoView({ block: "start", behavior: "smooth" });
        $("#msgs").innerHTML = `<div class="giro pequeno"></div>`;
        return carregarCorreio(ev.id, ev.atual.id);
      }
      if (a === "atualizarCorreio") { estado.correioAberto = true; $("#msgs").innerHTML = `<div class="giro pequeno"></div>`; carregarCorreio(ev.id, ev.atual.id); }
    };
    raiz.onchange = async (e) => {
      if (e.target.dataset.acao === "comprei") {
        const r = await tentar(() => api.marcarCompra({ eventId: ev.id, comprou: e.target.checked, como: ev.atual.id }));
        if (r) aviso(e.target.checked ? "Que bênção! 🎁" : "Desmarcado.");
        else e.target.checked = !e.target.checked;
      }
    };
    const fp = $("#fPerfil");
    if (fp) fp.onsubmit = async (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(fp));
      // Estatísticas anônimas: sem nada no formulário. Quem pedir por e-mail para não usar a lista
      // fica com contribuir: false (marcado pelo dono no banco) e o app mantém o que estiver lá.
      d.contribuir = ev.atual.contribuir !== false;
      const r = await tentar(() => api.salvarPerfil({ eventId: ev.id, ...d, como: ev.atual.id }), fp.querySelector("button"));
      if (r) {
        Object.assign(ev.atual, d); aviso(ev.atual.dependente ? `Pronto! Informações de ${ev.atual.nome} salvas.` : "Pronto! Suas informações foram salvas.");
        const bt = fp.querySelector("button"); bt.textContent = "✓ Salvo"; bt.classList.add("salvo");
        setTimeout(() => { bt.textContent = "Salvar"; bt.classList.remove("salvo"); }, 2500);
      }
    };
    const fn = $("#fNomes");
    if (fn) fn.onsubmit = async (e) => {
      e.preventDefault();
      const nomes = fn.querySelector("textarea").value.split(/\n|,|;/).map((n) => n.trim()).filter(Boolean);
      // Nome já na lista ou repetido no próprio texto?
      const achados = [];
      nomes.forEach((linha, i) => {
        const nome = linha.split(">")[0].trim();
        const ja = iguais(ev.participantes, nome)[0] || nomes.slice(0, i).map((l) => ({ nome: l.split(">")[0].trim() })).find((o) => nomesParecidos(o.nome, nome));
        if (ja) achados.push([nome, ja]);
      });
      if (!(await confirmarRepetidos(achados))) return;
      const r = await tentar(() => api.adicionarNomes({ eventId: ev.id, nomes }), fn.querySelector("button"));
      if (r) { aviso(`${r.total} nome(s) adicionados. Mande o link no grupo!`); avisarSemResponsavel(r.semResponsavel); renderNoLugar(); }
    };
    const fd = $("#fDep");
    if (fd) fd.onsubmit = async (e) => {
      e.preventDefault();
      const nome = fd.querySelector("input").value.trim(); if (!nome) return;
      if (!(await confirmarRepetidos(iguais(ev.participantes, nome).map((ja) => [nome, ja])))) return;
      const r = await tentar(() => api.adicionarDependente({ eventId: ev.id, nome }), fd.querySelector("button"));
      if (r) { estado.como[ev.id] = r.id; aviso(`${nome} foi adicionado(a). Agora preencha os desejos dele(a).`); render(); }
    };
    const fm = $("#fMsg");
    if (fm) fm.onsubmit = async (e) => {
      e.preventDefault();
      const inp = fm.querySelector("input"); const t = inp.value.trim(); if (!t) return;
      const r = await tentar(() => api.enviarMensagem({ eventId: ev.id, para: estado.abaCorreio, texto: t, como: ev.atual.id }), fm.querySelector("button"));
      if (r) { inp.value = ""; estado.correioAberto = true; carregarCorreio(ev.id, ev.atual.id); }
    };
  }

  // ---------- painel do administrador (só números agregados) ----------
  const souAdmin = () => !!(api && api.souAdmin && api.souAdmin());
  async function telaAdmin() {
    const n = (v) => Number(v || 0).toLocaleString("pt-BR");
    const pct = (a, b) => (b ? Math.round((a / b) * 100) + "%" : "—");
    app().innerHTML = `
      <header class="topo"><a href="#/" class="voltar">‹ Início</a><h2>📊 Painel</h2>
        <p class="suave pequeno">Só números do app inteiro. Dos grupos, só o valor combinado é usado; nenhum nome, desejo, pedido de oração ou sorteio aparece.</p></header>
      <section class="cartao"><h3>Pessoas (logins)</h3>
        <p class="pequeno">Quantas pessoas já entraram, e quando, fica no console do Firebase, em Authentication › Usuários.</p>
        <a class="btn secundario" href="https://console.firebase.google.com/project/divino-presente/authentication/users" target="_blank" rel="noopener" data-logins>Ver logins no console do Firebase</a></section>
      <section class="cartao"><h3>Cliques nas ofertas</h3>
        <p class="pequeno">Os cliques nos links de presente são contados pelas próprias lojas, no painel de afiliado de cada uma (relatório de cliques).</p>
        <a class="btn secundario" href="https://associados.amazon.com.br/home/reports" target="_blank" rel="noopener" data-cliques="amazon">Cliques na Amazon (Associados)</a>
        <a class="btn secundario" href="https://afiliados.mercadolivre.com.br/" target="_blank" rel="noopener" data-cliques="ml">Cliques no Mercado Livre (Afiliados)</a>
        <a class="btn secundario" href="https://affiliate.shopee.com.br/" target="_blank" rel="noopener" data-cliques="shopee">Cliques na Shopee (Afiliados)</a></section>
      <div id="painel"><div class="carregando"><div class="giro"></div></div></div>
      ${rodape()}`;
    ligarRodape();
    const r = await tentar(() => api.estatisticas());
    const alvo = $("#painel"); if (!alvo) return;
    if (!r) { alvo.innerHTML = `<section class="cartao alerta"><h3>Não consegui carregar os números</h3><p>Confira a internet e tente de novo.</p><button class="btn" data-acao="recarregar">Tentar de novo</button></section>`; alvo.onclick = (e) => { if (e.target.closest("[data-acao=recarregar]")) render(); }; return; }
    const st = r.status || {};
    const sortearam = (st.sorteado || 0) + (st.arquivado || 0);
    const validos = (r.grupos || 0) - (st.cancelado || 0);
    const num = (rotulo, valor, extra = "") => `<div class="painel-num"><b>${valor}</b><span>${rotulo}</span>${extra ? `<small>${extra}</small>` : ""}</div>`;
    alvo.innerHTML = `
      <section class="cartao"><h3>Grupos</h3><div class="painel-grade">
        ${num("grupos criados", n(r.grupos))}
        ${num("fizeram o sorteio", n(sortearam), `${pct(sortearam, validos)} dos grupos não excluídos`)}
        ${num("aguardando sorteio", n(st.aberto))}
        ${num("sorteados, antes da revelação", n((st.sorteado || 0) - (r.revelados || 0)))}
        ${num("já revelados", n((r.revelados || 0) + (st.arquivado || 0)), "a data da revelação já passou")}
        ${num("excluídos", n(st.cancelado))}</div></section>
      <section class="cartao"><h3>Últimos 7 dias</h3><div class="painel-grade">
        ${num("grupos criados", n(r.criados7))}
        ${num("sorteios feitos", n(r.sorteados7))}</div></section>
      <div id="painelUso"></div>
      <div id="painelValores"><div class="carregando"><div class="giro"></div></div></div>
      <div id="painelDesejos"></div>
      ${blocoCatalogo()}
      <p class="pequeno suave painel-rodape">Atualizado às ${new Date(r.em || Date.now()).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })} ·
        <button class="mini" data-acao="recarregar">↻ Atualizar</button></p>`;
    alvo.onclick = (e) => { if (e.target.closest("[data-acao=recarregar]")) render(); };
    const uso = api.usoDoApp ? await tentar(() => api.usoDoApp()) : null;
    const bu = $("#painelUso"); if (bu) bu.innerHTML = blocoUso(uso);
    const textos = await tentar(() => api.valoresDosGrupos());
    const box = $("#painelValores"); if (!box) return;
    box.innerHTML = textos && window.Sugestoes ? blocoValores(window.Sugestoes.resumoValores(textos)) : `<p class="pequeno suave">Não consegui carregar os valores.</p>`;
    const est = await tentar(() => api.estatisticasDesejos());
    const bd = $("#painelDesejos"); if (bd) bd.innerHTML = blocoDesejos(est);
  }

  // Intensidade de uso: quantas pessoas abriram o app, somado pelo robô uma vez por dia (só contagens).
  function blocoUso(u) {
    const n = (v) => Number(v || 0).toLocaleString("pt-BR");
    const pct = (a, b) => (b ? Math.round((a / b) * 100) + "%" : "—");
    const cab = `<h3>Uso do app</h3>
      <p class="pequeno suave">Quantas pessoas abriram o app com a conta logada. Contado pelo robô uma vez por dia, de manhã; só números, nenhum nome.</p>`;
    if (!u || !u.hoje) return `<section class="cartao" id="uso">${cab}<p>Ainda sem dados: os números aparecem aqui depois da próxima contagem do robô.</p></section>`;
    const h = u.hoje, hist = (u.historico || []).slice(-14);
    const maior = Math.max(1, ...hist.map((x) => x.ativos1 || 0));
    const fmt = (d) => d.slice(8, 10) + "/" + d.slice(5, 7);
    const barras = hist.length > 1 ? `<h4>Abriram o app, dia a dia</h4><ol class="uso-barras">${hist.map((x) =>
      `<li><span class="uso-dia">${fmt(x.data)}</span><span class="uso-barra" style="width:${Math.max(2, Math.round(((x.ativos1 || 0) / maior) * 100))}%"></span><b>${n(x.ativos1)}</b></li>`).join("")}</ol>` : "";
    return `<section class="cartao" id="uso">${cab}<div class="painel-grade">
        <div class="painel-num"><b>${n(h.ativos1)}</b><span>abriram nas últimas 24 horas</span></div>
        <div class="painel-num"><b>${n(h.ativos7)}</b><span>abriram nos últimos 7 dias</span><small>${pct(h.ativos7, h.total)} das contas</small></div>
        <div class="painel-num"><b>${n(h.ativos30)}</b><span>abriram nos últimos 30 dias</span><small>${pct(h.ativos30, h.total)} das contas</small></div>
        <div class="painel-num"><b>${n(h.voltaram7)}</b><span>voltaram nos últimos 7 dias</span><small>contas com mais de 7 dias que abriram de novo</small></div>
        <div class="painel-num"><b>${n(h.novos7)}</b><span>contas novas em 7 dias</span></div>
        <div class="painel-num"><b>${n(h.total)}</b><span>contas no total</span></div></div>
      ${barras}
      <p class="pequeno suave">Contagem de ${fmt(h.data)} às ${new Date(u.atualizadoEm).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}.</p></section>`;
  }

  // O que as pessoas pedem: só de quem deu permissão, somado pelo robô; só aparece o que 5 ou mais pediram.
  function blocoDesejos(r) {
    const n = (v) => Number(v || 0).toLocaleString("pt-BR");
    const lista = (pares) => (pares && pares.length ? `<ol class="painel-lista">${pares.map((x) => (Array.isArray(x) ? { nome: x[0], n: x[1] } : x)).map((x) => `<li>${esc(x.nome)} <small>${x.n}</small></li>`).join("")}</ol>` : `<p class="pequeno suave">Ainda nada com 5 pessoas ou mais.</p>`);
    const cab = `<h3>O que as pessoas pedem</h3>
      <p class="pequeno suave">Listas de todos os grupos (menos de quem pediu para não usar), somadas uma vez por dia. Um item ou recorte só aparece quando pelo menos ${(r && r.minimo) || 5} pessoas pediram; nenhum nome ou lista é mostrado.</p>`;
    if (!r || !r.pessoas) return `<section class="cartao" id="desejos">${cab}<p>Ainda sem dados: os números aparecem aqui depois da próxima soma do robô.</p></section>`;
    return `<section class="cartao" id="desejos">${cab}
      <p><b>${n(r.pessoas)}</b> pessoas com lista · atualizado em ${new Date(r.atualizadoEm).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</p>
      <div class="duas-colunas"><div><h4>Itens mais pedidos</h4>${lista(r.geral.itens)}</div><div><h4>Ideias do catálogo</h4>${lista(r.geral.categorias)}</div></div>
      ${(r.grupos || []).map((g) => `<details><summary>${esc(g.faixa ? nomeFaixa(g.faixa) : "Idade não informada")} <small>(${g.pessoas} pessoas)</small></summary>
        <div class="duas-colunas"><div><h4>Itens</h4>${lista(g.itens)}</div><div><h4>Ideias do catálogo</h4>${lista(g.categorias)}</div></div></details>`).join("")}
      ${(r.porValor || []).length ? `<h4>Por valor do grupo</h4>${r.porValor.map((v) => `<details><summary>${esc(v.rotulo)} <small>(${v.pessoas} pessoas)</small></summary>${lista(v.categorias)}</details>`).join("")}` : ""}
    </section>`;
  }

  const reais = (v) => (v == null ? "—" : "R$ " + Math.round(v).toLocaleString("pt-BR"));
  function blocoValores(r) {
    const num = (rotulo, valor) => `<div class="painel-num"><b>${valor}</b><span>${rotulo}</span></div>`;
    const maxG = Math.max(1, ...r.faixas.map((f) => f.grupos));
    return `<section class="cartao" id="valores"><h3>Valor do amigo secreto</h3>
      <div class="painel-grade">
        ${num("média", reais(r.media))}
        ${num("mediana", reais(r.mediana))}
        ${num("menor valor", reais(r.menor))}
        ${num("maior valor", reais(r.maior))}</div>
      <p class="pequeno suave">${r.comValor} de ${r.total} grupos informaram um valor. Quando o valor é uma faixa ("R$ 50 a 100"), conta o maior.</p>
      <table class="painel-faixas"><thead><tr><th>Faixa</th><th>Grupos</th><th>Ideias no catálogo</th></tr></thead><tbody>
        ${r.faixas.map((f) => `<tr><td>${f.rotulo}</td><td><span class="barra" style="--p:${Math.round((f.grupos / maxG) * 100)}%"></span>${f.grupos}</td><td>${f.produtos}</td></tr>`).join("")}
      </tbody></table></section>`;
  }

  function blocoCatalogo() {
    if (!window.Sugestoes) return "";
    const NOME_FAIXA = { crianca: "criança", adolescente: "adolescente", adulto: "adulto", "60mais": "60+" };
    const itens = [...window.Sugestoes.CATALOGO].sort((a, b) => a.preco - b.preco);
    return `<section class="cartao" id="produtos"><h3>Produtos do catálogo (${itens.length})</h3>
      <p class="pequeno suave">As ideias que o app sugere, do mais barato ao mais caro. Aqui os links abrem a loja sem a etiqueta de afiliado (para você conferir sem gerar clique). ✓ = produto escolhido com link próprio.</p>
      <details><summary>Ver a lista</summary>
      <table class="painel-produtos"><thead><tr><th>Produto</th><th>~Preço</th><th>Para</th><th>Lojas</th></tr></thead><tbody>
        ${itens.map((i) => {
          const ml = i.link || "https://lista.mercadolivre.com.br/" + encodeURIComponent(i.busca.replace(/\s+/g, "-"));
          const amz = "https://www.amazon.com.br/s?k=" + encodeURIComponent(i.busca);
          return `<tr><td>${esc(i.titulo)}</td><td>${reais(i.preco)}</td><td>${i.faixas.map((f) => NOME_FAIXA[f] || f).join(", ")}</td>
            <td><a href="${esc(amz)}" target="_blank" rel="noopener noreferrer">Amazon</a> · <a href="${esc(ml)}" target="_blank" rel="noopener noreferrer">ML${i.link ? " ✓" : ""}</a></td></tr>`;
        }).join("")}
      </tbody></table></details></section>`;
  }

  // ---------- rodapé e demo ----------
  const rodape = () => `<footer class="rodape">${estado.evAtual && passosDoTour(estado.evAtual) ? `<button class="mini" data-rever-tour>🧭 Ver o passo a passo</button> ` : ""}${souAdmin() ? `<a class="mini" href="#/admin" data-painel>📊 Painel</a> ` : ""}<button class="mini" data-sair>Sair</button><p>Feito com 💛 para abençoar famílias · <a href="/privacidade" target="_blank" rel="noopener">Privacidade</a></p><p class="versao">versão ${VERSAO}</p></footer>`;
  function ligarRodape() {
    const s = $("[data-sair]");
    if (s) s.addEventListener("click", async (e) => { e.stopPropagation(); await api.sair(); ir("#/"); });
    const t = $("[data-rever-tour]");
    if (t) t.addEventListener("click", (e) => { e.stopPropagation(); if (estado.evAtual) tourDoGrupo(estado.evAtual, true); });
  }

  function barraDemo() {
    let b = $("#barraDemo");
    if (!api.demo) { if (b) b.remove(); return; }
    if (!b) {
      b = document.createElement("div"); b.id = "barraDemo";
      document.body.prepend(b);
    }
    const atual = api.pessoaAtual();
    b.innerHTML = `<b>Demonstração</b> · ver como:
      <select id="trocaPessoa">${api.pessoas.map((p) => `<option value="${p.uid}" ${p.uid === atual ? "selected" : ""}>${esc(p.nome)}</option>`).join("")}</select>
      <button id="reiniciaDemo" title="Recomeçar a demonstração">↺</button>`;
    $("#trocaPessoa").onchange = (e) => { document.querySelectorAll(".fundo, .tour").forEach((f) => f.remove()); estado.revelado = {}; estado.abaCorreio = "amigo"; api.trocarPessoa(e.target.value); };
    $("#reiniciaDemo").onclick = async () => {
      if (await confirmar("Recomeçar a demonstração do zero?", "Recomeçar")) { estado.revelado = {}; api.reiniciarDemo(); ir("#/e/demo1"); }
    };
  }

  window.App = {
    start(a) {
      api = a;
      api.aoMudarLogin((u) => { usuario = u; render(); });
      window.addEventListener("hashchange", () => { if (!memoria()) render(); });
      document.addEventListener("click", (e) => {
        const bAj = e.target.closest("[data-ajuda]");
        if (bAj) { e.preventDefault(); mostrarAjuda(bAj.dataset.ajuda); return; }
        const a = memoria() && e.target.closest('a[href^="#/"]');
        if (a) { e.preventDefault(); ir(a.getAttribute("href")); }
      });
      if (api.demo && !hashAtual().startsWith("#/e/")) {
        if (memoria()) rotaMem = "#/e/demo1"; else location.hash = "#/e/demo1";
      }
      if ("serviceWorker" in navigator && !api.demo && location.protocol === "https:") {
        navigator.serviceWorker.register("sw.js").catch(() => {});
      }
    },
  };
})();
