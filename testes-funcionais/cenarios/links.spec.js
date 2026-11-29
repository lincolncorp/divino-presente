// Cenários de quem RECEBE um link pelo WhatsApp.
// Objetivo: o link nunca leva a tela de criar senha nem a login por e-mail/senha;
// o único acesso é "Entrar com Google", e depois a pessoa cai direto no grupo.
const { test } = require("@playwright/test");
const { abrirDemo, serPessoa, sair, sortear, semCampoDeSenha, expect } = require("./ajuda");

test.describe("Link de convite recebido", () => {
  test("deslogado: mostra convite e só o botão do Google, sem senha", async ({ page }) => {
    await abrirDemo(page);
    await sair(page);
    await page.goto("/?demo#/e/demo1");
    await expect(page.getByText(/Você foi convidado para um amigo secreto/)).toBeVisible();
    await expect(page.getByRole("button", { name: /Entrar com Google/ })).toBeVisible();
    await semCampoDeSenha(page);
    await expect(page.locator('input[type="email"]')).toHaveCount(0);
    await expect(page.getByText(/cadastr(e|ar)-se|criar conta/i)).toHaveCount(0);
  });

  test("depois de entrar com Google, cai direto no grupo do link", async ({ page }) => {
    await abrirDemo(page);
    await sair(page);
    await page.goto("/?demo#/e/demo1");
    await page.getByRole("button", { name: /Entrar com Google/ }).click();
    await expect(page.getByRole("heading", { name: /Amigo Secreto da Família/ })).toBeVisible();
    await expect(page).toHaveURL(/#\/e\/demo1$/);
  });

  test("convidado novo: entra com o nome e já vê a lista de desejos", async ({ page }) => {
    await abrirDemo(page);
    await serPessoa(page, "visitante");
    await expect(page.getByRole("heading", { name: /Participar/ })).toBeVisible();
    await semCampoDeSenha(page);
    await page.getByLabel(/Seu nome/).fill("Tia Rosa");
    await page.getByRole("button", { name: /Entrar no amigo secreto/ }).click();
    await expect(page.locator(".boas-vindas")).toContainText("Você entrou no sorteio");
    await page.locator(".boas-vindas [data-resp=sim]").click();
    await expect(page.locator("#estouDentro")).toBeVisible();
    await expect(page.getByRole("heading", { name: /O que você gostaria de ganhar/ })).toBeVisible();
    await expect(page.locator(".pessoas")).toContainText("Tia Rosa");
  });

  test("quem já participa abre o link e não vê tela de entrada de novo", async ({ page }) => {
    await abrirDemo(page);
    await serPessoa(page, "vo");
    await page.goto("/?demo#/e/demo1");
    await expect(page.getByRole("heading", { name: /Participar/ })).toHaveCount(0);
    await expect(page.getByRole("button", { name: /Entrar com Google/ })).toHaveCount(0);
    await expect(page.getByRole("heading", { name: /O que você gostaria de ganhar/ })).toBeVisible();
  });

  test("link aberto depois do sorteio por quem não entrou: avisa, sem formulário", async ({ page }) => {
    await abrirDemo(page);
    await sortear(page);
    await serPessoa(page, "visitante");
    await expect(page.getByText(/sorteio deste grupo já foi feito/)).toBeVisible();
    await expect(page.getByRole("button", { name: /Entrar no amigo secreto/ })).toHaveCount(0);
    await semCampoDeSenha(page);
  });

  test("link de grupo inexistente: mensagem amigável e botão para voltar", async ({ page }) => {
    await abrirDemo(page, "#/e/nao-existe-123");
    await expect(page.getByText(/Não foi possível abrir este amigo secreto/)).toBeVisible();
    await expect(page.getByRole("link", { name: /Voltar ao início/ })).toBeVisible();
    expect(page.erros.filter((e) => !/não existe/i.test(e))).toEqual([]);
  });

  test("link quebrado/estranho abre uma tela válida, sem erro", async ({ page }) => {
    await abrirDemo(page, "#/qualquer/coisa/estranha");
    await expect(page.getByRole("heading").first()).toBeVisible();
    await semCampoDeSenha(page);
    expect(page.erros).toEqual([]);
  });
});

test.describe("Link compartilhado pelo app", () => {
  test("convite do WhatsApp leva o link do grupo e o versículo", async ({ page }) => {
    await abrirDemo(page);
    const href = await page.getByRole("link", { name: /Enviar no WhatsApp/ }).getAttribute("href");
    expect(href).toMatch(/^https:\/\/api\.whatsapp\.com\/send\?text=/);
    const texto = decodeURIComponent(href.replace("https://api.whatsapp.com/send?text=", ""));
    expect(texto).toContain("#/e/demo1");
    expect(texto).toMatch(/✝ ".+" \(.+\d+:\d+.*\)/);
    expect(texto).toContain("Valor: até R$ 80");
    // nenhum caractere fora do plano básico Unicode (emojis de 4 bytes viram "�" em alguns WhatsApps)
    expect([...texto].filter((c) => c.codePointAt(0) > 0xffff)).toEqual([]);
    expect(texto).not.toMatch(/senha/i);
  });

  test("mensagem do dia (depois do sorteio) não revela quem tirou quem", async ({ page }) => {
    await abrirDemo(page);
    await sortear(page);
    const href = await page.getByRole("link", { name: /Compartilhar no grupo/ }).getAttribute("href");
    const texto = decodeURIComponent(href.replace("https://api.whatsapp.com/send?text=", ""));
    expect([...texto].filter((c) => c.codePointAt(0) > 0xffff)).toEqual([]);
    for (const nome of ["Vó Maria", "Tio João", "Ana", "Pedro"]) expect(texto).not.toContain(nome);
  });
});

test.describe("Link de novo acesso (reenviado pelo organizador)", () => {
  test("pessoa recupera o acesso; o link não funciona duas vezes; o acesso antigo é avisado", async ({ page }) => {
    await abrirDemo(page);
    await serPessoa(page, "organizador");
    await page.locator('[data-acao=reenviar][data-nome="Pedro"]').click();
    await page.locator("[data-resp=sim]").click();
    const link = await page.locator(".copiavel").inputValue();
    expect(link).toMatch(/#\/e\/demo1\/acesso\/[\w-]+$/);
    await page.locator(".janela [data-resp=sim]").click();

    // o celular antigo do Pedro vê o aviso, sem acesso ao grupo
    await serPessoa(page, "pedro");
    await expect(page.getByText(/Seu acesso foi reiniciado/)).toBeVisible();
    await semCampoDeSenha(page);

    // uma conta nova abre o link e recupera o lugar do Pedro
    await serPessoa(page, "visitante");
    await page.goto(link.replace(/^https?:\/\/[^/]+/, ""));
    await expect(page.getByText(/Seu acesso foi reiniciado pelo organizador/)).toBeVisible();
    await expect(page.getByText(/\(você\)/).locator("..")).toContainText("Pedro");

    // o mesmo link não pode ser usado de novo por outra conta
    await serPessoa(page, "organizador");
    await page.goto(link.replace(/^https?:\/\/[^/]+/, ""));
    await expect(page.locator(".toast.erro")).toContainText(/já participa|inválido|já usado/);
  });
});
