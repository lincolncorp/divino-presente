// Sugestões de presente com links de parceiros (Mercado Livre Afiliados; TikTok Shop no futuro).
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
// AMAZON (Associados): basta a etiqueta abaixo. O link é uma BUSCA fixa do catálogo + a etiqueta;
// nunca vai nome, desejos ou grupo.
(function () {
  const AMAZON_TAG = "divinopresent-20";
  const CATALOGO = [
    // id, título, palavras que puxam a sugestão, faixas, preço aproximado (R$), link de afiliado
    { id: "manta", titulo: "Manta de sofá macia", palavras: ["manta", "coberta", "cobertor", "sofá", "frio", "casa"], faixas: ["adulto", "60mais"], preco: 70, busca: "manta sofa microfibra", link: "" },
    { id: "caneca", titulo: "Caneca de cerâmica com versículo", palavras: ["caneca", "café", "chá", "xícara", "versículo", "bíblia"], faixas: ["adolescente", "adulto", "60mais"], preco: 40, busca: "caneca ceramica versiculo", link: "" },
    { id: "biblia", titulo: "Bíblia de estudo / letra grande", palavras: ["bíblia", "biblia", "palavra", "estudo", "igreja", "letra grande"], faixas: ["adolescente", "adulto", "60mais"], preco: 90, busca: "biblia letra grande", link: "" },
    { id: "devocional", titulo: "Livro devocional diário", palavras: ["livro", "devocional", "leitura", "ler", "oração", "fé"], faixas: ["adolescente", "adulto", "60mais"], preco: 50, busca: "livro devocional diario", link: "" },
    { id: "cha", titulo: "Kit de chás especiais", palavras: ["chá", "cha", "chás", "infusão", "kit"], faixas: ["adulto", "60mais"], preco: 60, busca: "kit chas presente", link: "" },
    { id: "cafe", titulo: "Kit café gourmet", palavras: ["café", "cafe", "cafeteira", "grão", "gourmet"], faixas: ["adulto", "60mais"], preco: 70, busca: "kit cafe gourmet presente", link: "" },
    { id: "chocolate", titulo: "Caixa de chocolates finos", palavras: ["chocolate", "doce", "doces", "bombom", "cacau"], faixas: ["crianca", "adolescente", "adulto", "60mais"], preco: 50, busca: "caixa chocolate presente", link: "" },
    { id: "receitas", titulo: "Livro de receitas", palavras: ["receita", "receitas", "cozinhar", "cozinha", "bolo"], faixas: ["adulto", "60mais"], preco: 60, busca: "livro de receitas", link: "" },
    { id: "chinelo", titulo: "Chinelo / pantufa confortável", palavras: ["chinelo", "pantufa", "calçado", "pé", "conforto"], faixas: ["adulto", "60mais"], preco: 50, busca: "pantufa confortavel", link: "" },
    { id: "camisa", titulo: "Camisa polo", palavras: ["camisa", "polo", "roupa", "camiseta"], faixas: ["adolescente", "adulto", "60mais"], preco: 80, busca: "camisa polo masculina", link: "" },
    { id: "fone", titulo: "Fone de ouvido bluetooth", palavras: ["fone", "música", "musica", "bluetooth", "ouvido"], faixas: ["adolescente", "adulto"], preco: 80, busca: "fone de ouvido bluetooth", link: "" },
    { id: "garrafa", titulo: "Garrafa térmica", palavras: ["garrafa", "térmica", "água", "academia", "treino"], faixas: ["adolescente", "adulto"], preco: 60, busca: "garrafa termica inox", link: "" },
    { id: "perfume", titulo: "Body splash / perfume suave", palavras: ["perfume", "colônia", "cheiro", "body splash"], faixas: ["adolescente", "adulto"], preco: 70, busca: "body splash presente", link: "" },
    { id: "skincare", titulo: "Kit de cuidados com a pele", palavras: ["skincare", "creme", "pele", "hidratante", "beleza"], faixas: ["adolescente", "adulto"], preco: 70, busca: "kit skincare presente", link: "" },
    { id: "planta", titulo: "Vaso com suculentas", palavras: ["planta", "plantas", "suculenta", "jardim", "flor", "vaso"], faixas: ["adulto", "60mais"], preco: 40, busca: "kit suculentas vaso", link: "" },
    { id: "quebracabeca", titulo: "Quebra-cabeça 500 peças", palavras: ["quebra-cabeça", "quebra cabeça", "jogo", "passatempo"], faixas: ["adolescente", "adulto", "60mais"], preco: 50, busca: "quebra cabeca 500 pecas", link: "" },
    { id: "jogo", titulo: "Jogo de tabuleiro para família", palavras: ["jogo", "tabuleiro", "família", "diversão"], faixas: ["crianca", "adolescente", "adulto"], preco: 90, busca: "jogo de tabuleiro familia", link: "" },
    { id: "lego", titulo: "Blocos de montar", palavras: ["lego", "montar", "blocos", "brinquedo"], faixas: ["crianca"], preco: 80, busca: "blocos de montar infantil", link: "" },
    { id: "pintura", titulo: "Kit de pintura e desenho", palavras: ["pintura", "desenho", "lápis", "colorir", "arte"], faixas: ["crianca", "adolescente"], preco: 50, busca: "kit pintura infantil", link: "" },
    { id: "livroinfantil", titulo: "Bíblia infantil ilustrada", palavras: ["bíblia", "historinha", "livro", "infantil"], faixas: ["crianca"], preco: 50, busca: "biblia infantil ilustrada", link: "" },
    { id: "pelucia", titulo: "Pelúcia", palavras: ["pelúcia", "ursinho", "boneco", "boneca"], faixas: ["crianca"], preco: 60, busca: "pelucia presente", link: "" },
    { id: "luminaria", titulo: "Luminária de mesa LED", palavras: ["luminária", "luz", "leitura", "mesa", "quarto"], faixas: ["adolescente", "adulto", "60mais"], preco: 60, busca: "luminaria de mesa led", link: "" },
    { id: "carteira", titulo: "Carteira de couro", palavras: ["carteira", "couro"], faixas: ["adolescente", "adulto", "60mais"], preco: 60, busca: "carteira couro masculina", link: "" },
    { id: "bolsa", titulo: "Bolsa / necessaire", palavras: ["bolsa", "necessaire", "nécessaire", "viagem"], faixas: ["adolescente", "adulto", "60mais"], preco: 70, busca: "necessaire feminina", link: "" },
  ];

  const sem = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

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
        return { item: i, acertos, pontos };
      })
      .filter((c) => !faixa || c.item.faixas.includes(faixa))
      .sort((a, b) => b.pontos - a.pontos || a.item.preco - b.item.preco);
    return candidatos.slice(0, quantidade).map(({ item, acertos }) => {
      const ml = item.link || "https://lista.mercadolivre.com.br/" + encodeURIComponent(item.busca.replace(/\s+/g, "-"));
      const lojas = [];
      if (AMAZON_TAG) lojas.push({ nome: "Amazon", url: "https://www.amazon.com.br/s?k=" + encodeURIComponent(item.busca) + "&tag=" + encodeURIComponent(AMAZON_TAG), afiliado: true });
      lojas.push({ nome: "Mercado Livre", url: ml, afiliado: !!item.link });
      return { id: item.id, titulo: item.titulo, preco: item.preco, combinaComDesejo: acertos > 0, url: lojas[0].url, lojas };
    });
  }

  window.Sugestoes = { sugerir, CATALOGO, temAmazon: !!AMAZON_TAG };
})();
