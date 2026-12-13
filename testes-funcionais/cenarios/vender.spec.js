// Antes do Natal: ideias da faixa de valor antes do sorteio e prazo de entrega honesto depois.
const { test } = require("@playwright/test");
const { abrirDemo, sortear, expect } = require("./ajuda");

test("antes do sorteio: os mais pedidos que cabem no valor do grupo, com as lojas na ordem", async ({ page }) => {
  await abrirDemo(page); // grupo de "até R$ 80", ainda sem sorteio
  const c = page.locator("#ideiasFaixa");
  await expect(c.locator("h3")).toHaveText(/Os mais pedidos até R\$ 80$/); // sem "até até"
  const itens = c.locator(".ideias li");
  await expect(itens).toHaveCount(4);
  for (const li of await itens.all()) {
    const preco = Number((await li.locator("small").innerText()).replace(/\D/g, ""));
    expect(preco).toBeLessThanOrEqual(80);
    expect(await li.locator(".lojas a").allInnerTexts()).toEqual(["Shopee", "Mercado Livre", "Amazon"]);
  }
  for (const a of await c.locator("a").all()) {
    const href = decodeURIComponent(await a.getAttribute("href")).replace(/[?&]matt_word=eberlincoln/, "").toLowerCase();
    for (const n of ["éber", "maria", "joão", "pedro", "demo1", "família"]) expect(href).not.toContain(n);
    expect(href).not.toMatch(/\bana\b/);
  }
  const [scroll, largura] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect(scroll).toBeLessThanOrEqual(largura + 1);
});

test("depois do sorteio: diz até quando comprar pela internet (revelação daqui a 25 dias)", async ({ page }) => {
  await abrirDemo(page);
  await sortear(page);
  const p = page.locator("#compra .prazo-entrega");
  await expect(p).toContainText("Para chegar a tempo pela internet, compre até");
  // o grupo de exemplo marca a revelação para "hoje + 25" (data UTC); o prazo é uma semana antes
  const [y, m, dd] = new Date(Date.now() + 25 * 864e5).toISOString().slice(0, 10).split("-").map(Number);
  const d = new Date(y, m - 1, dd - 7);
  await expect(p).toContainText(`${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`);
  await expect(page.locator("#ideiasFaixa")).toHaveCount(0); // depois do sorteio vale a lista do amigo
});
