// Sugestões de presente com links de parceiros.
// Regra principal: o link NUNCA leva o nome de ninguém nem dados do grupo.
const { test } = require("@playwright/test");
const { abrirDemo, sortear, quemTirou, expect } = require("./ajuda");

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
  await expect(bloco.locator(".ideias:not(.pedidos) li").first()).toContainText(/Manta/);
  await expect(bloco.locator(".ideias:not(.pedidos) li").first()).toContainText(/combina com o pedido/);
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
    for (const n of NOMES) expect(href).not.toContain(sem(n).replace(/\s+/g, "-"));
    for (const n of NOMES) expect(href).not.toContain(sem(n));
    expect(href).not.toContain("saude"); // pedido de oração
    expect(href).not.toContain("chinelo-36"); // tamanho
    expect(href).toMatch(/^https:\/\/(lista\.mercadolivre\.com\.br|mercadolivre\.com|www\.mercadolivre\.com\.br|www\.amazon\.com\.br|meli\.la)\//);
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
  const primeira = page.locator(".sugestoes .ideias:not(.pedidos) li").first();
  await expect(primeira.getByRole("link", { name: "Amazon" })).toHaveAttribute("href", /amazon\.com\.br\/s\?k=.+&tag=divinopresent-20/);
  await expect(primeira.getByRole("link", { name: "Mercado Livre" })).toBeVisible();
  await expect(page.locator(".aviso-parceiro")).toContainText("Associado da Amazon");
});

test("no modo demonstração não carrega medição nem mostra aviso de cookies", async ({ page }) => {
  const pedidos = [];
  page.on("request", (r) => { if (/googletagmanager|google-analytics/.test(r.url())) pedidos.push(r.url()); });
  await abrirDemo(page);
  await expect(page.locator(".aviso-cookies")).toHaveCount(0);
  expect(pedidos).toEqual([]);
  expect(await page.evaluate(() => window.Medicao && window.Medicao.ativo)).toBe(false);
});

test("cada desejo vira uma busca na Amazon, sem nomes do grupo", async ({ page }) => {
  await abrirDemo(page);
  await revelarAVo(page); // Vó Maria pediu "Manta para o sofá, cor clara"
  const pedidos = page.locator(".sugestoes .pedidos a");
  expect(await pedidos.count()).toBeGreaterThan(0);
  const href = decodeURIComponent(await pedidos.first().getAttribute("href"));
  expect(href).toMatch(/^https:\/\/www\.amazon\.com\.br\/s\?k=Manta para o sofá/);
  expect(href).toMatch(/[?&]tag=divinopresent-20$/);
});
