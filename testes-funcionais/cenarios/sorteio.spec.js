// Sorteio, segredo e fluxo completo.
const { test } = require("@playwright/test");
const { abrirDemo, serPessoa, sortear, quemTirou, NOMES, expect } = require("./ajuda");

test("sorteio: cada um tira alguém diferente, ninguém tira a si mesmo", async ({ page }) => {
  await abrirDemo(page);
  await sortear(page);
  const tirados = [];
  for (const quem of ["organizador", "vo", "tio", "ana", "pedro"]) {
    const nome = await quemTirou(page, quem);
    const meuNome = { organizador: "Éber", vo: "Vó Maria", tio: "Tio João", ana: "Ana", pedro: "Pedro" }[quem];
    expect(nome).not.toBe(meuNome);
    tirados.push(nome);
  }
  expect(new Set(tirados).size).toBe(5);
  expect(tirados.sort()).toEqual(Object.values(NOMES).sort());
});

test("organizador não vê quem tirou quem: só o próprio resultado e a contagem", async ({ page }) => {
  await abrirDemo(page);
  await sortear(page);
  await serPessoa(page, "organizador");
  await expect(page.locator(".nome-amigo")).toHaveCount(0); // nada revelado sem tocar
  await expect(page.getByText(/0 de 5 já compraram/)).toBeVisible();
});

test("não dá para sortear com menos de 3 pessoas", async ({ page }) => {
  await abrirDemo(page);
  await serPessoa(page, "organizador");
  await page.getByRole("link", { name: /Início/ }).click();
  await page.getByRole("link", { name: /Criar (outro )?amigo secreto/ }).click();
  await page.getByRole("button", { name: /Criar e convidar/ }).click();
  await expect(page.getByRole("button", { name: /Sortear agora/ })).toBeDisabled();
});

test("só o organizador vê o botão de sortear", async ({ page }) => {
  await abrirDemo(page);
  await serPessoa(page, "tio");
  await expect(page.getByRole("button", { name: /Sortear agora/ })).toHaveCount(0);
  await expect(page.getByText(/Aguardando o organizador/)).toBeVisible();
});

test("desejos, faixa, roupa, calçado, outros tamanhos e 'evite' chegam a quem tirou", async ({ page }) => {
  await abrirDemo(page);
  await serPessoa(page, "vo");
  await page.getByLabel(/Lista de desejos/).fill("Uma manta azul");
  await expect(page.locator(".ajuda")).toBeVisible(); // sempre aberto
  await page.getByLabel(/Roupa/).selectOption("GG");
  await page.getByLabel(/Calçado/).selectOption("37");
  await page.getByLabel(/Outros tamanhos/).fill("anel 16");
  await page.getByRole("button", { name: "Salvar" }).click();
  await expect(page.locator(".toast", { hasText: /salvas/ })).toBeVisible();
  await sortear(page);
  for (const quem of ["organizador", "tio", "ana", "pedro"]) {
    if ((await quemTirou(page, quem)) === "Vó Maria") {
      await expect(page.locator("#revelacao")).toContainText("Uma manta azul");
      await expect(page.locator(".ficha", { hasText: "Roupa" })).toContainText("GG");
      await expect(page.locator(".ficha", { hasText: "Calçado" })).toContainText("nº 37");
      await expect(page.locator(".ficha", { hasText: "Outros tamanhos" })).toContainText("anel 16");
      await expect(page.locator("#revelacao")).toContainText("60 anos ou mais");
      await expect(page.locator("#revelacao")).toContainText(/Evite/);
      return;
    }
  }
  throw new Error("ninguém tirou a Vó Maria");
});

test("oração em destaque: com pedido mostra o pedido; sem pedido, convida a orar mesmo assim", async ({ page }) => {
  await abrirDemo(page);
  await sortear(page);
  const vistos = {};
  for (const quem of ["organizador", "vo", "tio", "ana", "pedro"]) {
    const nome = await quemTirou(page, quem);
    const card = page.locator(".cartao-oracao");
    await expect(card).toBeVisible();
    await expect(card).toContainText(`Ore por ${nome}`);
    vistos[nome] = await card.innerText();
  }
  expect(vistos["Vó Maria"]).toContain("Saúde para toda a família");
  expect(vistos["Ana"]).toMatch(/não deixou um pedido/); // Ana não tem pedido de oração
});

test("aviso de salvo aparece no topo e o botão confirma", async ({ page }) => {
  await abrirDemo(page);
  await page.getByRole("button", { name: "Salvar" }).click();
  const toast = page.locator(".toast");
  await expect(toast).toBeVisible();
  const caixa = await toast.boundingBox();
  expect(caixa.y).toBeLessThan(120);
  await expect(page.getByRole("button", { name: "✓ Salvo" })).toBeVisible();
});

test("correio secreto: pergunta chega anônima e a resposta volta", async ({ page }) => {
  await abrirDemo(page);
  await sortear(page);
  const amigo = await quemTirou(page, "organizador");
  await page.locator("#fMsg input").fill("Qual sua cor preferida?");
  await page.locator("#fMsg button").click();
  await expect(page.locator(".msg.minha")).toContainText("cor preferida");

  const chave = { "Vó Maria": "vo", "Tio João": "tio", Ana: "ana", Pedro: "pedro" }[amigo];
  await serPessoa(page, chave);
  await page.locator('[data-aba="quemMeTirou"]').click();
  await expect(page.locator("#msgs")).toContainText("Anônimo");
  await expect(page.locator("#msgs")).not.toContainText("Éber");
  await page.locator("#fMsg input").fill("Azul!");
  await page.locator("#fMsg button").click();
  await expect(page.locator(".msg.minha")).toContainText("Azul!");

  await serPessoa(page, "organizador");
  await expect(page.locator("#msgs")).toContainText("Azul!");
});

test("já comprei: organizador vê só a contagem", async ({ page }) => {
  await abrirDemo(page);
  await sortear(page);
  await serPessoa(page, "ana");
  await page.locator("[data-acao=comprei]").check();
  await expect(page.locator(".toast", { hasText: "bênção" })).toBeVisible();
  await serPessoa(page, "organizador");
  await expect(page.getByText(/1 de 5 já compraram/)).toBeVisible();
});

test("refazer sorteio zera mensagens e compras", async ({ page }) => {
  await abrirDemo(page);
  await sortear(page);
  await serPessoa(page, "ana");
  await page.locator("[data-acao=comprei]").check();
  await serPessoa(page, "organizador");
  await page.locator("#fMsg input").fill("oi");
  await page.locator("#fMsg button").click();
  await expect(page.locator(".msg.minha")).toBeVisible();

  await page.getByRole("button", { name: /Refazer sorteio/ }).click();
  await page.locator("[data-resp=sim]").click();
  await expect(page.locator(".toast", { hasText: "refeito" })).toBeVisible();
  await expect(page.getByText(/0 de 5 já compraram/)).toBeVisible();
  await expect(page.locator(".msg")).toHaveCount(0);
});

test("correio secreto: aviso de mensagem nova aparece para os dois lados e some depois de ler", async ({ page }) => {
  await abrirDemo(page);
  await sortear(page);
  const amigo = await quemTirou(page, "organizador");
  await page.locator("#fMsg input").fill("Qual seu tamanho?");
  await page.locator("#fMsg button").click();
  await expect(page.locator(".msg.minha")).toContainText("tamanho");
  await expect(page.locator(".msg.minha .lida")).toHaveText("✓ Enviada");
  await expect(page.locator(".aviso-correio")).toHaveCount(0);

  const chave = { "Vó Maria": "vo", "Tio João": "tio", Ana: "ana", Pedro: "pedro" }[amigo];
  await serPessoa(page, chave);
  const aviso = page.locator(".aviso-correio");
  await expect(aviso).toContainText("1 mensagem nova");
  await expect(aviso).toContainText("de quem tirou você");
  await expect(aviso).not.toContainText("Éber");
  await expect(page.locator('[data-novas="quemMeTirou"]')).toHaveText("1");
  await aviso.getByRole("button", { name: "Ler agora" }).click();
  await expect(page.locator("#msgs")).toContainText("tamanho");
  await expect(page.locator(".aviso-correio")).toHaveCount(0);
  await page.locator("#fMsg input").fill("M");
  await page.locator("#fMsg button").click();

  await serPessoa(page, "organizador");
  await expect(page.locator(".msg.minha .lida")).toHaveText("✓✓ Lida");
  await expect(page.locator(".aviso-correio")).toContainText("da pessoa que você tirou");
  await expect(page.locator('[data-novas="amigo"]')).toHaveText("1");
  await page.locator(".aviso-correio").getByRole("button", { name: "Ler agora" }).click();
  await expect(page.locator(".aviso-correio")).toHaveCount(0);
  await serPessoa(page, chave);
  await serPessoa(page, "organizador");
  await expect(page.locator(".aviso-correio")).toHaveCount(0);
});
