// Sugestões de presente com links de parceiros.
// Regra principal: o link NUNCA leva o nome de ninguém nem dados do grupo.
const { test } = require("@playwright/test");
const { abrirDemo, sortear, quemTirou, serPessoa, expect } = require("./ajuda");

const NOMES = ["Éber", "Eber", "Vó Maria", "Vo Maria", "Maria", "Tio João", "Joao", "Ana", "Pedro", "demo1"];
const sem = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

async function revelarAVo(page) {
  await sortear(page);
  for (const quem of ["organizador", "tio", "ana", "pedro"]) {
    if ((await quemTirou(page, quem)) === "Vó Maria") return;
  }
  throw new Error("ninguém tirou a Vó Maria");
}

test("mostra ideias de presente a partir do que a pessoa pediu", async ({ page }) => {
  await abrirDemo(page);
  await revelarAVo(page); // Vó Maria pediu "Manta para o sofá, cor clara"
  const bloco = page.locator(".sugestoes");
  await expect(bloco).toBeVisible();
  await expect(bloco.locator("li").first()).toContainText(/Manta/);
  await expect(bloco.locator("li").first()).toContainText(/combina com o pedido/);
  await expect(bloco).toContainText(/Links de parceiros/);
});

test("respeita o 'evite' e o valor do grupo", async ({ page }) => {
  await abrirDemo(page);
  await revelarAVo(page); // evitar: "Doces e perfume forte"; valor: até R$ 80
  const texto = await page.locator(".sugestoes").innerText();
  expect(texto).not.toMatch(/chocolate|perfume|body splash/i);
  const precos = [...texto.matchAll(/R\$ (\d+)/g)].map((m) => +m[1]);
  for (const p of precos) expect(p).toBeLessThanOrEqual(80 * 1.15);
});

test("nenhum link leva nome, grupo ou dados pessoais", async ({ page }) => {
  await abrirDemo(page);
  await revelarAVo(page);
  const links = page.locator(".sugestoes a");
  expect(await links.count()).toBeGreaterThan(0);
  for (const a of await links.all()) {
    const href = sem(decodeURIComponent(await a.getAttribute("href")));
    // o código de afiliado do Mercado Livre (matt_word=eberlincoln) é do dono do app, não de quem usa: fica fora da checagem
    const busca = href.replace(/[?&]matt_word=eberlincoln/, "");
    for (const n of NOMES) expect(busca).not.toContain(sem(n).replace(/\s+/g, "-"));
    for (const n of NOMES) expect(busca).not.toContain(sem(n));
    expect(href).not.toContain("saude"); // pedido de oração
    expect(href).not.toContain("chinelo-36"); // tamanho
    expect(href).toMatch(/^https:\/\/(lista\.mercadolivre\.com\.br|mercadolivre\.com|www\.mercadolivre\.com\.br|www\.amazon\.com\.br|meli\.la|shopee\.com\.br)\//);
    if (href.includes("amazon.com.br")) expect(href).toMatch(/[?&]tag=divinopresent-20$/);   // comissão da Amazon
    expect(await a.getAttribute("rel")).toContain("noreferrer");
    expect(await a.getAttribute("referrerpolicy")).toBe("no-referrer");
  }
});

test("palavra do pedido não traz item de outra faixa de idade", async ({ page }) => {
  await abrirDemo(page);
  await sortear(page);
  for (const quem of ["organizador", "vo", "tio", "pedro"]) {
    if ((await quemTirou(page, quem)) === "Ana") { // adulta; pediu "Kit de chás ou um livro de receitas"
      const texto = await page.locator(".sugestoes").innerText();
      expect(texto).not.toMatch(/infantil|Pelúcia|Blocos de montar/);
      expect(texto).toMatch(/de chás/);
      return;
    }
  }
});

test("pessoa sem lista de desejos recebe ideias pela faixa de idade", async ({ page }) => {
  await abrirDemo(page);
  await page.selectOption("#trocaPessoa", "u5"); // Pedro: adolescente
  await page.getByLabel(/Lista de desejos/).fill("");
  await page.getByRole("button", { name: "Salvar" }).click();
  await sortear(page);
  for (const quem of ["organizador", "vo", "tio", "ana"]) {
    if ((await quemTirou(page, quem)) === "Pedro") {
      const texto = await page.locator(".sugestoes").innerText();
      expect(texto).not.toMatch(/Bíblia infantil|Pelúcia|Blocos de montar/); // itens só de criança
      expect(texto).not.toMatch(/Camisa social/);
      return;
    }
  }
});

test("cada ideia tem Amazon (com a etiqueta) e Mercado Livre, e o aviso de associado", async ({ page }) => {
  await abrirDemo(page);
  await revelarAVo(page);
  const primeira = page.locator(".sugestoes .ideias li").first();
  await expect(primeira.getByRole("link", { name: "Amazon" })).toHaveAttribute("href", /amazon\.com\.br\/s\?k=.+&tag=divinopresent-20/);
  await expect(primeira.getByRole("link", { name: "Mercado Livre" })).toBeVisible();
  await expect(page.locator(".sugestoes .aviso-parceiro")).toContainText("Associado da Amazon");
});

test("no modo demonstração não carrega medição nem mostra aviso de cookies", async ({ page }) => {
  const pedidos = [];
  page.on("request", (r) => { if (/googletagmanager|google-analytics/.test(r.url())) pedidos.push(r.url()); });
  await abrirDemo(page);
  await expect(page.locator(".aviso-cookies")).toHaveCount(0);
  expect(pedidos).toEqual([]);
  expect(await page.evaluate(() => window.Medicao && window.Medicao.ativo)).toBe(false);
});

test("cada item da lista de desejos tem busca na Amazon e no Mercado Livre, com as etiquetas", async ({ page }) => {
  await abrirDemo(page);
  await revelarAVo(page); // Vó Maria pediu "Manta para o sofá, cor clara"
  const bloco = page.locator(".procurar");
  await expect(bloco).toBeVisible();
  const item = bloco.locator("li").first();
  await expect(item).toContainText("Manta para o sofá, cor clara");
  await expect(item.getByRole("link", { name: "Amazon" })).toHaveAttribute("href", /amazon\.com\.br\/s\?k=Manta.+&tag=divinopresent-20$/);
  await expect(item.getByRole("link", { name: "Mercado Livre" })).toHaveAttribute("href", /lista\.mercadolivre\.com\.br\/manta-para-o-sofa-cor-clara\?matt_word=eberlincoln&matt_tool=\d+$/);
  await expect(bloco.locator(".aviso-parceiro")).toContainText("só o texto daquele item");
});

test("a busca do desejo não leva nome, grupo, tamanhos nem o pedido de oração", async ({ page }) => {
  await abrirDemo(page);
  await revelarAVo(page);
  const links = page.locator(".procurar a");
  expect(await links.count()).toBeGreaterThan(0);
  for (const a of await links.all()) {
    // Só a busca: a etiqueta de afiliado do Mercado Livre ("eberlincoln") vem depois do "?".
    const busca = sem(decodeURIComponent(await a.getAttribute("href"))).split(/[?&]tag=|\?matt_|&(?:utm_|af_|smtt|mmp_)/)[0];
    for (const n of NOMES) expect(busca).not.toContain(sem(n));
    expect(busca).not.toContain("saude");
    expect(busca).not.toContain("36");
    expect(await a.getAttribute("rel")).toContain("noreferrer");
    expect(await a.getAttribute("referrerpolicy")).toBe("no-referrer");
  }
});

test("ordem das lojas: Shopee, Mercado Livre e por último Amazon", async ({ page }) => {
  await abrirDemo(page);
  const r = await page.evaluate(() => {
    const S = window.Sugestoes;
    return {
      ativa: S.temShopee,
      barato: S.buscarDesejo("Caneca personalizada", { valor: "até R$ 30" }).map((l) => l.nome),
      caro: S.buscarDesejo("Caneca personalizada", { valor: "R$ 100" }).map((l) => l.nome),
      url: S.buscarDesejo("Caneca personalizada", {})[0].url,
      ideia: S.sugerir({ desejos: "caneca", faixa: "adulto", valor: "R$ 100" }, 1)[0].lojas.map((l) => l.nome),
    };
  });
  expect(r.ativa).toBe(true);
  for (const o of [r.barato, r.caro, r.ideia]) expect(o).toEqual(["Shopee", "Mercado Livre", "Amazon"]);
  expect(r.url).toMatch(/^https:\/\/shopee\.com\.br\/search\?keyword=Caneca%20personalizada&mmp_pid=an_18375321365&.*utm_source=an_18375321365/);
});

test("Shopee aparece na tela com o aviso de prazo de entrega", async ({ page }) => {
  await abrirDemo(page);
  await revelarAVo(page);
  await expect(page.locator(".procurar a[data-loja=Shopee]").first()).toHaveAttribute("href", /^https:\/\/shopee\.com\.br\/search\?keyword=[^&]+&mmp_pid=an_18375321365&/);
  await expect(page.locator(".procurar .aviso-parceiro")).toContainText("Na Shopee, confira o prazo de entrega");
});

test("na tela, os botões seguem a ordem Shopee, Mercado Livre, Amazon", async ({ page }) => {
  await abrirDemo(page);
  await revelarAVo(page);
  const nomes = await page.locator(".procurar li").first().locator("a").allInnerTexts();
  expect(nomes).toEqual(["Shopee", "Mercado Livre", "Amazon"]);
});

test("lista com link, preço e cor solta: link vira 'Abrir link', nada fica por cima dos botões", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await abrirDemo(page);
  await serPessoa(page, "vo");
  await page.locator("#fPerfil textarea[name=desejos]").fill(
    "Brinco dourado\ndourado\nos dois. já que cada um custa R$20,00 juntando os dois ainda dá menos de R$50\nlink: https://br.shp.ee/krnZeSM3MuitoLongoParaCaberNaTelaDoCelular\nsegundo: uma ring light pra gravar vídeos legais");
  await page.locator("#fPerfil").getByRole("button", { name: "Salvar" }).click();
  await expect(page.locator("#fPerfil").getByRole("button", { name: /Salvo/ })).toBeVisible();
  await revelarAVo(page);
  const bloco = page.locator(".procurar");
  const textos = await bloco.locator("li > span:first-child b").allInnerTexts();
  expect(textos).toEqual(["Link deixado na lista", "Brinco dourado", "ring light pra gravar vídeos legais"]);
  await expect(bloco.getByRole("link", { name: "Abrir link" })).toHaveAttribute("href", "https://br.shp.ee/krnZeSM3MuitoLongoParaCaberNaTelaDoCelular");
  for (const li of await bloco.locator("li").all()) {
    const texto = await li.locator("> span").first().boundingBox();
    const lojas = await li.locator(".lojas").boundingBox();
    expect(texto.y + texto.height).toBeLessThanOrEqual(lojas.y + 1); // texto em cima, botões embaixo
  }
  // o texto da lista (com o link inteiro) não passa da largura da tela
  const [scroll, largura] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect(scroll).toBeLessThanOrEqual(largura + 1);
});
