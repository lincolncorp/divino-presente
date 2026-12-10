// Permissão para as estatísticas anônimas de desejos (sem campo de sexo).
const { test } = require("@playwright/test");
const { abrirDemo, expect } = require("./ajuda");

test("a permissão vem desmarcada e não há campo de sexo", async ({ page }) => {
  await abrirDemo(page);
  const f = page.locator("#fPerfil");
  await expect(f.locator("input[name=contribuir]")).not.toBeChecked();
  await expect(f.locator("[name=sexo]")).toHaveCount(0);
  await expect(f.locator("label.contribuir")).toContainText("de forma anônima e somada");
  await expect(f.locator("label.contribuir a")).toHaveAttribute("href", "/privacidade#estatisticas");
});

test("marcar a permissão fica salvo; desmarcar também", async ({ page }) => {
  await abrirDemo(page);
  const f = page.locator("#fPerfil");
  await f.locator("input[name=contribuir]").check();
  await f.getByRole("button", { name: "Salvar" }).click();
  await expect(f.getByRole("button", { name: /Salvo/ })).toBeVisible();
  await page.reload();
  await expect(page.locator("#fPerfil input[name=contribuir]")).toBeChecked();
  await page.locator("#fPerfil input[name=contribuir]").uncheck();
  await page.locator("#fPerfil").getByRole("button", { name: "Salvar" }).click();
  await expect(page.locator("#fPerfil").getByRole("button", { name: /Salvo/ })).toBeVisible();
  await page.reload();
  await expect(page.locator("#fPerfil input[name=contribuir]")).not.toBeChecked();
});

test("painel: sem pessoas suficientes, avisa; com dados, mostra só os totais", async ({ page }) => {
  const abrir = async (q) => {
    await page.goto(`/?demo&admin${q}#/e/demo1`);
    await page.evaluate(() => { localStorage.clear(); localStorage.setItem("dp-tour-off", "1"); });
    await page.reload();
    await page.locator("[data-painel]").click();
  };
  await abrir("");
  await expect(page.locator("#desejos")).toContainText("Ainda não há pessoas suficientes");
  await abrir("&exemplo-desejos");
  const d = page.locator("#desejos");
  await expect(d).toContainText("42");
  await expect(d).toContainText("perfume");
  await expect(d.locator("summary").first()).toContainText("Adulto");
  await expect(d).toContainText("pelo menos 5 pessoas");
});
