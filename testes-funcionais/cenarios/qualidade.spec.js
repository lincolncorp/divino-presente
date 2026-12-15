// Qualidade geral: nenhuma tela pede senha, nada estoura a largura do celular, sem erros no console.
const { test } = require("@playwright/test");
const { abrirDemo, serPessoa, sair, sortear, semCampoDeSenha, expect } = require("./ajuda");

async function semRolagemLateral(page) {
  const larguras = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect(larguras[0]).toBeLessThanOrEqual(larguras[1] + 1);
}

test("percorre todas as telas: sem senha, sem rolagem lateral, sem erros", async ({ page }) => {
  await abrirDemo(page);
  const conferir = async () => { await semCampoDeSenha(page); await semRolagemLateral(page); };

  await conferir();                                   // grupo aberto (organizador)
  await serPessoa(page, "visitante"); await conferir(); // tela de participar
  await serPessoa(page, "organizador");
  await page.getByRole("link", { name: /Início/ }).click(); await conferir();          // início
  await page.getByRole("link", { name: /Criar (outro )?amigo secreto/ }).click(); await conferir(); // criar
  await page.goto("/?demo#/e/demo1");
  await sortear(page); await conferir();               // depois do sorteio
  await page.getByRole("button", { name: /Toque para ver/ }).click(); await conferir(); // revelação
  await sair(page); await conferir();                  // tela de login

  expect(page.erros).toEqual([]);
});

test("botões grandes o bastante para o dedo (mínimo 44px)", async ({ page }) => {
  await abrirDemo(page);
  await expect(page.getByRole("heading", { name: /Convide a família/ })).toBeVisible();
  const alturas = await page.locator(".btn").evaluateAll((bs) => bs.filter((b) => b.offsetParent).map((b) => b.getBoundingClientRect().height));
  expect(alturas.length).toBeGreaterThan(0);
  for (const h of alturas) expect(h).toBeGreaterThanOrEqual(44);
});

test("texto do app escapado: nome com HTML não vira código", async ({ page }) => {
  await abrirDemo(page);
  await serPessoa(page, "visitante");
  await page.getByLabel(/Seu nome/).fill('<img src=x onerror="window.__xss=1">Zé');
  await page.getByRole("button", { name: /Entrar no amigo secreto/ }).click();
  await page.locator(".boas-vindas [data-resp=sim]").click();
  await expect(page.locator(".pessoas")).toContainText("Zé");
  expect(await page.evaluate(() => window.__xss)).toBeUndefined();
});

test("'Ajude quem te tirar': título dentro da caixa e nada sai da tela (360px)", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await abrirDemo(page);
  await expect(page.locator(".ajuda-titulo")).toBeVisible();
  // mede caixa e título no mesmo quadro: cartões que entram acima (ex.: aviso de testador) deslocam a página
  const [caixa, titulo] = await page.evaluate(() => [".ajuda", ".ajuda-titulo"].map((s) => {
    const r = document.querySelector(s).getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width };
  }));
  expect(caixa.x).toBeGreaterThanOrEqual(0);
  expect(caixa.x + caixa.width).toBeLessThanOrEqual(360);
  expect(titulo.y).toBeGreaterThan(caixa.y);                          // título dentro, não na borda
  for (const sel of ["#fPerfil select", "#fPerfil input", "#fPerfil textarea"]) {
    for (const el of await page.locator(sel).all()) {
      const b = await el.boundingBox();
      if (b) expect(b.x + b.width).toBeLessThanOrEqual(caixa.x + caixa.width + 1);
    }
  }
  const [scroll, largura] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect(scroll).toBeLessThanOrEqual(largura + 1);
});
