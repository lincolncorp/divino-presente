// Aviso "Falta fazer o sorteio": aparece no app para o organizador de grupo aberto, sem depender de lembretes.
const { test } = require("@playwright/test");
const { abrirDemo, serPessoa, sortear, expect } = require("./ajuda");

test("organizador vê o aviso no grupo e no início, com o link para reenviar no WhatsApp", async ({ page }) => {
  await abrirDemo(page);
  const aviso = page.locator("[data-falta-sortear]");
  await expect(aviso).toContainText("Falta fazer o sorteio");
  await expect(aviso).toContainText("pessoas já entraram");
  const link = aviso.locator("[data-reenviar]");
  await expect(link).toHaveAttribute("href", /api\.whatsapp\.com\/send\?text=.*sorteio%20ainda%20n%C3%A3o%20foi%20feito/);
  await expect(link).toHaveAttribute("href", /demo1/);
  await page.getByRole("link", { name: /Início/ }).click();
  await expect(page.locator("[data-falta-sortear]")).toContainText("Amigo Secreto da Família 2026");
  await expect(page.locator("[data-falta-sortear]").getByRole("link", { name: /Abrir e sortear/ })).toBeVisible();
});

test("'Lembrar amanhã' esconde o aviso até o dia seguinte", async ({ page }) => {
  await abrirDemo(page);
  await page.locator("[data-acao-falta=depois]").click();
  await expect(page.locator("[data-falta-sortear]")).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("button", { name: /Sortear agora/ })).toBeVisible();
  await expect(page.locator("[data-falta-sortear]")).toHaveCount(0);
});

test("participante não vê o aviso; depois do sorteio ele some para o organizador", async ({ page }) => {
  await abrirDemo(page);
  await serPessoa(page, "vo");
  await expect(page.locator("#estouDentro")).toBeVisible();
  await expect(page.locator("[data-falta-sortear]")).toHaveCount(0);
  await sortear(page);
  await expect(page.locator("[data-falta-sortear]")).toHaveCount(0);
});
