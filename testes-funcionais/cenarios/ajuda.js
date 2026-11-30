// Atalhos para os cenários: o modo demonstração simula o servidor e várias pessoas.
const { expect } = require("@playwright/test");

const PESSOAS = { organizador: "u1", vo: "u2", tio: "u3", ana: "u4", pedro: "u5", visitante: "u6" };
const NOMES = { u1: "Éber", u2: "Vó Maria", u3: "Tio João", u4: "Ana", u5: "Pedro" };

/** Abre o app em modo demonstração, com estado limpo, já no grupo de exemplo. */
async function abrirDemo(page, rota = "#/e/demo1") {
  const erros = [];
  page.on("pageerror", (e) => erros.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") erros.push(m.text()); });
  await page.goto("/?demo" + rota);
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem("dp-tour-off", "1"); });
  await page.goto("/?demo" + rota);
  await page.reload();
  page.erros = erros;
  return page;
}

async function serPessoa(page, quem) {
  await page.selectOption("#trocaPessoa", PESSOAS[quem]);
  await page.waitForLoadState("networkidle");
}

async function sair(page) {
  await page.click("[data-sair]");
  await expect(page.getByRole("button", { name: /Entrar com Google/ })).toBeVisible();
}

async function sortear(page) {
  await serPessoa(page, "organizador");
  await page.getByRole("button", { name: /Sortear agora/ }).click();
  await page.locator("[data-resp=sim]").click();
  await expect(page.getByRole("button", { name: /Toque para ver quem .+ tirou/ })).toBeVisible();
}

/** Quem a pessoa tirou (revela na tela dela). */
async function quemTirou(page, quem) {
  await serPessoa(page, quem);
  const eu = page.locator(".persona-op", { hasText: "Eu (" });
  if (await eu.count()) await eu.click(); // responsável: volta para a própria visão
  await page.getByRole("button", { name: /Toque para ver quem você tirou/ }).click();
  const nome = (await page.locator(".nome-amigo").innerText()).trim();
  return nome;
}

/** Nenhuma tela pode pedir senha: o acesso é só pela conta Google. */
async function semCampoDeSenha(page) {
  await expect(page.locator('input[type="password"]')).toHaveCount(0);
  await expect(page.getByText(/crie (uma )?senha|criar senha|digite sua senha/i)).toHaveCount(0);
}

module.exports = { abrirDemo, serPessoa, sair, sortear, quemTirou, semCampoDeSenha, PESSOAS, NOMES, expect };
