// Medição anônima (Google Analytics 4) para saber de onde as pessoas chegam
// e quantos grupos cada divulgação gera. Nunca envia nome, e-mail, desejos,
// grupo ou quem tirou quem: só o nome do evento (ex.: "grupo_criado").
// Cookies só depois do "Aceitar" (modo de consentimento do Google).
(function () {
  const ID = window.DP_MEDICAO_ID || "";
  const CHAVE = "dp-consentimento";
  const demo = new URLSearchParams(location.search).has("demo");
  const ler = () => { try { return localStorage.getItem(CHAVE); } catch { return null; } };
  const gravar = (v) => { try { localStorage.setItem(CHAVE, v); } catch {} };

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  const ativo = !!ID && !demo && !/^(localhost|127\.)/.test(location.hostname);

  if (ativo) {
    const aceitou = ler() === "sim";
    gtag("consent", "default", {
      analytics_storage: aceitou ? "granted" : "denied",
      ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
    });
    gtag("js", new Date());
    gtag("config", ID, { send_page_view: true, allow_google_signals: false, allow_ad_personalization_signals: false });
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(ID);
    document.head.appendChild(s);
  }

  // Eventos permitidos e o único parâmetro aceito (sem dados pessoais)
  const PERMITIDOS = { grupo_criado: [], entrou_no_grupo: [], sorteio_feito: [], clique_presente: ["loja", "origem"], tour_concluido: ["tipo"] };
  function medir(nome, params = {}) {
    if (!ativo || !(nome in PERMITIDOS)) return;
    const limpo = {};
    for (const k of PERMITIDOS[nome]) if (typeof params[k] === "string") limpo[k] = params[k].slice(0, 30);
    gtag("event", nome, limpo);
  }

  function aviso() {
    if (!ativo || ler()) return;
    const d = document.createElement("div");
    d.className = "aviso-cookies";
    d.setAttribute("role", "dialog");
    d.innerHTML = `<p>🍪 Usamos uma medição anônima para saber como as pessoas conhecem o app. Nada do seu grupo, desejos ou nome é enviado. <a href="/privacidade" target="_blank" rel="noopener">Saiba mais</a></p>
      <div class="linha"><button class="btn secundario" data-c="nao">Recusar</button><button class="btn" data-c="sim">Aceitar</button></div>`;
    d.addEventListener("click", (e) => {
      const b = e.target.closest("[data-c]"); if (!b) return;
      gravar(b.dataset.c);
      if (b.dataset.c === "sim") gtag("consent", "update", { analytics_storage: "granted" });
      d.remove();
    });
    document.body.appendChild(d);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", aviso); else aviso();

  window.Medicao = { medir, ativo };
})();
