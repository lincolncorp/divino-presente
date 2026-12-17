// Botão da Shopee usa o link curto oficial (s.shopee.com.br) quando o robô já gerou, e a busca montada quando não.
const { test } = require("@playwright/test");
const { abrirDemo, sortear, quemTirou, expect } = require("./ajuda");

test("com links gerados, o botão da Shopee abre o link oficial", async ({ page }) => {
  // link curto para toda ideia do catálogo (o sorteio é aleatório) e para um termo pedido
  await page.route(/shopee-links\.js/, async (r) => {
    const fs = require("fs");
    const src = fs.readFileSync(require("path").join(__dirname, "../../public/sugestoes.js"), "utf8");
    const ids = [...src.matchAll(/\{ id: "([^"]+)"/g)].map((m) => m[1]);
    const catalogo = Object.fromEntries(ids.map((id) => [id, "https://s.shopee.com.br/c-" + id]));
    await r.fulfill({ contentType: "application/javascript",
      body: "window.SHOPEE_LINKS = " + JSON.stringify({ catalogo, termos: { "kit chas": "https://s.shopee.com.br/t-chas" } }) + ";" });
  });
  await abrirDemo(page);
  await sortear(page);
  await quemTirou(page, "organizador");
  await expect(page.locator('a[href^="https://s.shopee.com.br/c-"]').first()).toBeVisible();
  // item da lista de desejos que bate com um termo gerado usa o link dele; os outros seguem com a busca
  const r = await page.evaluate(() => [
    window.Sugestoes.buscarDesejo("Kit de chás").find((l) => l.nome === "Shopee").url,
    window.Sugestoes.buscarDesejo("bicicleta azul").find((l) => l.nome === "Shopee").url,
  ]);
  expect(r[0]).toBe("https://s.shopee.com.br/t-chas");
  expect(r[1]).toContain("shopee.com.br/search?keyword=bicicleta");
});

test("sem links gerados, a Shopee continua com a busca e o código de afiliado", async ({ page }) => {
  await abrirDemo(page);
  await sortear(page);
  await quemTirou(page, "organizador");
  await expect(page.locator('a[href*="shopee.com.br/search?keyword="][href*="an_18375321365"]').first()).toBeVisible();
});
