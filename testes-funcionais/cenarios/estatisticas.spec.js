// Estatísticas anônimas de desejos: a lista entra por padrão; dá para pedir para não usar.
const { test } = require("@playwright/test");
const { abrirDemo, expect } = require("./ajuda");

test("o formulário não tem caixinha de permissão nem campo de sexo", async ({ page }) => {
  await abrirDemo(page);
  const f = page.locator("#fPerfil");
  await expect(f.locator("input[type=checkbox]")).toHaveCount(0);
  await expect(f.locator("[name=sexo], [name=contribuir], [name=foraEstatistica], details")).toHaveCount(0);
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

test("painel: uso do app mostra quem abriu em 24h, 7 e 30 dias e o histórico", async ({ page }) => {
  const abrir = async (q) => {
    await page.goto(`/?demo&admin${q}#/e/demo1`);
    await page.evaluate(() => { localStorage.clear(); localStorage.setItem("dp-tour-off", "1"); });
    await page.reload();
    await page.locator("[data-painel]").click();
  };
  await abrir("");
  await expect(page.locator("#uso")).toContainText("Ainda sem dados");
  await abrir("&exemplo-uso");
  const u = page.locator("#uso");
  await expect(u.locator(".painel-num", { hasText: "abriram nas últimas 24 horas" })).toBeVisible();
  await expect(u.locator(".painel-num", { hasText: "voltaram nos últimos 7 dias" })).toContainText("165");
  await expect(u.locator(".uso-barras li")).toHaveCount(14);
  await expect(u).not.toContainText("@");
});
