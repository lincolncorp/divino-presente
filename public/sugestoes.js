// Sugestões de presente com links de parceiros (Mercado Livre Afiliados e Amazon Associados).
// Produtos do Mercado Livre escolhidos em 29/11/2026 (bem avaliados, preço de amigo secreto); links do Gerador de link (etiqueta eberlincoln).
//
// PRIVACIDADE: a escolha das sugestões acontece só no celular, comparando palavras-chave.
// O link aberto é sempre um link FIXO do catálogo abaixo: nunca leva o nome da pessoa,
// o texto da lista de desejos ou qualquer dado do grupo.
//
// COMO GANHAR COMISSÃO (Mercado Livre):
//  1. Entre em afiliados.mercadolivre.com.br > Ferramentas > Gerador de link.
//  2. Abra o produto que quer indicar, copie a URL e cole no gerador (etiqueta sugerida: "divinopresente").
//  3. Cole o link gerado (ex.: https://mercadolivre.com/sec/XXXXXXX) no campo `link` do item.
// Enquanto `link` estiver vazio, o botão abre a busca comum do Mercado Livre (sem comissão).
// AMAZON (Associados): o botão abre uma BUSCA filtrada, montada assim:
//   termos do catálogo + palavras do catálogo que apareceram na lista de desejos + termo da idade
//   + faixa de preço do grupo + etiqueta. Só vão palavras do vocabulário fixo do catálogo:
//   nunca o texto livre da lista, nome ou grupo.
(function () {
  const AMAZON_TAG = "divinopresent-20";
  const CATALOGO = [
    // id, título, palavras que puxam a sugestão, faixas, preço aproximado (R$), link de afiliado
    { id: "manta", titulo: "Manta de microfibra macia", palavras: ["manta", "coberta", "cobertor", "sofá", "frio", "casa"], faixas: ["adulto", "60mais"], preco: 55, busca: "manta sofa microfibra", link: "https://meli.la/2GAxkfY" },
    { id: "caneca", titulo: "Caneca de porcelana “O Senhor é meu pastor”", palavras: ["caneca", "café", "chá", "xícara", "versículo", "bíblia"], faixas: ["adolescente", "adulto", "60mais"], preco: 33, busca: "caneca ceramica versiculo", link: "https://meli.la/1tSm8QJ" },
    { id: "biblia", titulo: "Bíblia com Harpa, letra extra grande", palavras: ["bíblia", "biblia", "palavra", "estudo", "igreja", "letra grande"], faixas: ["adolescente", "adulto", "60mais"], preco: 78, busca: "biblia letra grande", link: "https://meli.la/2YQHdYe" },
    { id: "devocional", titulo: "Devocional “Oi Deus, sou eu de novo”", palavras: ["livro", "devocional", "leitura", "ler", "oração", "fé"], faixas: ["adolescente", "adulto", "60mais"], preco: 55, busca: "livro devocional diario", link: "https://meli.la/2iUBAxd" },
    { id: "cha", titulo: "Kit presente de chás", palavras: ["chá", "cha", "chás", "infusão", "kit"], faixas: ["adulto", "60mais"], preco: 78, busca: "kit chas presente", link: "https://meli.la/1TJeEk9" },
    { id: "cafe", titulo: "Kit café gourmet", palavras: ["café", "cafe", "cafeteira", "grão", "gourmet"], faixas: ["adulto", "60mais"], preco: 70, busca: "kit cafe gourmet presente", link: "" },
    { id: "chocolate", titulo: "Tubo de M&M’s para presente", palavras: ["chocolate", "doce", "doces", "bombom", "cacau"], faixas: ["crianca", "adolescente", "adulto", "60mais"], preco: 55, busca: "caixa chocolate presente", link: "https://meli.la/1L9t8LF" },
    { id: "receitas", titulo: "Livro de receitas", palavras: ["receita", "receitas", "cozinhar", "cozinha", "bolo"], faixas: ["adulto", "60mais"], preco: 60, busca: "livro de receitas", link: "" },
    { id: "chinelo", titulo: "Pantufa atoalhada confortável", palavras: ["chinelo", "pantufa", "calçado", "pé", "conforto"], faixas: ["adulto", "60mais"], preco: 23, busca: "pantufa confortavel", link: "https://meli.la/2PRQ2Bk" },
    { id: "camisa", titulo: "Camisa polo canelada", palavras: ["camisa", "polo", "roupa", "camiseta"], faixas: ["adolescente", "adulto", "60mais"], preco: 43, busca: "camisa polo masculina", link: "https://meli.la/13dbWwJ" },
    { id: "fone", titulo: "Fone sem fio Xiaomi Redmi Buds", palavras: ["fone", "música", "musica", "bluetooth", "ouvido"], faixas: ["adolescente", "adulto"], preco: 78, busca: "fone de ouvido bluetooth", link: "https://meli.la/1Sr2Ysk" },
    { id: "garrafa", titulo: "Garrafa térmica Termolar 1 L", palavras: ["garrafa", "térmica", "água", "academia", "treino"], faixas: ["adolescente", "adulto"], preco: 66, busca: "garrafa termica inox", link: "https://meli.la/1E2gZ8N" },
    { id: "perfume", titulo: "Body splash Cuide-se Bem", palavras: ["perfume", "colônia", "cheiro", "body splash"], faixas: ["adolescente", "adulto"], preco: 64, busca: "body splash presente", link: "https://meli.la/2oY5o3d" },
    { id: "skincare", titulo: "Kit skincare e maquiagem", palavras: ["skincare", "creme", "pele", "hidratante", "beleza"], faixas: ["adolescente", "adulto"], preco: 66, busca: "kit skincare presente", link: "https://meli.la/19cALZm" },
    { id: "planta", titulo: "Kit com 10 suculentas", palavras: ["planta", "plantas", "suculenta", "jardim", "flor", "vaso"], faixas: ["adulto", "60mais"], preco: 34, busca: "kit suculentas vaso", link: "https://meli.la/1935Zig" },
    { id: "quebracabeca", titulo: "Quebra-cabeça 500 peças", palavras: ["quebra-cabeça", "quebra cabeça", "jogo", "passatempo"], faixas: ["adolescente", "adulto", "60mais"], preco: 62, busca: "quebra cabeca 500 pecas", link: "https://meli.la/1mVoNir" },
    { id: "jogo", titulo: "Jogo Perfil 8 (família)", palavras: ["jogo", "tabuleiro", "família", "diversão"], faixas: ["crianca", "adolescente", "adulto"], preco: 113, busca: "jogo de tabuleiro familia", link: "https://meli.la/2eYgqf6" },
    { id: "lego", titulo: "Blocos de montar magnéticos", palavras: ["lego", "montar", "blocos", "brinquedo"], faixas: ["crianca"], preco: 50, busca: "blocos de montar infantil", link: "https://meli.la/2sM4DEt" },
    { id: "pintura", titulo: "Maleta de pintura infantil", palavras: ["pintura", "desenho", "lápis", "colorir", "arte"], faixas: ["crianca", "adolescente"], preco: 39, busca: "kit pintura infantil", link: "https://meli.la/17pbUW6" },
    { id: "livroinfantil", titulo: "Bíblia infantil ilustrada + 365 histórias", palavras: ["bíblia", "historinha", "livro", "infantil"], faixas: ["crianca"], preco: 27, busca: "biblia infantil ilustrada", link: "https://meli.la/32vNsHo" },
    { id: "pelucia", titulo: "Pelúcia de capivara", palavras: ["pelúcia", "ursinho", "boneco", "boneca"], faixas: ["crianca"], preco: 31, busca: "pelucia presente", link: "https://meli.la/1tkLCJN" },
    { id: "luminaria", titulo: "Luminária LED recarregável", palavras: ["luminária", "luz", "leitura", "mesa", "quarto"], faixas: ["adolescente", "adulto", "60mais"], preco: 35, busca: "luminaria de mesa led", link: "https://meli.la/2ZNZkF7" },
    { id: "carteira", titulo: "Carteira de couro legítimo", palavras: ["carteira", "couro"], faixas: ["adolescente", "adulto", "60mais"], preco: 42, busca: "carteira couro masculina", link: "https://meli.la/1Nic3xD" },
    { id: "bolsa", titulo: "Kit 3 necessaires", palavras: ["bolsa", "necessaire", "nécessaire", "viagem"], faixas: ["adolescente", "adulto", "60mais"], preco: 28, busca: "necessaire feminina", link: "https://meli.la/1pwmLCG" },
  ];

  const sem = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

  // Termo de idade para a busca da Amazon (adulto não precisa de filtro).
  const IDADE = { crianca: "infantil", adolescente: "juvenil" };

  function buscaAmazon(item, palavrasDoDesejo, faixa, teto) {
    const termos = [];
    const add = (t) => { const k = sem(t); if (k && !termos.some((x) => sem(x) === k)) termos.push(t); };
    palavrasDoDesejo.forEach(add);
    item.busca.split(/\s+/).forEach(add);
    if (IDADE[faixa]) add(IDADE[faixa]);
    let url = "https://www.amazon.com.br/s?k=" + encodeURIComponent(termos.join(" "));
    // Faixa de preço (centavos): de 30% do valor até o valor do grupo + 15%.
    if (teto) url += "&rh=" + encodeURIComponent("p_36:" + Math.round(teto * 30) + "-" + Math.round(teto * 115));
    return url + "&tag=" + encodeURIComponent(AMAZON_TAG);
  }

  // "até R$ 80", "R$80", "80 reais" -> 80
  function valorMaximo(texto) {
    const m = sem(texto).match(/(\d+[.,]?\d*)/);
    return m ? parseFloat(m[1].replace(",", ".")) : null;
  }

  /**
   * Escolhe sugestões a partir do que a pessoa escreveu, da faixa e do valor do grupo.
   * Nada sai do celular: a comparação é local, e o resultado só tem itens do catálogo.
   */
  function sugerir({ desejos = "", faixa = "", evitar = "", valor = "" }, quantidade = 4) {
    const texto = " " + sem(desejos) + " ";
    const proibido = sem(evitar);
    const teto = valorMaximo(valor);
    const candidatos = CATALOGO
      .filter((i) => !i.palavras.some((p) => proibido && proibido.includes(sem(p))))
      .filter((i) => !proibido || !proibido.includes(sem(i.titulo).split(" ")[0]))
      .filter((i) => teto == null || i.preco <= teto * 1.15)
      .map((i) => {
        const acertos = i.palavras.filter((p) => texto.includes(sem(p))).length;
        const pontos = acertos * 10 + (faixa && i.faixas.includes(faixa) ? 3 : 0) + (faixa ? 0 : 1);
        return { item: i, acertos, palavrasDoDesejo: i.palavras.filter((p) => texto.includes(sem(p))), pontos };
      })
      .filter((c) => !faixa || c.item.faixas.includes(faixa))
      .sort((a, b) => b.pontos - a.pontos || a.item.preco - b.item.preco);
    return candidatos.slice(0, quantidade).map(({ item, acertos, palavrasDoDesejo }) => {
      const ml = item.link || "https://lista.mercadolivre.com.br/" + encodeURIComponent(item.busca.replace(/\s+/g, "-"));
      const lojas = [];
      if (AMAZON_TAG) lojas.push({ nome: "Amazon", url: buscaAmazon(item, palavrasDoDesejo, faixa, teto), afiliado: true });
      lojas.push({ nome: "Mercado Livre", url: ml, afiliado: !!item.link });
      return { id: item.id, titulo: item.titulo, preco: item.preco, combinaComDesejo: acertos > 0, url: lojas[0].url, lojas };
    });
  }

  /**
   * "Procurar o que a pessoa pediu": cada item da lista de desejos vira uma busca na Amazon
   * com a nossa etiqueta. O link leva só o texto do desejo (sem nome, grupo ou pedido de oração);
   * nomes de participantes que aparecerem no texto são retirados antes.
   */
  function buscasDoDesejo({ desejos = "", faixa = "", valor = "", nomes = [] }, quantidade = 3) {
    if (!AMAZON_TAG) return [];
    const proibidos = new Set(nomes.flatMap((n) => sem(n).split(/\s+/)).filter((w) => w.length > 1));
    const teto = valorMaximo(valor);
    const vistos = new Set();
    return String(desejos)
      .split(/\n|;|,|\bou\b|•|\s-\s/i)
      .map((t) => t.replace(/^[\s\d.)*•-]+/, "").replace(/\s+/g, " ").trim())
      .map((t) => t.split(" ").filter((w) => !proibidos.has(sem(w).replace(/[^a-z0-9]/g, ""))).join(" "))
      .filter((t) => t.length >= 3 && /[a-z]/i.test(sem(t)))
      .filter((t) => { const k = sem(t); if (vistos.has(k)) return false; vistos.add(k); return true; })
      .slice(0, quantidade)
      .map((t) => {
        const termo = t.slice(0, 60) + (IDADE[faixa] ? " " + IDADE[faixa] : "");
        let url = "https://www.amazon.com.br/s?k=" + encodeURIComponent(termo);
        if (teto) url += "&rh=" + encodeURIComponent("p_36:" + Math.round(teto * 30) + "-" + Math.round(teto * 115));
        return { texto: t.slice(0, 60), url: url + "&tag=" + encodeURIComponent(AMAZON_TAG) };
      });
  }

  window.Sugestoes = { sugerir, buscasDoDesejo, CATALOGO, temAmazon: !!AMAZON_TAG };
})();
