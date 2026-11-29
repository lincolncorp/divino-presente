// Crianças e pessoas sem celular, vinculadas a um responsável.
const { test } = require("@playwright/test");
const { abrirDemo, serPessoa, sortear, quemTirou, expect } = require("./ajuda");

async function adicionar(page, nome) {
  await page.locator("#fDep input").fill(nome);
  await page.locator("#fDep button").click();
  await expect(page.locator(".toast", { hasText: "adicionado" })).toBeVisible();
}

test("responsável adiciona criança; lista mostra '(responsável: …)'", async ({ page }) => {
  await abrirDemo(page);
  await adicionar(page, "Joãozinho");
  await expect(page.locator(".pessoas").last()).toContainText("Joãozinho (responsável: Éber)");
  await expect(page.locator(".persona")).toBeVisible();
  await expect(page.locator(".persona-op.ativa")).toContainText("Joãozinho"); // já abre como a criança
  // outra pessoa vê o vínculo, mas não tem o seletor
  await serPessoa(page, "tio");
  await expect(page.locator(".pessoas").last()).toContainText("Joãozinho (responsável: Éber)");
  await expect(page.locator(".persona")).toHaveCount(0);
});

test("desejos da criança ficam separados dos do responsável", async ({ page }) => {
  await abrirDemo(page);
  await adicionar(page, "Joãozinho");
  await expect(page.getByRole("heading", { name: "O que Joãozinho gostaria de ganhar?" })).toBeVisible();
  await page.getByLabel(/Lista de desejos/).fill("Bola de futebol");
  await page.getByLabel(/Faixa de idade/).selectOption("crianca");
  await page.getByRole("button", { name: "Salvar" }).click();
  await expect(page.locator(".toast", { hasText: "Joãozinho" })).toBeVisible();
  await page.locator(".persona-op", { hasText: "Eu" }).click();
  await expect(page.getByLabel(/Lista de desejos/)).toHaveValue("Livro devocional ou uma caneca bonita");
  await page.locator(".persona-op", { hasText: "Joãozinho" }).click();
  await expect(page.getByLabel(/Lista de desejos/)).toHaveValue("Bola de futebol");
});

test("criança nunca tira o próprio responsável (30 sorteios)", async ({ page }) => {
  test.setTimeout(240_000);
  await abrirDemo(page);
  await adicionar(page, "Joãozinho");
  await adicionar(page, "Maria Clara");
  await sortear(page);
  for (let i = 0; i < 30; i++) {
    for (const crianca of ["Joãozinho", "Maria Clara"]) {
      await page.locator(".persona-op", { hasText: crianca }).click();
      await page.getByRole("button", { name: new RegExp(`Toque para ver quem ${crianca} tirou`) }).click();
      await expect(page.locator(".nome-amigo")).toBeVisible();
      expect(await page.locator(".nome-amigo").innerText()).not.toBe("Éber");
      await expect(page.locator("#revelacao")).toContainText(`${crianca} tirou`);
    }
    await page.locator(".persona-op", { hasText: "Eu" }).click();
    await page.getByRole("button", { name: /Refazer sorteio/ }).click();
    await page.locator("[data-resp=sim]").click();
    await expect(page.locator(".toast", { hasText: "refeito" })).toBeVisible();
  }
});

test("quem tira a criança vê os desejos dela", async ({ page }) => {
  await abrirDemo(page);
  await adicionar(page, "Joãozinho");
  await page.getByLabel(/Lista de desejos/).fill("Carrinho de controle remoto");
  await page.getByRole("button", { name: "Salvar" }).click();
  await sortear(page);
  for (const quem of ["vo", "tio", "ana", "pedro"]) {
    if ((await quemTirou(page, quem)) === "Joãozinho") {
      await expect(page.locator("#revelacao")).toContainText("Carrinho de controle remoto");
      return;
    }
  }
  // Joãozinho foi tirado pelo próprio Éber (permitido): confere pela visão do Éber
  await serPessoa(page, "organizador");
  await page.locator(".persona-op", { hasText: "Eu" }).click();
  await page.getByRole("button", { name: /Toque para ver quem você tirou/ }).click();
  await expect(page.locator("#revelacao")).toContainText("Carrinho de controle remoto");
});

test("responsável remove a criança antes do sorteio", async ({ page }) => {
  await abrirDemo(page);
  await adicionar(page, "Joãozinho");
  await page.locator('[data-acao=remDep][data-nome="Joãozinho"]').click();
  await page.locator("[data-resp=sim]").click();
  await expect(page.locator(".pessoas").last()).not.toContainText("Joãozinho");
  await expect(page.locator(".persona")).toHaveCount(0);
});
