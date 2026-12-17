// Shopee Afiliados Open API: link curto oficial (s.shopee.com.br) de uma busca.
// O link curto passa pelo app da Shopee sem perder o rastreio da comissão, o que a busca montada não garante.
// Credenciais: segredos SHOPEE_APP_ID e SHOPEE_SECRET (portal de afiliados > Open API). Nunca no código.
import { createHash } from "node:crypto";

export const ENDPOINT = "https://open-api.affiliate.shopee.com.br/graphql";

export const assinatura = (appId, ts, corpo, segredo) => createHash("sha256").update(appId + ts + corpo + segredo).digest("hex");

export const urlDaBusca = (termo) => "https://shopee.com.br/search?keyword=" + encodeURIComponent(String(termo).trim());

/** Corpo da requisição, no formato da documentação da Shopee. Os textos entram escapados (JSON é string GraphQL válida). */
export function corpoLinkCurto(origem, subIds = []) {
  const subs = subIds.map((x) => String(x).replace(/[^a-z0-9]/gi, "")).filter(Boolean);
  return JSON.stringify({
    query: `mutation { generateShortLink(input: { originUrl: ${JSON.stringify(String(origem))}, subIds: ${JSON.stringify(subs)} }) { shortLink } }`,
  });
}

export async function linkCurto(origem, { appId, segredo, subIds = [], fetch: f = fetch, agora = () => Math.floor(Date.now() / 1000) } = {}) {
  const corpo = corpoLinkCurto(origem, subIds);
  const ts = String(agora());
  const r = await f(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `SHA256 Credential=${appId}, Timestamp=${ts}, Signature=${assinatura(appId, ts, corpo, segredo)}` },
    body: corpo,
  });
  const j = await r.json().catch(() => ({}));
  const link = j && j.data && j.data.generateShortLink && j.data.generateShortLink.shortLink;
  if (!link) throw new Error("Shopee recusou: " + JSON.stringify((j && j.errors) || j).slice(0, 300));
  if (!/^https:\/\/s\.shopee\.com\.br\//.test(link)) throw new Error("Link inesperado da Shopee: " + link);
  return link;
}

/** Arquivo que o site carrega: window.SHOPEE_LINKS = { catalogo: {id: link}, termos: {termo: link} }. */
export function arquivoDoSite(mapa, agora = new Date()) {
  return "// Gerado pelo robô lembretes/links-shopee.mjs em " + agora.toISOString() + ". Não editar à mão.\n" +
    "window.SHOPEE_LINKS = " + JSON.stringify(mapa, null, 1) + ";\n";
}
