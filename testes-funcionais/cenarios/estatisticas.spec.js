// Estatísticas anônimas de desejos: a lista entra por padrão; dá para pedir para não usar.
const { test } = require("@playwright/test");
const { abrirDemo, expect } = require("./ajuda");

test("não há pedido de permissão: a lista entra por padrão e não há campo de sexo", async ({ page }) => {
  await abrirDemo(page);
  const f = page.locator("#fPerfil");
  await expect(f.locator("input[name=contribuir]")).toHaveCount(0);
  await expect(f.locator("[name=sexo]")).toHaveCount(0);
  await expect(f.locator("details.fora-estatistica")).not.toHaveAttribute("open", "");
  await expect(f.locator("input[name=foraEstatistica]")).not.toBeChecked();
  await expect(f.locator("details.fora-estatistica a")).toHaveAttribute("href", "/privacidade#estatisticas");
});

test("'Não usar a minha lista' fica salvo; desmarcar volta a contar", async ({ page }) => {
  await abrirDemo(page);
  const f = page.locator("#fPerfil");
  await f.locator("details.fora-estatistica summary").click();
  await f.locator("input[name=foraEstatistica]").check();
  await f.getByRole("button", { name: "Salvar" }).click();
  await expect(f.getByRole("button", { name: /Salvo/ })).toBeVisible();
  await page.reload();
  await page.locator("#fPerfil details.fora-estatistica summary").click();
  await expect(page.locator("#fPerfil input[name=foraEstatistica]")).toBeChecked();
  await page.locator("#fPerfil input[name=foraEstatistica]").uncheck();
  await page.locator("#fPerfil").getByRole("button", { name: "Salvar" }).click();
  await expect(page.locator("#fPerfil").getByRole("button", { name: /Salvo/ })).toBeVisible();
  await page.reload();
  await expect(page.locator("#fPerfil input[name=foraEstatistica]")).not.toBeChecked();
});

test("painel: sem pessoas suficientes, avisa; com dados, mostra só os totais", async ({ page }) => {
  const abrir = async (q) => {
    await page.goto(`/?demo&admin${q}#/e/demo1`);
    await page.evaluate(() => { localStorage.clear(); localStorage.setItem("dp-tour-off", "1"); });
    await page.reload();
    await page.locator("[data-painel]").click();
  };
  await abrir("");
  await expect(page.locator("#desejos")).toContainText("Ainda sem dados");
  await abrir("&exemplo-desejos");
  const d = page.locator("#desejos");
  await expect(d).toContainText("42");
  await expect(d).toContainText("perfume");
  await expect(d.locator("summary").first()).toContainText("Adulto");
  await expect(d).toContainText("pelo menos 5 pessoas");
});
