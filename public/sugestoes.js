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
    { id: "cha", titulo: "Kit presente de chás", palavras: ["chá", "cha", "chás", "infusão", "kit"], faixas: ["adulto", "60mais"], preco: 78, busca: "kit chas presente", link: "" },
    { id: "cafe", titulo: "Kit café gourmet", palavras: ["café", "cafe", "cafeteira", "grão", "gourmet"], faixas: ["adulto", "60mais"], preco: 70, busca: "kit cafe gourmet presente", link: "" },
    { id: "chocolate", titulo: "Tubo de M&M’s para presente", palavras: ["chocolate", "doce", "doces", "bombom", "cacau"], faixas: ["crianca", "adolescente", "adulto", "60mais"], preco: 55, busca: "caixa chocolate presente", link: "https://meli.la/1L9t8LF" },
    { id: "receitas", titulo: "Livro de receitas", palavras: ["receita", "receitas", "cozinhar", "cozinha", "bolo"], faixas: ["adulto", "60mais"], preco: 60, busca: "livro de receitas", link: "" },
    { id: "chinelo", titulo: "Pantufa atoalhada confortável", palavras: ["chinelo", "pantufa", "calçado", "pé", "conforto"], faixas: ["adulto", "60mais"], preco: 23, busca: "pantufa confortavel", link: "https://meli.la/2PRQ2Bk" },
    { id: "camisa", titulo: "Camisa polo canelada", palavras: ["camisa", "polo", "roupa", "camiseta"], faixas: ["adolescente", "adulto", "60mais"], preco: 43, busca: "camisa polo masculina", link: "" },
    { id: "fone", titulo: "Fone sem fio Xiaomi Redmi Buds", palavras: ["fone", "música", "musica", "bluetooth", "ouvido"], faixas: ["adolescente", "adulto"], preco: 78, busca: "fone de ouvido bluetooth", link: "https://meli.la/1Sr2Ysk" },
    { id: "garrafa", titulo: "Garrafa térmica Termolar 1 L", palavras: ["garrafa", "térmica", "água", "academia", "treino"], faixas: ["adolescente", "adulto"], preco: 66, busca: "garrafa termica inox", link: "https://meli.la/1E2gZ8N" },
    { id: "perfume", titulo: "Body splash Cuide-se Bem", palavras: ["perfume", "colônia", "cheiro", "body splash"], faixas: ["adolescente", "adulto"], preco: 64, busca: "body splash presente", link: "https://meli.la/2oY5o3d" },
    { id: "skincare", titulo: "Kit skincare e maquiagem", palavras: ["skincare", "creme", "pele", "hidratante", "beleza"], faixas: ["adolescente", "adulto"], preco: 66, busca: "kit skincare presente", link: "https://meli.la/19cALZm" },
    { id: "planta", titulo: "Kit com 10 suculentas", palavras: ["planta", "plantas", "suculenta", "jardim", "flor", "vaso"], faixas: ["adulto", "60mais"], preco: 34, busca: "kit suculentas vaso", link: "https://meli.la/1935Zig" },
    { id: "quebracabeca", titulo: "Quebra-cabeça 500 peças", palavras: ["quebra-cabeça", "quebra cabeça", "jogo", "passatempo"], faixas: ["adolescente", "adulto", "60mais"], preco: 62, busca: "quebra cabeca 500 pecas", link: "" },
    { id: "jogo", titulo: "Jogo Perfil 8 (família)", palavras: ["jogo", "tabuleiro", "família", "diversão"], faixas: ["crianca", "adolescente", "adulto"], preco: 113, busca: "jogo de tabuleiro familia", link: "https://meli.la/2eYgqf6" },
    { id: "lego", titulo: "Blocos de montar magnéticos", palavras: ["lego", "montar", "blocos", "brinquedo"], faixas: ["crianca"], preco: 50, busca: "blocos de montar infantil", link: "https://meli.la/2sM4DEt" },
    { id: "pintura", titulo: "Maleta de pintura infantil", palavras: ["pintura", "desenho", "lápis", "colorir", "arte"], faixas: ["crianca", "adolescente"], preco: 39, busca: "kit pintura infantil", link: "" },
    { id: "livroinfantil", titulo: "Bíblia infantil ilustrada + 365 histórias", palavras: ["bíblia", "historinha", "livro", "infantil"], faixas: ["crianca"], preco: 27, busca: "biblia infantil ilustrada", link: "https://meli.la/32vNsHo" },
    { id: "pelucia", titulo: "Pelúcia de capivara", palavras: ["pelúcia", "ursinho", "boneco", "boneca"], faixas: ["crianca"], preco: 31, busca: "pelucia presente", link: "https://meli.la/1tkLCJN" },
    { id: "luminaria", titulo: "Luminária LED recarregável", palavras: ["luminária", "luz", "leitura", "mesa", "quarto"], faixas: ["adolescente", "adulto", "60mais"], preco: 35, busca: "luminaria de mesa led", link: "https://meli.la/2ZNZkF7" },
    { id: "carteira", titulo: "Carteira de couro legítimo", palavras: ["carteira", "couro"], faixas: ["adolescente", "adulto", "60mais"], preco: 42, busca: "carteira couro masculina", link: "https://meli.la/1Nic3xD" },
    { id: "bolsa", titulo: "Kit 3 necessaires", palavras: ["bolsa", "necessaire", "nécessaire", "viagem"], faixas: ["adolescente", "adulto", "60mais"], preco: 28, busca: "necessaire feminina", link: "https://meli.la/1pwmLCG" },
    // Ampliação de 09/12/2026: categorias mais procuradas no Natal. Sem link fixo: abrem a busca da loja com a etiqueta de afiliado.
    { id: "perfumem", titulo: "Perfume masculino", palavras: ["perfume masculino", "colônia masculina", "deo colônia", "malbec", "kaiak", "essencial"], faixas: ["adolescente", "adulto", "60mais"], preco: 120, busca: "perfume masculino presente", link: "" },
    { id: "perfumef", titulo: "Perfume Floratta Red 75 ml (O Boticário)", palavras: ["perfume feminino", "floratta", "lily", "egeo", "deo parfum"], faixas: ["adolescente", "adulto", "60mais"], preco: 120, busca: "perfume feminino presente", link: "https://meli.la/2X3spUH" },
    { id: "kitbanho", titulo: "Kit de banho com sabonetes e hidratante", palavras: ["sabonete", "banho", "kit banho", "hidratante corporal", "loção"], faixas: ["adolescente", "adulto", "60mais"], preco: 60, busca: "kit presente banho sabonete hidratante", link: "" },
    { id: "barba", titulo: "Kit para barba", palavras: ["barba", "barbeador", "óleo de barba", "balm", "aparador"], faixas: ["adolescente", "adulto", "60mais"], preco: 70, busca: "kit barba presente", link: "" },
    { id: "maquiagem", titulo: "Paleta de sombras Ruby Rose (20 cores)", palavras: ["maquiagem", "batom", "sombra", "paleta", "rímel", "make"], faixas: ["adolescente", "adulto"], preco: 55, busca: "kit maquiagem presente", link: "https://meli.la/2VKrDRP" },
    { id: "esmalte", titulo: "Kit de esmaltes", palavras: ["esmalte", "unha", "unhas", "manicure"], faixas: ["crianca", "adolescente", "adulto"], preco: 40, busca: "kit esmaltes presente", link: "" },
    { id: "cabelo", titulo: "Kit de cuidados para o cabelo", palavras: ["shampoo", "cabelo", "máscara capilar", "condicionador", "creme de cabelo"], faixas: ["adolescente", "adulto", "60mais"], preco: 70, busca: "kit tratamento capilar presente", link: "" },
    { id: "secador", titulo: "Escova secadora de cabelo", palavras: ["secador", "escova secadora", "chapinha", "prancha", "babyliss", "modelador"], faixas: ["adolescente", "adulto"], preco: 150, busca: "escova secadora cabelo", link: "" },
    { id: "relogio", titulo: "Relógio de pulso", palavras: ["relógio", "relogio"], faixas: ["adolescente", "adulto", "60mais"], preco: 90, busca: "relogio de pulso presente", link: "" },
    { id: "smartwatch", titulo: "Smartwatch", palavras: ["smartwatch", "relógio inteligente", "smartband", "pulseira inteligente"], faixas: ["adolescente", "adulto"], preco: 150, busca: "smartwatch", link: "" },
    { id: "bijuteria", titulo: "Conjunto colar e brinco ponto de luz (aço inox)", palavras: ["colar", "brinco", "brincos", "pulseira", "anel", "bijuteria", "joia", "semijoia"], faixas: ["adolescente", "adulto", "60mais"], preco: 30, busca: "colar feminino presente", link: "https://meli.la/1ZjUdru" },
    { id: "oculos", titulo: "Óculos de sol", palavras: ["óculos", "oculos", "óculos de sol"], faixas: ["adolescente", "adulto"], preco: 70, busca: "oculos de sol", link: "" },
    { id: "bone", titulo: "Boné", palavras: ["boné", "bone", "chapéu"], faixas: ["crianca", "adolescente", "adulto"], preco: 50, busca: "bone aba curva", link: "" },
    { id: "mochila", titulo: "Mochila", palavras: ["mochila", "bolsa escolar", "notebook"], faixas: ["crianca", "adolescente", "adulto"], preco: 100, busca: "mochila", link: "" },
    { id: "bolsaf", titulo: "Bolsa feminina", palavras: ["bolsa feminina", "bolsa transversal", "bolsa de ombro", "bolsinha"], faixas: ["adolescente", "adulto", "60mais"], preco: 80, busca: "bolsa feminina transversal", link: "" },
    { id: "tenis", titulo: "Tênis", palavras: ["tênis", "tenis", "sapatênis"], faixas: ["crianca", "adolescente", "adulto", "60mais"], preco: 150, busca: "tenis", link: "" },
    { id: "chinelobr", titulo: "Chinelo Havaianas Top", palavras: ["chinelo", "havaianas", "sandália", "rasteirinha"], faixas: ["crianca", "adolescente", "adulto", "60mais"], preco: 38, busca: "chinelo havaianas", link: "https://meli.la/2af4CS4" },
    { id: "meias", titulo: "Kit de meias", palavras: ["meia", "meias"], faixas: ["crianca", "adolescente", "adulto", "60mais"], preco: 35, busca: "kit meias", link: "" },
    { id: "pijama", titulo: "Pijama", palavras: ["pijama", "camisola", "roupa de dormir"], faixas: ["crianca", "adolescente", "adulto", "60mais"], preco: 70, busca: "pijama", link: "" },
    { id: "camiseta", titulo: "Camiseta básica de algodão", palavras: ["camiseta", "blusa", "t-shirt", "blusinha"], faixas: ["crianca", "adolescente", "adulto", "60mais"], preco: 45, busca: "camiseta algodao", link: "" },
    { id: "bermuda", titulo: "Bermuda", palavras: ["bermuda", "short", "shorts"], faixas: ["crianca", "adolescente", "adulto"], preco: 60, busca: "bermuda", link: "" },
    { id: "vestido", titulo: "Vestido", palavras: ["vestido", "saia", "saída de praia"], faixas: ["crianca", "adolescente", "adulto"], preco: 80, busca: "vestido", link: "" },
    { id: "moletom", titulo: "Moletom", palavras: ["moletom", "casaco", "jaqueta", "blusa de frio", "agasalho"], faixas: ["crianca", "adolescente", "adulto", "60mais"], preco: 100, busca: "moletom", link: "" },
    { id: "cueca", titulo: "Kit de cuecas", palavras: ["cueca", "cuecas", "boxer"], faixas: ["adolescente", "adulto"], preco: 50, busca: "kit cueca boxer", link: "" },
    { id: "lingerie", titulo: "Kit de calcinhas", palavras: ["calcinha", "lingerie", "sutiã"], faixas: ["adolescente", "adulto"], preco: 50, busca: "kit calcinhas", link: "" },
    { id: "toalha", titulo: "Jogo de toalhas", palavras: ["toalha", "toalhas", "roupão"], faixas: ["adulto", "60mais"], preco: 80, busca: "jogo de toalhas banho", link: "" },
    { id: "cama", titulo: "Jogo de lençol", palavras: ["lençol", "lencol", "jogo de cama", "fronha", "edredom"], faixas: ["adulto", "60mais"], preco: 90, busca: "jogo de lencol", link: "" },
    { id: "travesseiro", titulo: "Travesseiro", palavras: ["travesseiro", "almofada"], faixas: ["adolescente", "adulto", "60mais"], preco: 60, busca: "travesseiro", link: "" },
    { id: "panela", titulo: "Jogo de panelas antiaderente", palavras: ["panela", "panelas", "frigideira", "caçarola"], faixas: ["adulto", "60mais"], preco: 150, busca: "jogo de panelas antiaderente", link: "" },
    { id: "airfryer", titulo: "Air fryer", palavras: ["air fryer", "airfryer", "fritadeira"], faixas: ["adulto", "60mais"], preco: 300, busca: "air fryer", link: "" },
    { id: "liquidificador", titulo: "Liquidificador ou mixer", palavras: ["liquidificador", "mixer", "batedeira", "processador"], faixas: ["adulto", "60mais"], preco: 150, busca: "mixer de mao", link: "" },
    { id: "utensilios", titulo: "Kit de utensílios de cozinha", palavras: ["utensílio", "utensilios", "espátula", "talheres", "facas", "tábua"], faixas: ["adulto", "60mais"], preco: 60, busca: "kit utensilios cozinha silicone", link: "" },
    { id: "potes", titulo: "Kit de potes herméticos", palavras: ["pote", "potes", "organizador", "marmita"], faixas: ["adulto", "60mais"], preco: 60, busca: "kit potes hermeticos", link: "" },
    { id: "copos", titulo: "Jogo de copos ou taças", palavras: ["copo", "copos", "taça", "taças"], faixas: ["adulto", "60mais"], preco: 60, busca: "jogo de tacas", link: "" },
    { id: "copotermico", titulo: "Copo térmico", palavras: ["copo térmico", "stanley", "tumbler", "copo stanley"], faixas: ["adolescente", "adulto"], preco: 90, busca: "copo termico inox", link: "" },
    { id: "vinho", titulo: "Vinho para presente", palavras: ["vinho", "vinhos", "espumante"], faixas: ["adulto", "60mais"], preco: 70, busca: "vinho tinto presente", link: "" },
    { id: "cerveja", titulo: "Kit cerveja artesanal", palavras: ["cerveja", "chopp", "copo de cerveja"], faixas: ["adulto", "60mais"], preco: 80, busca: "kit cerveja presente", link: "" },
    { id: "churrasco", titulo: "Kit churrasco", palavras: ["churrasco", "faca de churrasco", "avental", "espeto", "grelha"], faixas: ["adulto", "60mais"], preco: 80, busca: "kit churrasco presente", link: "" },
    { id: "ferramentas", titulo: "Jogo de ferramentas", palavras: ["ferramenta", "ferramentas", "chave", "parafusadeira", "furadeira"], faixas: ["adulto", "60mais"], preco: 120, busca: "jogo de ferramentas", link: "" },
    { id: "carro", titulo: "Acessório para carro", palavras: ["carro", "suporte celular", "aspirador portátil", "cheirinho"], faixas: ["adulto"], preco: 50, busca: "acessorios para carro", link: "" },
    { id: "pesca", titulo: "Kit de pesca", palavras: ["pesca", "pescar", "molinete", "anzol", "vara"], faixas: ["adulto", "60mais"], preco: 100, busca: "kit pesca", link: "" },
    { id: "futebol", titulo: "Bola de futebol", palavras: ["bola", "futebol", "chuteira"], faixas: ["crianca", "adolescente", "adulto"], preco: 70, busca: "bola de futebol", link: "" },
    { id: "camisatime", titulo: "Camisa de time", palavras: ["camisa do", "camisa de time", "flamengo", "corinthians", "palmeiras", "são paulo", "vasco", "santos", "grêmio", "cruzeiro", "atlético"], faixas: ["crianca", "adolescente", "adulto", "60mais"], preco: 150, busca: "camisa de time", link: "" },
    { id: "academia", titulo: "Acessório de academia", palavras: ["academia", "treino", "halter", "elástico", "yoga", "tapete", "corda"], faixas: ["adolescente", "adulto"], preco: 60, busca: "kit elasticos treino", link: "" },
    { id: "bike", titulo: "Acessório para bicicleta", palavras: ["bicicleta", "bike", "capacete", "pedal"], faixas: ["crianca", "adolescente", "adulto"], preco: 80, busca: "acessorios bicicleta", link: "" },
    { id: "caixasom", titulo: "Caixa de som bluetooth", palavras: ["caixa de som", "caixinha", "som", "jbl", "speaker"], faixas: ["adolescente", "adulto"], preco: 120, busca: "caixa de som bluetooth", link: "" },
    { id: "powerbank", titulo: "Carregador portátil", palavras: ["carregador", "power bank", "powerbank", "bateria"], faixas: ["adolescente", "adulto"], preco: 80, busca: "carregador portatil power bank", link: "" },
    { id: "capinha", titulo: "Capinha e película para celular", palavras: ["capinha", "capa de celular", "película", "celular"], faixas: ["adolescente", "adulto"], preco: 30, busca: "capinha celular", link: "" },
    { id: "headset", titulo: "Headset gamer", palavras: ["headset", "gamer", "headphone", "fone gamer"], faixas: ["adolescente", "adulto"], preco: 120, busca: "headset gamer", link: "" },
    { id: "mouse", titulo: "Mouse e teclado sem fio", palavras: ["mouse", "teclado", "mousepad", "computador", "pc"], faixas: ["adolescente", "adulto"], preco: 90, busca: "kit teclado mouse sem fio", link: "" },
    { id: "controle", titulo: "Controle para videogame", palavras: ["controle", "videogame", "playstation", "ps4", "ps5", "xbox", "nintendo", "switch"], faixas: ["crianca", "adolescente", "adulto"], preco: 200, busca: "controle videogame", link: "" },
    { id: "giftcard", titulo: "Cartão-presente", palavras: ["vale-presente", "vale presente", "gift card", "cartão presente", "roblox", "free fire", "google play", "steam"], faixas: ["crianca", "adolescente", "adulto"], preco: 50, busca: "cartao presente", link: "" },
    { id: "kindle", titulo: "Leitor de livros digitais", palavras: ["kindle", "e-reader", "ebook"], faixas: ["adolescente", "adulto", "60mais"], preco: 400, busca: "kindle", link: "" },
    { id: "romance", titulo: "Livro de romance cristão", palavras: ["romance", "ficção", "história", "livros"], faixas: ["adolescente", "adulto", "60mais"], preco: 45, busca: "livro romance cristao", link: "" },
    { id: "bibliaj", titulo: "Bíblia jovem com capa bonita", palavras: ["bíblia jovem", "biblia jovem", "bíblia de estudo", "anotações"], faixas: ["adolescente", "adulto"], preco: 80, busca: "biblia jovem", link: "" },
    { id: "caderno", titulo: "Caderno ou planner", palavras: ["caderno", "planner", "agenda", "diário", "papelaria", "caneta", "canetas"], faixas: ["crianca", "adolescente", "adulto"], preco: 45, busca: "planner 2027", link: "" },
    { id: "vela", titulo: "Vela aromática ou difusor", palavras: ["vela", "aromática", "difusor", "aromatizador", "incenso"], faixas: ["adolescente", "adulto", "60mais"], preco: 50, busca: "vela aromatica presente", link: "" },
    { id: "porta", titulo: "Porta-retrato", palavras: ["porta-retrato", "porta retrato", "foto", "fotos", "álbum"], faixas: ["adulto", "60mais"], preco: 40, busca: "porta retrato", link: "" },
    { id: "decor", titulo: "Enfeite de decoração", palavras: ["decoração", "enfeite", "quadro", "decor"], faixas: ["adulto", "60mais"], preco: 50, busca: "quadro decorativo", link: "" },
    { id: "massageador", titulo: "Massageador elétrico", palavras: ["massageador", "massagem", "dor nas costas", "relaxar"], faixas: ["adulto", "60mais"], preco: 90, busca: "massageador eletrico", link: "" },
    { id: "boneca", titulo: "Boneca", palavras: ["boneca", "barbie", "baby alive", "bebê reborn", "reborn"], faixas: ["crianca"], preco: 90, busca: "boneca infantil", link: "" },
    { id: "carrinho", titulo: "Carrinho de brinquedo", palavras: ["carrinho", "hot wheels", "caminhão", "controle remoto"], faixas: ["crianca"], preco: 70, busca: "carrinho brinquedo", link: "" },
    { id: "slime", titulo: "Kit slime", palavras: ["slime", "massinha", "geleca", "amoeba"], faixas: ["crianca"], preco: 40, busca: "kit slime infantil", link: "" },
    { id: "dinossauro", titulo: "Dinossauro de brinquedo", palavras: ["dinossauro", "dino", "jurassic"], faixas: ["crianca"], preco: 60, busca: "dinossauro brinquedo", link: "" },
    { id: "heroi", titulo: "Boneco de super-herói", palavras: ["homem-aranha", "homem aranha", "super-herói", "heroi", "batman", "boneco"], faixas: ["crianca"], preco: 70, busca: "boneco super heroi", link: "" },
    { id: "jogocrianca", titulo: "Jogo educativo infantil", palavras: ["jogo educativo", "quebra-cabeça infantil", "memória", "dominó"], faixas: ["crianca"], preco: 50, busca: "jogo educativo infantil", link: "" },
    { id: "patins", titulo: "Patins ou skate", palavras: ["patins", "skate", "patinete"], faixas: ["crianca", "adolescente"], preco: 180, busca: "patins infantil", link: "" },
    { id: "mochilainf", titulo: "Mochila infantil", palavras: ["mochila infantil", "lancheira", "estojo", "material escolar"], faixas: ["crianca"], preco: 80, busca: "mochila infantil", link: "" },
    { id: "pet", titulo: "Presente para o pet", palavras: ["cachorro", "gato", "pet", "ração", "coleira"], faixas: ["crianca", "adolescente", "adulto", "60mais"], preco: 50, busca: "brinquedo para cachorro", link: "" },
    // Dez/2026: itens que muita gente pede e o catálogo não cobria (até R$ 30 tinha só 4 ideias para 104 grupos).
    { id: "gloss", titulo: "Kit 3 gloss labial Max Love", palavras: ["gloss", "batom", "lip", "lábio", "labial", "boca"], faixas: ["adolescente", "adulto"], preco: 27, busca: "kit gloss labial", link: "https://meli.la/1kxwRvZ" },
    { id: "bombom", titulo: "Caixa de bombons Lacta Favoritos", palavras: ["chocolate", "bombom", "bis", "kit kat", "lacta", "ferrero", "doce"], faixas: ["crianca", "adolescente", "adulto", "60mais"], preco: 22, busca: "caixa de bombom", link: "https://meli.la/1bdKDFx" },
    { id: "pulseira", titulo: "Pulseira Nossa Senhora Aparecida (aço inox)", palavras: ["pulseira", "berloque", "bracelete", "pingente"], faixas: ["adolescente", "adulto", "60mais"], preco: 25, busca: "pulseira feminina pingente", link: "https://meli.la/1wWe1UR" },
    { id: "hidratante", titulo: "Hidratante corporal perfumado", palavras: ["hidratante", "creme", "loção", "locao"], faixas: ["adolescente", "adulto", "60mais"], preco: 25, busca: "hidratante corporal perfumado", link: "" },
    { id: "squeeze", titulo: "Garrafinha de água com frase", palavras: ["garrafinha", "squeeze", "garrafa de água", "garrafa agua"], faixas: ["crianca", "adolescente", "adulto"], preco: 25, busca: "garrafa squeeze frase motivacional", link: "" },
    { id: "carregador", titulo: "Carregador turbo com cabo", palavras: ["carregador", "cabo", "fonte", "cabo usb"], faixas: ["adolescente", "adulto", "60mais"], preco: 30, busca: "carregador celular turbo cabo", link: "" },
    { id: "rasteirinha", titulo: "Rasteirinha Moleca", palavras: ["sandália", "sandalia", "rasteirinha", "rasteira", "papete"], faixas: ["adolescente", "adulto", "60mais"], preco: 45, busca: "sandalia rasteirinha feminina", link: "https://meli.la/2JojRvs" },
    { id: "colonia", titulo: "Deo colônia Ciclo Hello! 50 ml", palavras: ["perfume", "colônia", "colonia", "deo colônia", "cheirinho"], faixas: ["adolescente", "adulto", "60mais"], preco: 48, busca: "deo colonia feminina", link: "https://meli.la/1h4ohNy" },
    { id: "kitperfumef", titulo: "Kit Cuide-se Bem Deleite, 3 itens (O Boticário)", palavras: ["perfume", "kit perfume", "kit presente", "hidratante"], faixas: ["adolescente", "adulto", "60mais"], preco: 99, busca: "kit presente perfume hidratante feminino", link: "https://meli.la/1Rq9H6B" },
    { id: "kitperfumem", titulo: "Kit Malbec Magnetic, 2 itens (O Boticário)", palavras: ["perfume masculino", "kit masculino", "desodorante"], faixas: ["adolescente", "adulto", "60mais"], preco: 70, busca: "kit presente masculino perfume desodorante", link: "https://meli.la/2oKVcqK" },
    { id: "headphone", titulo: "Headphone bluetooth", palavras: ["headphone", "fone de ouvido", "fone grande"], faixas: ["adolescente", "adulto"], preco: 95, busca: "headphone bluetooth", link: "" },
    { id: "violao", titulo: "Acessório para violão", palavras: ["violão", "violao", "guitarra", "palheta", "capotraste", "ukulele", "teclado musical"], faixas: ["adolescente", "adulto"], preco: 60, busca: "kit acessorios violao", link: "" },
    // 13/12/2026: reforço do catálogo pelas faixas de valor dos grupos (até R$ 30: 105 grupos; R$ 31 a 50: 147; R$ 81 a 100: 73).
    // Sem link fixo: o botão abre a busca de cada loja já com a etiqueta de afiliado (Shopee, Mercado Livre e Amazon).
    // ---- até R$ 30 ----
    { id: "slide", titulo: "Chinelo slide nuvem", palavras: ["chinelo", "slide", "chinelo nuvem", "papete"], faixas: ["crianca", "adolescente", "adulto", "60mais"], preco: 29, busca: "chinelo slide nuvem", link: "" },
    { id: "bodysplash2", titulo: "Body splash 200 ml", palavras: ["body splash", "perfume", "cheirinho", "colônia"], faixas: ["adolescente", "adulto"], preco: 28, busca: "body splash 200ml", link: "" },
    { id: "batom", titulo: "Kit de batons matte", palavras: ["batom", "batons", "maquiagem", "make", "boca"], faixas: ["adolescente", "adulto"], preco: 25, busca: "kit batom matte", link: "" },
    { id: "rimel", titulo: "Máscara de cílios e delineador", palavras: ["rímel", "rimel", "máscara de cílios", "delineador", "lápis de olho", "maquiagem"], faixas: ["adolescente", "adulto"], preco: 25, busca: "kit mascara de cilios delineador", link: "" },
    { id: "pinceis", titulo: "Kit de pincéis e esponja de maquiagem", palavras: ["pincel", "pincéis", "esponja", "maquiagem", "make"], faixas: ["adolescente", "adulto"], preco: 25, busca: "kit pinceis maquiagem esponja", link: "" },
    { id: "esmaltekit", titulo: "Kit com 4 esmaltes", palavras: ["esmalte", "esmaltes", "unha", "unhas"], faixas: ["crianca", "adolescente", "adulto", "60mais"], preco: 25, busca: "kit 4 esmaltes", link: "" },
    { id: "labial", titulo: "Hidratante labial com cor", palavras: ["hidratante labial", "protetor labial", "lip balm", "lábio", "gloss"], faixas: ["crianca", "adolescente", "adulto", "60mais"], preco: 18, busca: "hidratante labial com cor", link: "" },
    { id: "sabonetes", titulo: "Kit de sabonetes artesanais", palavras: ["sabonete", "sabonetes", "banho", "cheiroso"], faixas: ["adolescente", "adulto", "60mais"], preco: 25, busca: "kit sabonete artesanal presente", link: "" },
    { id: "argola", titulo: "Kit de brincos de argola", palavras: ["brinco", "brincos", "argola", "bijuteria", "semijoia"], faixas: ["adolescente", "adulto", "60mais"], preco: 22, busca: "kit brincos argola feminino", link: "" },
    { id: "anel", titulo: "Anel ajustável de aço inox", palavras: ["anel", "anéis", "aliança", "bijuteria"], faixas: ["adolescente", "adulto", "60mais"], preco: 20, busca: "anel ajustavel aco inox feminino", link: "" },
    { id: "portajoias", titulo: "Porta-joias pequeno", palavras: ["porta-joias", "porta joias", "caixinha", "organizador de bijuteria"], faixas: ["adolescente", "adulto", "60mais"], preco: 28, busca: "porta joias pequeno", link: "" },
    { id: "pulseiram", titulo: "Pulseira masculina de couro", palavras: ["pulseira masculina", "bracelete masculino", "pulseira de couro"], faixas: ["adolescente", "adulto"], preco: 25, busca: "pulseira masculina couro", link: "" },
    { id: "xuxinha", titulo: "Kit de xuxinhas e presilhas", palavras: ["xuxinha", "presilha", "tiara", "laço", "acessório de cabelo", "piranha"], faixas: ["crianca", "adolescente", "adulto"], preco: 18, busca: "kit xuxinhas presilhas cabelo", link: "" },
    { id: "escova", titulo: "Escova de cabelo raquete", palavras: ["escova", "escova de cabelo", "pente"], faixas: ["crianca", "adolescente", "adulto", "60mais"], preco: 25, busca: "escova de cabelo raquete", link: "" },
    { id: "meiasdiv", titulo: "Kit 3 pares de meias divertidas", palavras: ["meia", "meias", "meia divertida", "meia colorida"], faixas: ["crianca", "adolescente", "adulto"], preco: 25, busca: "kit meias divertidas", link: "" },
    { id: "carteiraf", titulo: "Carteira feminina pequena", palavras: ["carteira feminina", "porta-moedas", "porta cartão", "carteirinha"], faixas: ["adolescente", "adulto", "60mais"], preco: 30, busca: "carteira feminina pequena", link: "" },
    { id: "ferrero", titulo: "Caixa de Ferrero Rocher (8 unidades)", palavras: ["chocolate", "ferrero", "bombom", "doce", "doces"], faixas: ["adolescente", "adulto", "60mais"], preco: 30, busca: "ferrero rocher 8 unidades", link: "" },
    { id: "chaveiro", titulo: "Chaveiro com versículo", palavras: ["chaveiro", "versículo", "lembrancinha"], faixas: ["crianca", "adolescente", "adulto", "60mais"], preco: 15, busca: "chaveiro versiculo biblico", link: "" },
    { id: "marcadores", titulo: "Kit de marcadores e canetas para Bíblia", palavras: ["marcador", "marca-texto", "marca texto", "canetas", "bíblia", "anotar"], faixas: ["adolescente", "adulto", "60mais"], preco: 25, busca: "kit canetas marca texto biblia", link: "" },
    { id: "canetas", titulo: "Kit de canetas coloridas", palavras: ["caneta", "canetas", "papelaria", "estojo", "material escolar"], faixas: ["crianca", "adolescente", "adulto"], preco: 25, busca: "kit canetas coloridas", link: "" },
    { id: "colorir", titulo: "Livro de colorir com versículos", palavras: ["colorir", "livro de colorir", "desenho", "pintar"], faixas: ["crianca", "adolescente", "adulto", "60mais"], preco: 25, busca: "livro de colorir biblico", link: "" },
    { id: "copocanudo", titulo: "Copo com canudo e tampa", palavras: ["copo", "copo com canudo", "copinho", "garrafinha"], faixas: ["crianca", "adolescente", "adulto"], preco: 25, busca: "copo com canudo e tampa", link: "" },
    { id: "fitaled", titulo: "Fita de LED para o quarto", palavras: ["led", "fita led", "luz", "quarto", "luzinha"], faixas: ["crianca", "adolescente", "adulto"], preco: 30, busca: "fita led quarto usb", link: "" },
    { id: "suportecel", titulo: "Suporte de celular para mesa", palavras: ["suporte", "suporte de celular", "celular", "tripé"], faixas: ["adolescente", "adulto", "60mais"], preco: 20, busca: "suporte celular mesa", link: "" },
    { id: "fonefio", titulo: "Fone de ouvido com fio", palavras: ["fone", "fone de ouvido", "fone com fio"], faixas: ["crianca", "adolescente", "adulto", "60mais"], preco: 25, busca: "fone de ouvido com fio", link: "" },
    { id: "mousepad", titulo: "Mouse pad gamer", palavras: ["mouse pad", "mousepad", "gamer", "computador"], faixas: ["crianca", "adolescente", "adulto"], preco: 25, busca: "mouse pad gamer grande", link: "" },
    { id: "popit", titulo: "Brinquedo anti-estresse (pop it)", palavras: ["pop it", "fidget", "anti-estresse", "brinquedo"], faixas: ["crianca"], preco: 15, busca: "pop it fidget", link: "" },
    { id: "massinha", titulo: "Kit de massinha de modelar", palavras: ["massinha", "massa de modelar", "play-doh", "brinquedo"], faixas: ["crianca"], preco: 25, busca: "kit massinha de modelar", link: "" },
    { id: "pelucinha", titulo: "Pelúcia pequena", palavras: ["pelúcia", "pelucia", "ursinho", "bichinho"], faixas: ["crianca", "adolescente"], preco: 25, busca: "pelucia pequena", link: "" },
    { id: "terco", titulo: "Pulseira dezena de madeira", palavras: ["dezena", "terço", "terco"], faixas: ["adolescente", "adulto", "60mais"], preco: 15, busca: "pulseira dezena madeira", link: "" },
    // ---- R$ 31 a 50 ----
    { id: "ipanema", titulo: "Sandália Ipanema", palavras: ["sandália", "sandalia", "ipanema", "chinelo", "rasteirinha"], faixas: ["crianca", "adolescente", "adulto", "60mais"], preco: 45, busca: "sandalia ipanema", link: "" },
    { id: "bodysplashkit", titulo: "Kit 2 body splash", palavras: ["body splash", "perfume", "kit perfume", "cheirinho"], faixas: ["adolescente", "adulto"], preco: 48, busca: "kit 2 body splash", link: "" },
    { id: "transversal", titulo: "Bolsa transversal pequena", palavras: ["bolsa", "bolsinha", "bolsa transversal", "shoulder bag"], faixas: ["adolescente", "adulto", "60mais"], preco: 45, busca: "bolsa transversal pequena feminina", link: "" },
    { id: "makebasico", titulo: "Kit maquiagem básico", palavras: ["maquiagem", "make", "base", "pó", "blush", "kit maquiagem"], faixas: ["adolescente", "adulto"], preco: 48, busca: "kit maquiagem basico", link: "" },
    { id: "colmasc", titulo: "Desodorante colônia masculina", palavras: ["perfume masculino", "colônia masculina", "desodorante colônia"], faixas: ["adolescente", "adulto", "60mais"], preco: 45, busca: "desodorante colonia masculina", link: "" },
    { id: "oversized", titulo: "Camiseta oversized", palavras: ["camiseta", "oversized", "camisa", "roupa"], faixas: ["adolescente", "adulto"], preco: 45, busca: "camiseta oversized", link: "" },
    { id: "blusaf", titulo: "Blusa feminina", palavras: ["blusa", "blusinha", "cropped", "roupa"], faixas: ["adolescente", "adulto", "60mais"], preco: 42, busca: "blusa feminina", link: "" },
    { id: "shortjeans", titulo: "Short jeans", palavras: ["short", "shorts", "short jeans", "bermuda"], faixas: ["crianca", "adolescente", "adulto"], preco: 50, busca: "short jeans", link: "" },
    { id: "ventilador", titulo: "Mini ventilador portátil", palavras: ["ventilador", "ventiladorzinho", "calor", "portátil"], faixas: ["crianca", "adolescente", "adulto", "60mais"], preco: 40, busca: "mini ventilador portatil recarregavel", link: "" },
    { id: "skinbasico", titulo: "Kit skincare facial básico", palavras: ["skincare", "sabonete facial", "pele", "rosto", "protetor solar"], faixas: ["adolescente", "adulto"], preco: 48, busca: "kit skincare facial", link: "" },
    { id: "relogioinf", titulo: "Relógio digital infantil", palavras: ["relógio", "relogio", "relógio infantil"], faixas: ["crianca"], preco: 40, busca: "relogio digital infantil", link: "" },
    { id: "bone2", titulo: "Boné trucker", palavras: ["boné", "bone", "trucker"], faixas: ["crianca", "adolescente", "adulto"], preco: 40, busca: "bone trucker", link: "" },
    { id: "kitcuidados", titulo: "Kit Nativa SPA (O Boticário)", palavras: ["nativa spa", "hidratante", "kit presente", "creme"], faixas: ["adolescente", "adulto", "60mais"], preco: 50, busca: "nativa spa kit", link: "" },
    // ---- R$ 81 a 100 ----
    { id: "kaiak", titulo: "Desodorante colônia Kaiak (Natura)", palavras: ["perfume masculino", "kaiak", "natura", "colônia masculina", "perfume"], faixas: ["adolescente", "adulto", "60mais"], preco: 95, busca: "kaiak natura", link: "" },
    { id: "perfumefem2", titulo: "Desodorante colônia feminina (Natura ou Boticário)", palavras: ["perfume feminino", "colônia feminina", "natura", "boticário", "perfume"], faixas: ["adolescente", "adulto", "60mais"], preco: 95, busca: "desodorante colonia feminina natura", link: "" },
    { id: "makecompleto", titulo: "Kit maquiagem completo", palavras: ["maquiagem", "make", "kit maquiagem", "paleta", "batom"], faixas: ["adolescente", "adulto"], preco: 90, busca: "kit maquiagem completo", link: "" },
    { id: "bolsagrande", titulo: "Bolsa feminina grande", palavras: ["bolsa", "bolsa feminina", "bolsa de ombro", "tote"], faixas: ["adolescente", "adulto", "60mais"], preco: 90, busca: "bolsa feminina grande", link: "" },
    { id: "mochilaf", titulo: "Mochila feminina", palavras: ["mochila", "mochila feminina", "bolsa"], faixas: ["adolescente", "adulto"], preco: 90, busca: "mochila feminina", link: "" },
    { id: "plataforma", titulo: "Sandália plataforma", palavras: ["sandália", "sandalia", "plataforma", "salto"], faixas: ["adolescente", "adulto"], preco: 90, busca: "sandalia plataforma feminina", link: "" },
    { id: "tenisinf", titulo: "Tênis infantil", palavras: ["tênis", "tenis", "tênis infantil"], faixas: ["crianca"], preco: 90, busca: "tenis infantil", link: "" },
    { id: "relogiof", titulo: "Relógio feminino", palavras: ["relógio", "relogio", "relógio feminino"], faixas: ["adolescente", "adulto", "60mais"], preco: 90, busca: "relogio feminino", link: "" },
    { id: "relogiom", titulo: "Relógio masculino", palavras: ["relógio", "relogio", "relógio masculino"], faixas: ["adolescente", "adulto", "60mais"], preco: 95, busca: "relogio masculino", link: "" },
    { id: "smartband", titulo: "Smartband (pulseira inteligente)", palavras: ["smartband", "pulseira inteligente", "smartwatch", "relógio inteligente"], faixas: ["adolescente", "adulto"], preco: 90, busca: "smartband", link: "" },
    { id: "fonejbl", titulo: "Fone sem fio JBL", palavras: ["fone", "fone bluetooth", "jbl", "fone sem fio"], faixas: ["adolescente", "adulto"], preco: 100, busca: "fone bluetooth jbl", link: "" },
    { id: "caixinhasom", titulo: "Caixinha de som bluetooth", palavras: ["caixa de som", "caixinha", "som", "speaker"], faixas: ["adolescente", "adulto"], preco: 90, busca: "caixinha de som bluetooth", link: "" },
    { id: "ringlight", titulo: "Ring light com tripé", palavras: ["ring light", "tripé", "selfie", "tiktok", "foto"], faixas: ["adolescente", "adulto"], preco: 85, busca: "ring light com tripe", link: "" },
    { id: "bancoimob", titulo: "Jogo Banco Imobiliário", palavras: ["jogo", "tabuleiro", "banco imobiliário", "família"], faixas: ["crianca", "adolescente", "adulto"], preco: 95, busca: "banco imobiliario jogo", link: "" },
    { id: "legoclassic", titulo: "LEGO Classic", palavras: ["lego", "blocos", "montar", "brinquedo"], faixas: ["crianca"], preco: 95, busca: "lego classic", link: "" },
    { id: "carrinhorc", titulo: "Carrinho de controle remoto", palavras: ["carrinho", "controle remoto", "carro de controle"], faixas: ["crianca"], preco: 90, busca: "carrinho controle remoto", link: "" },
    { id: "bonecalol", titulo: "Boneca com acessórios", palavras: ["boneca", "barbie", "lol", "acessórios"], faixas: ["crianca"], preco: 90, busca: "boneca com acessorios", link: "" },
    { id: "kitvinho", titulo: "Kit vinho com taças", palavras: ["vinho", "taça", "taças", "kit vinho"], faixas: ["adulto", "60mais"], preco: 95, busca: "kit vinho com tacas presente", link: "" },
    { id: "edredom", titulo: "Edredom solteiro", palavras: ["edredom", "coberta", "cobertor", "cama"], faixas: ["crianca", "adolescente", "adulto", "60mais"], preco: 95, busca: "edredom solteiro", link: "" },
    { id: "chaleira", titulo: "Chaleira elétrica", palavras: ["chaleira", "chaleira elétrica", "chá", "café"], faixas: ["adulto", "60mais"], preco: 85, busca: "chaleira eletrica", link: "" },
    { id: "sanduicheira", titulo: "Sanduicheira", palavras: ["sanduicheira", "grill", "misto quente", "cozinha"], faixas: ["adolescente", "adulto", "60mais"], preco: 90, busca: "sanduicheira", link: "" },
    { id: "pressao", titulo: "Panela de pressão", palavras: ["panela de pressão", "panela", "cozinha"], faixas: ["adulto", "60mais"], preco: 95, busca: "panela de pressao", link: "" },
    { id: "chapinha", titulo: "Chapinha de cabelo", palavras: ["chapinha", "prancha", "cabelo", "alisar"], faixas: ["adolescente", "adulto"], preco: 90, busca: "chapinha de cabelo", link: "" },
    { id: "barbeador", titulo: "Barbeador elétrico", palavras: ["barbeador", "aparador", "barba", "máquina de cortar cabelo"], faixas: ["adolescente", "adulto", "60mais"], preco: 95, busca: "barbeador eletrico", link: "" },
    { id: "calcajeans", titulo: "Calça jeans", palavras: ["calça", "calca", "jeans", "roupa"], faixas: ["adolescente", "adulto"], preco: 95, busca: "calca jeans", link: "" },
    { id: "camisasocial", titulo: "Camisa social", palavras: ["camisa social", "camisa", "roupa social"], faixas: ["adolescente", "adulto", "60mais"], preco: 90, busca: "camisa social masculina", link: "" },
    { id: "conjmoletom", titulo: "Conjunto de moletom infantil", palavras: ["moletom", "conjunto", "agasalho", "roupa"], faixas: ["crianca"], preco: 90, busca: "conjunto moletom infantil", link: "" },
    { id: "bibliaestudo", titulo: "Bíblia de estudo", palavras: ["bíblia", "biblia", "bíblia de estudo", "estudo"], faixas: ["adolescente", "adulto", "60mais"], preco: 95, busca: "biblia de estudo", link: "" },
    { id: "diariooracao", titulo: "Diário de oração com devocional", palavras: ["diário de oração", "devocional", "diário", "oração"], faixas: ["adolescente", "adulto", "60mais"], preco: 85, busca: "diario de oracao devocional", link: "" },
  ];

  const sem = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  // A palavra do catálogo aparece no texto como palavra inteira (aceita plural): "anel" não casa com "panela".
  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const tem = (texto, p) => new RegExp("(^|[^a-z0-9])" + escRe(sem(p)) + "(s|es)?(?![a-z0-9])").test(texto);

  // Mercado Livre Afiliados: os parâmetros de rastreio que o Gerador de link usa (etiqueta eberlincoln).
  const ML_AFILIADO = "matt_word=eberlincoln&matt_tool=58627227";
  const buscaML = (termos) => "https://lista.mercadolivre.com.br/" + encodeURIComponent(sem(termos).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")) + "?" + ML_AFILIADO;

  // Shopee Afiliados (an_18375321365): os parâmetros de rastreio que o "Link personalizado" do portal
  // põe numa busca (s.shopee.com.br/1gKqNPa6vZ -> shopee.com.br/search?keyword=caneca&...). Sem o uls_trackid, que é de cada clique.
  const SHOPEE_AFILIADO = "mmp_pid=an_18375321365&utm_campaign=id_2lmq3FQJYsf&utm_content=----&utm_medium=affiliates&utm_source=an_18375321365&utm_term=fz6tfdfd5p4w";
  const host = (typeof location !== "undefined" && location.hostname) || "";
  const SHOPEE_ATIVA = !!SHOPEE_AFILIADO || /-hml\.|^localhost$|^127\.0\.0\.1$/.test(host);
  const buscaShopee = (termos) => "https://shopee.com.br/search?keyword=" + encodeURIComponent(String(termos).trim()) + (SHOPEE_AFILIADO ? "&" + SHOPEE_AFILIADO : "");
  // Ordem das lojas (pedido do dono): Shopee, Mercado Livre e, por último, Amazon.
  const ORDEM_LOJAS = ["Shopee", "Mercado Livre", "Amazon"];
  // Link curto oficial (s.shopee.com.br), gerado pelo robô em shopee-links.js: passa pelo app da Shopee sem perder a comissão.
  // Sem ele, a busca montada (que pode perder o rastreio quando o celular abre o app da loja).
  function urlShopee(termos, id) {
    const L = (typeof window !== "undefined" && window.SHOPEE_LINKS) || {};
    return (id && L.catalogo && L.catalogo[id]) || (L.termos && L.termos[termoDoItem(termos)]) || buscaShopee(termos);
  }
  function comShopee(lojas, termos, id) {
    const todas = SHOPEE_ATIVA ? [{ nome: "Shopee", url: urlShopee(termos, id), afiliado: !!SHOPEE_AFILIADO }, ...lojas] : lojas;
    return todas.sort((a, b) => ORDEM_LOJAS.indexOf(a.nome) - ORDEM_LOJAS.indexOf(b.nome));
  }

  // Termo de idade para a busca da Amazon (adulto não precisa de filtro).
  const IDADE = { crianca: "infantil", adolescente: "juvenil" };

  function buscaAmazon(item, palavrasDoDesejo, faixa, teto) {
    const termos = [];
    // não repete palavra que já está na busca ("air fryer" + "air fryer" vira só "air fryer")
    const add = (t) => { const k = sem(t); if (k && !sem(termos.join(" ")).split(/\s+/).includes(k) && !termos.some((x) => sem(x) === k)) termos.push(t); };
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
        const acertos = i.palavras.filter((p) => tem(texto, p)).length;
        const pontos = acertos * 10 + (faixa && i.faixas.includes(faixa) ? 3 : 0) + (faixa ? 0 : 1);
        return { item: i, acertos, palavrasDoDesejo: i.palavras.filter((p) => tem(texto, p)), pontos };
      })
      .filter((c) => !faixa || c.item.faixas.includes(faixa))
      .sort((a, b) => b.pontos - a.pontos || a.item.preco - b.item.preco);
    return candidatos.slice(0, quantidade).map(({ item, acertos, palavrasDoDesejo }) => {
      const ml = item.link || buscaML(item.busca);
      const lojas = [];
      if (AMAZON_TAG) lojas.push({ nome: "Amazon", url: buscaAmazon(item, palavrasDoDesejo, faixa, teto), afiliado: true });
      lojas.push({ nome: "Mercado Livre", url: ml, afiliado: true });
      const todas = comShopee(lojas, item.busca, item.id);
      return { id: item.id, titulo: item.titulo, preco: item.preco, combinaComDesejo: acertos > 0, url: todas[0].url, lojas: todas };
    });
  }

  /**
   * Separa a lista de desejos em itens para o botão "Procurar": uma linha, vírgula ou ponto e vírgula por item.
   * Tira marcadores ("- ", "1)") e começos como "gostaria de ganhar um".
   */
  const URL_RE = /https?:\/\/[^\s<>"']+/gi;
  const PRECO_RE = /r\$\s*\d|\d+\s*(?:reais|conto)\b/i;
  const SO_COR_RE = /^(?:(?:na |de |cor )?(?:cor )?)?(?:dourad[oa]s?|prata|pratead[oa]s?|rose|preto|preta|branco|branca|azul|vermelh[oa]|verde|rosa|lilas|roxo|roxa|amarel[oa]|bege|cinza|nude|marrom|colorid[oa]s?|qualquer cor)$/;

  /** Links que a pessoa colou na lista (só http/https), para abrir como estão. */
  function linksDoDesejo(desejos, maximo = 3) {
    const vistos = new Set();
    return (String(desejos || "").match(URL_RE) || [])
      .map((u) => u.replace(/[.,;:!?)\]]+$/, ""))
      .filter((u) => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) && !vistos.has(u) && vistos.add(u); } catch (_) { return false; } })
      .slice(0, maximo)
      .map((u) => ({ url: u, site: new URL(u).hostname.replace(/^www\./, "") }));
  }

  function itensDoDesejo(desejos, maximo = 6) {
    const vistos = new Set();
    // "Manta para o sofá, cor clara": o pedaço depois da vírgula que só qualifica o anterior fica junto.
    const QUALIFICA = /^(?:cor|cores|tamanho|tam\b|n[ºo°]|numero|número|de prefer|prefer|pode ser|modelo|marca|sem\b|com\b|tipo|estilo|que\b|mas\b)/i;
    const partes = [];
    // Links que a pessoa colou não viram busca (vão em linksDoDesejo); vírgula de número ("R$ 20,00") não separa.
    for (const linha of String(desejos || "").replace(URL_RE, " ").split(/\n|;|•/))
      linha.split(/,(?!\d)/).forEach((t, i) => (i > 0 && QUALIFICA.test(t.trim()) ? (partes[partes.length - 1] += "," + t) : partes.push(t)));
    return partes
      .map((t) => t.trim()
        .replace(/^\s*(?:[-*–•·]|\d+\s*[.)-])\s*/, "")
        .replace(/^(?:primeiro|segundo|terceiro|quarto|quinto|op[çc][ãa]o\s*\d*|item\s*\d*|link|\d+\s*[ºo°])\s*[:\-]\s*/i, "")
        .replace(/^(?:e|ou)\s+/i, "")
        .replace(/^(?:eu\s+)?(?:gostaria|queria|quero|adoraria)\s+(?:de\s+)?(?:ganhar\s+)?/i, "")
        .replace(/^(?:um|uma|uns|umas)\s+/i, "")
        .replace(/[.!?:]+$/, "")
        .replace(/\s+/g, " ")
        .trim())
      .map((t) => (t.length > 60 ? t.slice(0, 60).replace(/\s+\S*$/, "") : t))
      .filter((t) => t.length >= 3 && /[a-zà-ú]/i.test(t))
      .filter((t) => !PRECO_RE.test(t) && !SO_COR_RE.test(sem(t))) // "cada um custa R$ 20", "dourado": comentário, não produto
      .filter((t) => !vistos.has(sem(t)) && vistos.add(sem(t)))
      .slice(0, maximo);
  }

  /**
   * Links de busca de UM item da lista de desejos, abertos só quando a pessoa toca.
   * Leva só o texto daquele item (e \"infantil\", quando é criança): nunca nome nem grupo.
   */
  function buscarDesejo(item, { faixa = "", valor = "" } = {}) {
    const termos = [item, faixa === "crianca" ? IDADE.crianca : ""].join(" ").trim();
    const lojas = [];
    if (AMAZON_TAG) lojas.push({ nome: "Amazon", url: "https://www.amazon.com.br/s?k=" + encodeURIComponent(termos) + "&tag=" + encodeURIComponent(AMAZON_TAG) });
    lojas.push({ nome: "Mercado Livre", url: buscaML(termos) });
    return comShopee(lojas, termos);
  }

  // Valor do grupo em reais: "até R$ 80" -> 80; "R$ 50 a R$ 100" -> 100 (o teto); "1.000" -> 1000. Sem número: null.
  function valorEmReais(texto) {
    const nums = (String(texto || "").match(/\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?/g) || [])
      .map((n) => parseFloat(/\.\d{3}/.test(n) ? n.replace(/\./g, "").replace(",", ".") : n.replace(",", ".")))
      .filter((n) => n >= 1 && n <= 5000);
    return nums.length ? Math.max(...nums) : null;
  }

  const FAIXAS_VALOR = [[0, 30, "até R$ 30"], [30, 50, "R$ 31 a 50"], [50, 80, "R$ 51 a 80"], [80, 100, "R$ 81 a 100"], [100, 150, "R$ 101 a 150"], [150, Infinity, "acima de R$ 150"]];
  const faixaDoValor = (v) => FAIXAS_VALOR.find(([a, b]) => v > a && v <= b) || FAIXAS_VALOR[0];

  /** Média, mediana, menor e maior valor dos grupos, e quantos grupos e produtos do catálogo há em cada faixa. */
  function resumoValores(textos) {
    const vals = textos.map(valorEmReais).filter((v) => v != null).sort((a, b) => a - b);
    const meio = vals.length >> 1;
    const faixas = FAIXAS_VALOR.map(([a, b, rotulo]) => ({
      rotulo,
      grupos: vals.filter((v) => v > a && v <= b).length,
      produtos: CATALOGO.filter((i) => i.preco > a && i.preco <= b).length,
    }));
    return {
      total: textos.length, comValor: vals.length,
      media: vals.length ? vals.reduce((s, v) => s + v, 0) / vals.length : null,
      mediana: vals.length ? (vals.length % 2 ? vals[meio] : (vals[meio - 1] + vals[meio]) / 2) : null,
      menor: vals.length ? vals[0] : null, maior: vals.length ? vals[vals.length - 1] : null,
      faixas,
    };
  }

  /** Ideias do catálogo que o texto cita (palavra inteira). Usado também pelo robô das estatísticas. */
  function categoriasDoTexto(texto) {
    const t = " " + sem(texto) + " ";
    return CATALOGO.filter((i) => i.palavras.some((p) => tem(t, p)));
  }

  /** Item da lista em forma comparável: sem acentos, números, tamanhos e pontuação; até 4 palavras. */
  function termoDoItem(item) {
    return sem(item)
      .replace(/\b(?:tamanho|tam|n|no|numero|cor|marca|modelo)\b.*$/, "")
      .replace(/[^a-z\s-]/g, " ")
      .replace(/\b(?:um|uma|uns|umas|o|a|os|as|de|do|da|dos|das|para|pra|e|ou)\b/g, " ")
      .replace(/\s+/g, " ").trim().split(" ").slice(0, 4).join(" ");
  }

  // Os mais pedidos no app (somas anônimas do painel, dez/2026, mínimo de 5 pessoas por item), do mais ao menos pedido.
  const POPULARES = ["chinelobr", "perfume", "rasteirinha", "colonia", "chocolate", "maquiagem", "camisa", "bombom", "bijuteria",
    "skincare", "pulseira", "gloss", "chinelo", "camiseta", "bolsa", "kitperfumef", "kitperfumem", "devocional", "bermuda",
    "hidratante", "lingerie", "caneca", "garrafa", "cha", "livroinfantil", "meias", "bolsaf", "cabelo", "oculos", "pijama"];
  /** Antes do sorteio: os presentes mais pedidos que cabem no valor do grupo (sem nada de ninguém, só o valor). */
  function ideiasDaFaixa(valor, n = 4) {
    const v = valorEmReais(valor);
    if (v == null || v < 10) return [];
    const minimo = Math.min(v * 0.5, v - 15);
    const pop = POPULARES.map((id) => CATALOGO.find((i) => i.id === id)).filter((i) => i && i.preco <= v);
    // primeiro os que aproveitam o valor; se faltar (grupo de valor alto), completa com os outros mais pedidos
    const perto = pop.filter((i) => i.preco >= minimo);
    return [...perto, ...pop.filter((i) => !perto.includes(i))]
      .slice(0, n)
      .map((item) => {
        const ml = item.link || buscaML(item.busca);
        const lojas = [{ nome: "Mercado Livre", url: ml, afiliado: true }];
        if (AMAZON_TAG) lojas.push({ nome: "Amazon", url: buscaAmazon(item, [], "", v), afiliado: true });
        return { id: item.id, titulo: item.titulo, preco: item.preco, lojas: comShopee(lojas, item.busca, item.id) };
      });
  }

  window.Sugestoes = { sugerir, ideiasDaFaixa, itensDoDesejo, linksDoDesejo, buscarDesejo, valorEmReais, resumoValores, faixaDoValor, categoriasDoTexto, termoDoItem, CATALOGO, temAmazon: !!AMAZON_TAG, temShopee: SHOPEE_ATIVA };
})();
