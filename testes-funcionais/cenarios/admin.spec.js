// Painel do administrador: só o dono do app vê, e só números agregados.
// Na demonstração, o painel aparece com ?demo&admin (no app real, só para a conta do dono: veja firestore.rules).
const { test } = require("@playwright/test");
const { abrirDemo, sortear, expect } = require("./ajuda");

async function abrirComoAdmin(page) {
  await page.goto("/?demo&admin#/e/demo1");
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem("dp-tour-off", "1"); });
  await page.reload();
}

test("quem não é administrador não vê o painel nem entra pela rota", async ({ page }) => {
  await abrirDemo(page);
  await expect(page.locator("[data-sair]")).toBeVisible();
  await expect(page.locator("[data-painel]")).toHaveCount(0);
  await page.evaluate(() => { location.hash = "#/admin"; });
  await expect(page.getByRole("heading", { name: /Meus amigos secretos/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Painel/ })).toHaveCount(0);
});

test("administrador abre o painel pelo rodapé e vê só números", async ({ page }) => {
  await abrirComoAdmin(page);
  await page.locator("[data-painel]").click();
  await expect(page.getByRole("heading", { name: /Painel/ })).toBeVisible();
  const painel = page.locator("#painel");
  // logins: não se consulta o banco, só um link para o console do Firebase (Authentication > Usuários)
  await expect(page.locator("[data-cliques=amazon]")).toHaveAttribute("href", /associados\.amazon\.com\.br/);
  await expect(page.locator("[data-cliques=ml]")).toHaveAttribute("href", /afiliados\.mercadolivre\.com\.br/);
  await expect(page.locator("[data-logins]")).toHaveAttribute("href", /console\.firebase\.google\.com\/project\/divino-presente\/authentication\/users/);
  await expect(painel.locator(".painel-num", { hasText: "grupos criados" }).first()).toContainText("1");
  await expect(painel.locator(".painel-num", { hasText: "aguardando sorteio" })).toContainText("1");
  await expect(painel.locator(".painel-num", { hasText: "fizeram o sorteio" })).toContainText("0");
  // nada de dados pessoais
  await expect(painel).not.toContainText("Vó Maria");
  await expect(painel).not.toContainText("@");
});

test("depois do sorteio, o painel conta o grupo como sorteado", async ({ page }) => {
  await abrirComoAdmin(page);
  await sortear(page);
  await page.evaluate(() => { location.hash = "#/admin"; });
  const painel = page.locator("#painel");
  await expect(painel.locator(".painel-num", { hasText: "fizeram o sorteio" })).toContainText("1");
  await expect(painel.locator(".painel-num", { hasText: "fizeram o sorteio" })).toContainText("100%");
  await expect(painel.locator(".painel-num", { hasText: "aguardando sorteio" })).toContainText("0");
});

test("painel mostra média, menor e maior valor dos grupos e a lista de produtos", async ({ page }) => {
  await abrirComoAdmin(page);
  await page.locator("[data-painel]").click();
  const valores = page.locator("#valores");
  await expect(valores).toBeVisible();
  // o grupo de exemplo combinou "até R$ 80"
  await expect(valores.locator(".painel-num", { hasText: "média" })).toContainText("R$ 80");
  await expect(valores.locator(".painel-num", { hasText: "menor valor" })).toContainText("R$ 80");
  await expect(valores.locator(".painel-num", { hasText: "maior valor" })).toContainText("R$ 80");
  await expect(valores).toContainText("1 de 1 grupos informaram um valor");
  const produtos = page.locator("#produtos");
  await produtos.locator("summary").click();
  expect(await produtos.locator("tbody tr").count()).toBeGreaterThan(80);
  await expect(page.locator("#painel")).not.toContainText("Vó Maria");
});

test("grupo sorteado com a data da revelação já passada conta como revelado", async ({ page }) => {
  await abrirComoAdmin(page);
  await sortear(page);
  // muda a data antes de a demonstração carregar a memória na próxima página
  await page.addInitScript(() => {
    const k = "divino-presente-demo-v3";
    try { const m = JSON.parse(localStorage.getItem(k)); Object.values(m.eventos).forEach((e) => { e.dataRevelacao = "2020-12-24"; }); localStorage.setItem(k, JSON.stringify(m)); } catch {}
  });
  await page.goto("/?demo&admin&r=1");
  await expect(page.getByText("A revelação já aconteceu")).toBeVisible();
  await page.evaluate(() => { location.hash = "#/admin"; });
  const painel = page.locator("#painel");
  await expect(painel.locator(".painel-num", { hasText: "já revelados" })).toContainText("1");
  await expect(painel.locator(".painel-num", { hasText: "antes da revelação" })).toContainText("0");
});
