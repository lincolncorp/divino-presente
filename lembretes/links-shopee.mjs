// Robô dos links oficiais da Shopee. Roda no GitHub Actions (ver .github/workflows/links-shopee.yml).
// Gera um link curto de afiliado para a busca de cada ideia do catálogo e para os itens mais pedidos no app
// (os mesmos termos anônimos do painel: só o que 5 ou mais pessoas pediram). Grava public/shopee-links.js.
// Uso: node links-shopee.mjs [--simular]   (simular: não chama a Shopee, só lista o que geraria)
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { linkCurto, urlDaBusca, arquivoDoSite } from "./shopee.mjs";

globalThis.window = globalThis.window || {};
createRequire(import.meta.url)(fileURLToPath(new URL("../public/sugestoes.js", import.meta.url)));
const S = globalThis.window.Sugestoes;
const simular = process.argv.includes("--simular");
const appId = process.env.SHOPEE_APP_ID, segredo = process.env.SHOPEE_SECRET;
if (!simular && (!appId || !segredo)) { console.error("Faltam os segredos SHOPEE_APP_ID e SHOPEE_SECRET."); process.exit(1); }

// Termos mais pedidos (anônimos, mínimo de 5 pessoas), se houver acesso ao banco.
let termos = [];
if (process.env.FIREBASE_SERVICE_ACCOUNT) {
  const { initializeApp, cert } = await import("firebase-admin/app");
  const { getFirestore } = await import("firebase-admin/firestore");
  initializeApp({ credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
  const d = (await getFirestore().collection("estatisticas").doc("desejos").get()).data() || {};
  const listas = [(d.geral && d.geral.itens) || [], ...(d.grupos || []).map((g) => g.itens || [])];
  termos = [...new Set(listas.flat().filter((x) => x && x.n >= 5).map((x) => S.termoDoItem(x.nome)).filter((t) => t.length >= 3))];
}

const mapa = { catalogo: {}, termos: {} };
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
let erros = 0;
async function gerar(termo, sub) {
  if (simular) return "(simulado) " + urlDaBusca(termo);
  for (let i = 0; i < 3; i++) {
    try { const l = await linkCurto(urlDaBusca(termo), { appId, segredo, subIds: ["divinopresente", sub] }); await espera(300); return l; }
    catch (e) { if (i === 2) { erros++; console.error("✗", termo, e.message); return null; } await espera(2000 * (i + 1)); }
  }
}
for (const item of S.CATALOGO) { const l = await gerar(item.busca, "catalogo"); if (l) mapa.catalogo[item.id] = l; }
for (const t of termos) { const l = await gerar(t, "desejo"); if (l) mapa.termos[t] = l; }

console.log(`Links Shopee: ${Object.keys(mapa.catalogo).length} de ${S.CATALOGO.length} ideias, ${Object.keys(mapa.termos).length} de ${termos.length} termos pedidos, ${erros} erros.`);
if (simular) { console.log(JSON.stringify(mapa, null, 1).slice(0, 1500)); process.exit(0); }
if (!Object.keys(mapa.catalogo).length) { console.error("Nenhum link gerado: nada foi gravado."); process.exit(1); }
writeFileSync(fileURLToPath(new URL("../public/shopee-links.js", import.meta.url)), arquivoDoSite(mapa));
process.exit(erros ? 1 : 0);
