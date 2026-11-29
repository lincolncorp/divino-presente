// REGRA FUNDAMENTAL: grupos do mesmo organizador nunca se misturam.
const { test } = require("@playwright/test");
const { abrirDemo, serPessoa, expect } = require("./ajuda");

test("dois grupos do mesmo organizador: nada passa de um para o outro", async ({ page }) => {
  test.setTimeout(120_000);
  await abrirDemo(page);
  const linkA = page.url();
  // grupo B
  await page.getByRole("link", { name: /Início/ }).click();
  await page.getByRole("link", { name: /Criar (outro )?amigo secreto/ }).click();
  await page.getByLabel(/Nome do amigo secreto/).fill("Amigo Secreto do Trabalho");
  await page.getByRole("button", { name: /Criar e convidar/ }).click();
  await expect(page.getByRole("heading", { name: "Amigo Secreto do Trabalho" })).toBeVisible();
  const linkB = page.url();
  expect(linkB).not.toBe(linkA);

  // desejos e criança no grupo B
  await page.getByLabel(/Lista de desejos/).fill("Caneca do trabalho");
  await page.getByRole("button", { name: "Salvar" }).click();
  await expect(page.locator(".toast", { hasText: /salvas/ })).toBeVisible();
  await page.locator("#fDep input").fill("Filho do Trabalho");
  await page.locator("#fDep button").click();
  await expect(page.locator(".toast", { hasText: "adicionado" })).toBeVisible();

  // grupo A continua intacto
  await page.goto(linkA);
  await expect(page.getByRole("heading", { name: "Amigo Secreto da Família 2026" })).toBeVisible();
  await expect(page.getByLabel(/Lista de desejos/)).toHaveValue("Livro devocional ou uma caneca bonita");
  await expect(page.locator(".pessoas").last()).not.toContainText("Filho do Trabalho");
  await expect(page.locator(".persona")).toHaveCount(0);

  // pessoas do grupo B não aparecem no A e vice-versa
  await serPessoa(page, "visitante");
  await page.goto(linkB);
  await page.getByLabel(/Seu nome/).fill("Colega Ana");
  await page.getByRole("button", { name: /Entrar/ }).click();
  await page.locator(".boas-vindas [data-resp=sim]").click();
  await expect(page.locator(".pessoas").last()).toContainText("Colega Ana (você)");
  await expect(page.locator(".pessoas").last()).not.toContainText("Vó Maria");
  await serPessoa(page, "organizador");
  await page.goto(linkA);
  await expect(page.locator(".pessoas").last()).not.toContainText("Colega Ana");

  // sorteio do B só envolve gente do B; o A continua sem sorteio
  await serPessoa(page, "tio");
  await page.goto(linkB);
  await page.getByLabel(/Seu nome/).fill("Colega Beto");
  await page.getByRole("button", { name: /Entrar/ }).click();
  await page.locator(".boas-vindas [data-resp=sim]").click();
  await serPessoa(page, "organizador");
  await page.goto(linkB);
  await page.locator(".persona-op", { hasText: "Eu (" }).click();
  await page.getByRole("button", { name: /Sortear agora/ }).click();
  await page.locator("[data-resp=sim]").click();
  await page.getByRole("button", { name: /Toque para ver quem você tirou/ }).click();
  const tirou = (await page.locator(".nome-amigo").innerText()).trim();
  expect(["Filho do Trabalho", "Colega Ana", "Colega Beto"]).toContain(tirou);
  await page.goto(linkA);
  await expect(page.getByRole("button", { name: /Sortear agora/ })).toBeVisible(); // A ainda aberto
  // início lista os dois, separados
  await page.getByRole("link", { name: /Início/ }).click();
  await expect(page.locator(".grupo")).toHaveCount(2);
});
