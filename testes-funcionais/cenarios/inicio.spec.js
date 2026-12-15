// Tela inicial: grupos da pessoa com ações claras (abrir, convidar, excluir/sair).
const { test } = require("@playwright/test");
const { abrirDemo, serPessoa, expect } = require("./ajuda");

async function irInicio(page) {
  await page.getByRole("link", { name: /Início/ }).click();
  await expect(page.getByRole("heading", { name: /Meus amigos secretos/ })).toBeVisible();
}

test("mostra os grupos com data, situação, conta conectada e ações", async ({ page }) => {
  await abrirDemo(page);
  await irInicio(page);
  const grupo = page.locator(".grupo").first();
  await expect(grupo).toContainText("Amigo Secreto da Família 2026");
  await expect(grupo).toContainText(/Aguardando sorteio/);
  await expect(grupo).toContainText(/você organiza/);
  await expect(grupo.getByRole("link", { name: "Abrir" })).toBeVisible();
  await expect(grupo.getByRole("link", { name: "Convidar" })).toHaveAttribute("href", /api\.whatsapp\.com/);
  await expect(grupo.getByRole("button", { name: "Excluir" })).toBeVisible();
  await expect(page.getByText(/Conectado como/)).toBeVisible();
  // não dá para criar outro sem perceber que já existe um
  await expect(page.getByRole("link", { name: /Criar outro amigo secreto/ })).toBeVisible();
});

test("organizador exclui o grupo; quem abre o link vê que foi excluído", async ({ page }) => {
  await abrirDemo(page);
  await irInicio(page);
  await page.locator(".grupo").first().getByRole("button", { name: "Excluir" }).click();
  await page.locator("[data-resp=sim]").click();
  await expect(page.locator(".toast", { hasText: /excluído/ })).toBeVisible();
  await expect(page.locator(".grupo")).toHaveCount(0);
  await serPessoa(page, "visitante");
  await page.goto("/?demo#/e/demo1");
  await expect(page.getByText(/foi excluído/).first()).toBeVisible();
});

test("participante sai do grupo antes do sorteio", async ({ page }) => {
  await abrirDemo(page);
  await serPessoa(page, "tio");
  await irInicio(page);
  const grupo = page.locator(".grupo").first();
  await expect(grupo.getByRole("button", { name: "Excluir" })).toHaveCount(0);
  await grupo.getByRole("button", { name: "Sair" }).click();
  await page.locator("[data-resp=sim]").click();
  await expect(page.locator(".grupo")).toHaveCount(0);
  await serPessoa(page, "organizador");
  await page.goto("/?demo#/e/demo1");
  await expect(page.locator(".pessoas")).toContainText("Vó Maria");
  await expect(page.locator(".pessoas")).not.toContainText("Tio João");
});

test("nome comprido não estoura a tela", async ({ page }) => {
  await abrirDemo(page);
  await irInicio(page);
  await page.getByRole("link", { name: /Criar outro/ }).click();
  await page.getByLabel(/Nome do amigo secreto/).fill("Amigo Secreto da Família Lincoln e Agregados 2026 Natal Abençoado");
  await page.getByRole("button", { name: /Criar e convidar/ }).click();
  await irInicio(page);
  const [scroll, largura] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect(scroll).toBeLessThanOrEqual(largura + 1);
});

test("lembretes: liga e desliga pelo cartão 🔔, explicando que não mostra o nome do amigo", async ({ page }) => {
  await abrirDemo(page);
  const c = page.locator("#lembretes");
  await expect(c).toContainText("nunca com o nome do seu amigo");
  await c.getByRole("button", { name: "Ligar lembretes" }).click();
  await expect(page.locator("#lembretes")).toContainText("Lembretes ligados");
  await page.locator("#lembretes").getByRole("button", { name: "Desligar lembretes" }).click();
  await expect(page.locator("#lembretes").getByRole("button", { name: "Ligar lembretes" })).toBeVisible();
});

test("lembretes bloqueados no celular: mensagem em português, passo a passo e 'Tentar de novo'", async ({ page }) => {
  await abrirDemo(page, "&bloquear-notificacoes#/e/demo1");
  await page.locator("#lembretes").getByRole("button", { name: "Ligar lembretes" }).click();
  await expect(page.getByText("As notificações estão bloqueadas neste celular. Veja logo abaixo como liberar.")).toBeVisible();
  const c = page.locator("#lembretes");
  await expect(c).toContainText("Notificações");
  await expect(c).toContainText("Configurações do celular");
  await expect(c).not.toContainText(/messaging|permission/i);
  await expect(c.getByRole("button", { name: "Tentar de novo" })).toBeVisible();
  // liberou: abre sem a simulação e tenta de novo
  await page.goto("/?demo#/e/demo1");
  await page.locator("#lembretes").getByRole("button", { name: "Tentar de novo" }).click();
  await expect(page.locator("#lembretes")).toContainText("Lembretes ligados");
});

test("aviso 'Seja testador': grupo e teste da Play; dá para fechar e continuar no site; não aparece dentro do app", async ({ page }) => {
  await abrirDemo(page);
  await page.goto("/?demo&banner=1#/e/demo1");
  const aviso = page.locator("#avisoApp");
  await expect(aviso).toContainText("antes de todo mundo");
  await expect(aviso.getByRole("link", { name: /grupo de testadores/ })).toHaveAttribute("href", "https://groups.google.com/g/testadores-divino-presente");
  await expect(aviso.getByRole("link", { name: /ative o teste/ })).toHaveAttribute("href", "https://play.google.com/apps/testing/br.com.lincolncorp.divinopresente");
  await page.getByRole("button", { name: /Agora não/ }).click();
  await expect(page.locator("#avisoApp")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: /Convide a família/ })).toBeVisible();   // segue no site
  await page.goto("/?demo&origem=app#/e/demo1");
  await page.goto("/?demo&banner=1#/e/demo1");
  await expect(page.locator("#avisoApp")).toHaveCount(0);                               // aberto pelo app: nunca sugere baixar
});
