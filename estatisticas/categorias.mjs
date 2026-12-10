// Tipos de presente: o texto livre da lista de desejos é convertido, na hora, em categorias deste vocabulário fixo.
// Nada do texto é guardado ou impresso; só os totais por categoria e faixa de idade.
export const CATEGORIAS = {
  "Perfume e body splash": ["perfume", "colonia", "body splash", "boticario", "natura", "malbec", "egeo", "lily", "kaiak", "essencial"],
  "Maquiagem e skincare": ["maquiagem", "batom", "base", "rimel", "skincare", "creme", "hidratante", "protetor solar", "serum", "paleta", "esmalte"],
  "Cabelo": ["chapinha", "secador", "babyliss", "shampoo", "cabelo", "escova de cabelo"],
  "Roupa": ["camisa", "camiseta", "blusa", "vestido", "saia", "calca", "bermuda", "short", "moletom", "casaco", "jaqueta", "pijama", "roupa", "cropped", "conjunto", "polo", "regata", "meia", "cueca", "calcinha", "sutia", "biquini", "maio"],
  "Calçado": ["tenis", "sapato", "sandalia", "chinelo", "havaianas", "bota", "rasteirinha", "crocs", "pantufa", "sapatilha"],
  "Bolsa, carteira e mochila": ["bolsa", "carteira", "mochila", "necessaire", "pochete", "mala"],
  "Relógio e acessórios": ["relogio", "oculos", "bone", "colar", "brinco", "pulseira", "anel", "joia", "semijoia", "prata", "cinto"],
  "Fone e som": ["fone", "headphone", "airpods", "caixa de som", "jbl", "bluetooth"],
  "Celular e acessórios": ["celular", "capinha", "carregador", "power bank", "suporte de celular", "pelicula"],
  "Eletrônicos e games": ["smartwatch", "tablet", "notebook", "mouse", "teclado", "videogame", "game", "jogo de video", "playstation", "xbox", "nintendo", "controle", "gift card", "steam"],
  "Livros e Bíblia": ["livro", "biblia", "devocional", "romance", "box", "harpa", "hq", "manga", "gibi"],
  "Papelaria e arte": ["caderno", "agenda", "planner", "caneta", "lapis", "estojo", "papelaria", "marca texto", "pintura", "colorir", "tinta"],
  "Chocolate e doces": ["chocolate", "bombom", "doce", "nutella", "kit kat", "trufa", "lacta", "cacau show", "ferrero"],
  "Bebidas e café": ["vinho", "cerveja", "whisky", "espumante", "cafe", "cha", "capsula", "cafeteira"],
  "Casa e cozinha": ["panela", "jogo de", "toalha", "lencol", "manta", "cobertor", "travesseiro", "almofada", "copo", "caneca", "garrafa", "termica", "tupperware", "airfryer", "air fryer", "liquidificador", "utensilio", "decoracao", "vela", "difusor", "luminaria", "planta"],
  "Brinquedos": ["brinquedo", "boneca", "boneco", "carrinho", "lego", "pelucia", "quebra-cabeca", "quebra cabeca", "massinha", "slime", "hot wheels", "barbie", "jogo de tabuleiro", "uno"],
  "Esporte e academia": ["bola", "academia", "treino", "luva", "squeeze", "bicicleta", "patins", "skate", "chuteira", "camisa de time"],
  "Ferramentas e carro": ["ferramenta", "furadeira", "chave", "parafusadeira", "carro", "moto"],
  "Dinheiro ou vale": ["dinheiro", "pix", "vale", "vale-presente", "cartao presente"],
};

const sem = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export function categorizar(texto) {
  const t = " " + sem(texto).replace(/[^a-z0-9 -]/g, " ").replace(/\s+/g, " ") + " ";
  const achou = new Set();
  for (const [cat, palavras] of Object.entries(CATEGORIAS))
    if (palavras.some((p) => t.includes(" " + p + " ") || t.includes(" " + p + "s "))) achou.add(cat);
  return [...achou];
}

// "até R$ 80", "R$80,00", "50 reais" -> 80 (o maior número do texto)
export function valorDoGrupo(texto) {
  const nums = [...sem(texto).matchAll(/(\d+(?:[.,]\d+)?)/g)].map((m) => parseFloat(m[1].replace(/\.(?=\d{3}\b)/, "").replace(",", ".")));
  const v = nums.filter((n) => n >= 5 && n <= 5000);
  return v.length ? Math.max(...v) : null;
}
