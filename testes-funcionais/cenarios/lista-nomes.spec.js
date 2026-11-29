// Organizador pré-cadastra os nomes; cada um acha o próprio nome e toca em "Sou eu".
const { test } = require("@playwright/test");
const { abrirDemo, serPessoa, sortear, semCampoDeSenha, expect } = require("./ajuda");

async function criarComNomes(page, nomes) {
  await page.getByRole("link", { name: /Início/ }).click();
  await page.getByRole("link", { name: /Criar (outro )?amigo secreto/ }).click();
  await page.getByLabel(/Quem vai participar/).fill(nomes.join("\n"));
  await page.getByRole("button", { name: /Criar e convidar/ }).click();
  await expect(page.getByRole("heading", { name: /Convide a família/ })).toBeVisible();
  return page.url();
}

test("organizador cadastra nomes; sorteio espera todos se identificarem", async ({ page }) => {
  await abrirDemo(page);
  await criarComNomes(page, ["Tia Rosa", "Primo Lucas", "Vovô Zé"]);
  const lista = page.locator(".pessoas").last();
  await expect(lista).toContainText("Tia Rosa");
  await expect(lista.locator("li.pendente")).toHaveCount(3);
  await expect(page.locator(".aviso-pendente")).toContainText("Tia Rosa, Primo Lucas, Vovô Zé");
  await expect(page.getByRole("button", { name: /Sortear agora/ })).toBeDisabled();
});

test("quem abre o link acha o nome e toca em 'Sou eu' (sem senha)", async ({ page }) => {
  await abrirDemo(page);
  const link = await criarComNomes(page, ["Tia Rosa", "Primo Lucas"]);
  await serPessoa(page, "visitante");
  await page.goto(link);
  await expect(page.getByRole("heading", { name: /Ache seu nome na lista/ })).toBeVisible();
  await semCampoDeSenha(page);
  await page.getByRole("button", { name: /Sou eu: Tia Rosa/ }).click();
  await page.locator("[data-resp=sim]").click();
  // confirmação bem visível de que entrou no sorteio
  const bv = page.locator(".boas-vindas");
  await expect(bv).toContainText("Você entrou no sorteio");
  await expect(bv).toContainText("Tia Rosa");
  await bv.getByRole("button", { name: /Contar o que eu gostaria de ganhar/ }).click();
  await expect(page.locator("#estouDentro")).toContainText("Você está participando");
  await expect(page.locator("#estouDentro")).toContainText("Tia Rosa");
  await expect(page.getByRole("heading", { name: /O que você gostaria de ganhar/ })).toBeVisible();
  await expect(page.locator(".pessoas").last()).toContainText("Tia Rosa (você)");
  // o nome sai da lista de quem ainda não se identificou
  await serPessoa(page, "organizador");
  await page.goto(link);
  await expect(page.locator(".aviso-pendente")).not.toContainText("Tia Rosa");
});

test("não achou o nome: entra informando o próprio nome", async ({ page }) => {
  await abrirDemo(page);
  const link = await criarComNomes(page, ["Tia Rosa"]);
  await serPessoa(page, "visitante");
  await page.goto(link);
  await expect(page.getByRole("heading", { name: /Não achou seu nome/ })).toBeVisible();
  await page.getByLabel(/Seu nome/).fill("Cunhada Bia");
  await page.getByRole("button", { name: /Entrar com este nome/ }).click();
  await expect(page.locator(".boas-vindas")).toContainText("Cunhada Bia");
  await page.locator(".boas-vindas [data-resp=sim]").click();
  await expect(page.locator(".pessoas").last()).toContainText("Cunhada Bia (você)");
  await expect(page.locator(".pessoas").last()).toContainText("Tia Rosa");
});

test("organizador desfaz vínculo errado e adiciona mais nomes", async ({ page }) => {
  await abrirDemo(page);
  const link = await criarComNomes(page, ["Tia Rosa"]);
  await serPessoa(page, "visitante");
  await page.goto(link);
  await page.getByRole("button", { name: /Sou eu: Tia Rosa/ }).click();
  await page.locator("[data-resp=sim]").click();
  await page.locator(".boas-vindas [data-resp=sim]").click();
  await serPessoa(page, "organizador");
  await page.goto(link);
  await page.locator('[data-acao=removerPessoa][data-nome="Tia Rosa"]').click();
  await page.locator("[data-resp=sim]").click();
  await expect(page.locator(".pessoas").last()).not.toContainText("Tia Rosa");
  await page.locator("#fNomes textarea").fill("Tia Rosa\nTio Beto");
  await page.locator("#fNomes button").click();
  await expect(page.locator(".pessoas").last().locator("li.pendente")).toHaveCount(2);
});

test("quando todos se identificam, o sorteio libera", async ({ page }) => {
  await abrirDemo(page);
  const link = await criarComNomes(page, ["Tia Rosa", "Tio Beto"]);
  await serPessoa(page, "visitante");
  await page.goto(link);
  await page.getByRole("button", { name: /Sou eu: Tia Rosa/ }).click();
  await page.locator("[data-resp=sim]").click();
  await page.locator(".boas-vindas [data-resp=sim]").click();
  await serPessoa(page, "tio");
  await page.goto(link);
  await page.getByRole("button", { name: /Sou eu: Tio Beto/ }).click();
  await page.locator("[data-resp=sim]").click();
  await page.locator(".boas-vindas [data-resp=sim]").click();
  await serPessoa(page, "organizador");
  await page.goto(link);
  await expect(page.locator(".aviso-pendente")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Sortear agora/ })).toBeEnabled();
});

test("botão 'Como funciona' explica os dois jeitos e as crianças", async ({ page }) => {
  await abrirDemo(page);
  await page.getByRole("button", { name: /Como funciona/ }).click(); // no grupo, para o organizador
  const janela = page.locator(".janela");
  await expect(janela).toContainText("Você cadastra os nomes");
  await expect(janela).toContainText("Cada um se cadastra");
  await expect(janela).toContainText("nunca tira o próprio responsável");
  await expect(janela).toContainText("Nem você vê quem tirou quem");
  await janela.getByRole("button", { name: "Entendi" }).click();
  await expect(janela).toHaveCount(0);
  await page.getByRole("link", { name: /Início/ }).click();
  await page.getByRole("link", { name: /Criar (outro )?amigo secreto/ }).click();
  await page.getByRole("button", { name: /Como funciona/ }).click(); // na criação
  await expect(page.locator(".janela")).toContainText("Sou eu");
  // participante comum não vê o botão no grupo
  await page.locator(".janela").getByRole("button", { name: "Entendi" }).click();
  await serPessoa(page, "tio");
  await page.goto("/?demo#/e/demo1");
  await expect(page.getByRole("button", { name: /Como funciona/ })).toHaveCount(0);
});

test("quem está chegando tem a ajuda 'Como participar', com filhos e depois do sorteio", async ({ page }) => {
  await abrirDemo(page);
  // visitante, ainda fora do grupo
  await serPessoa(page, "visitante");
  await page.goto("/?demo#/e/demo1");
  await page.getByRole("button", { name: /Como participar/ }).click();
  const janela = page.locator(".janela");
  await expect(janela).toContainText("Sou eu");
  await expect(janela).toContainText("Não achou seu nome?");
  await expect(janela).toContainText("Crianças e quem não tem celular");
  await expect(janela).toContainText("a criança nunca tira você");
  await expect(janela).not.toContainText("Você cadastra os nomes"); // não é a ajuda do organizador
  await janela.getByRole("button", { name: "Entendi" }).click();
  await expect(janela).toHaveCount(0);
  // participante comum, antes do sorteio
  await serPessoa(page, "tio");
  await page.goto("/?demo#/e/demo1");
  await page.getByRole("button", { name: /Como participar/ }).click();
  await expect(page.locator(".janela")).toContainText("Depois do sorteio");
  await page.locator(".janela").getByRole("button", { name: "Entendi" }).click();
  // depois do sorteio continua disponível
  await sortear(page);
  await serPessoa(page, "ana");
  await expect(page.getByRole("button", { name: /Como participar/ })).toBeVisible();
  // o organizador vê a ajuda dele, não a de participante
  await serPessoa(page, "organizador");
  await expect(page.getByRole("button", { name: /Como participar/ })).toHaveCount(0);
});
