// Fluxo real (Firebase Auth + Firestore + regras) nos emuladores, com o app de verdade.
import { chromium } from "playwright";
const BASE = "http://127.0.0.1:5055/?emulador";
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] });
let falhas = 0;
const ok = (c, m) => { console.log((c ? "✔ " : "✘ ") + m); if (!c) falhas++; };
async function pessoa(email, nome) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const pg = await ctx.newPage();
  pg.erros = [];
  pg.on("pageerror", (e) => pg.erros.push(e.message));
  pg.on("console", (m) => m.type() === "error" && pg.erros.push(m.text()));
  await pg.goto(BASE);
  await pg.waitForFunction(() => window.__entrarTeste);
  await pg.evaluate(([e, n]) => window.__entrarTeste(e, n), [email, nome]);
  await pg.waitForTimeout(1500);
  return pg;
}
const textoToast = (pg) => pg.locator(".toast").allInnerTexts().then((x) => x.join(" | "));

const org = await pessoa("lincolncorp@gmail.com", "Éber Lincoln");
await org.getByRole("link", { name: /Criar amigo secreto/ }).click();
await org.getByRole("button", { name: /Criar e convidar/ }).click();
await org.waitForURL(/#\/e\//);
const link = org.url();
await org.getByRole("heading", { name: /Convide a família/ }).waitFor({ timeout: 8000 }).catch(() => {});
ok(await org.getByRole("heading", { name: /Convide a família/ }).isVisible(), "organizador cria o grupo");
await org.getByLabel(/Lista de desejos/).fill("Livro devocional");
await org.getByRole("button", { name: "Salvar" }).click();
await org.waitForTimeout(1000);
ok(/salvas/.test(await textoToast(org)), "salva desejos: " + (await textoToast(org)));

await org.goto(BASE + "#/"); await org.waitForTimeout(2000);
const nGrupos = await org.locator(".grupo").count();
ok(nGrupos === 1, `início mostra o grupo (achou ${nGrupos}) toast: ${await textoToast(org)}`);

// cenário do celular: app aberto de novo já logado (login restaurado + gravação de "último acesso" ao mesmo tempo)
for (let i = 0; i < 3; i++) {
  await org.goto("about:blank"); await org.goto(BASE + "#/");
  await org.locator(".grupo, .cartao h3").first().waitFor({ timeout: 8000 }).catch(() => {});
  await org.waitForTimeout(1500);
  const n = await org.locator(".grupo").count();
  ok(n === 1, `reabrindo já logado (${i + 1}ª vez) mostra o grupo (achou ${n})`);
}

// desejos salvos continuam lá ao reabrir o grupo
await org.goto("about:blank"); await org.goto(link);
await org.getByLabel(/Lista de desejos/).waitFor({ timeout: 8000 }).catch(() => {});
ok((await org.getByLabel(/Lista de desejos/).inputValue().catch(() => "")) === "Livro devocional", "desejos salvos aparecem ao reabrir");

// convidados
const conv = [];
for (const [email, nome] of [["vo@x.com", "Vó Maria"], ["tio@x.com", "Tio João"]]) {
  const p = await pessoa(email, nome);
  await p.goto(link); await p.waitForTimeout(2000);
  await p.getByRole("heading", { name: /Participar/ }).waitFor({ timeout: 8000 }).catch(() => {});
  const ver = await p.getByRole("heading", { name: /Participar/ }).isVisible();
  ok(ver, `${nome} vê convite (toast: ${await textoToast(p)})`);
  if (ver) { await p.getByRole("button", { name: /Entrar no amigo secreto/ }).click(); await p.waitForTimeout(1500); }
  ok(await p.getByRole("heading", { name: /O que você gostaria/ }).isVisible(), `${nome} entrou`);
  conv.push(p);
}
// sorteio
await org.goto(link); await org.waitForTimeout(2000);
await org.getByRole("button", { name: /Sortear agora/ }).click(); await org.locator("[data-resp=sim]").click(); await org.waitForTimeout(2000);
ok(/Sorteio feito/.test(await textoToast(org)), "sorteio: " + (await textoToast(org)));
for (const p of [org, ...conv]) {
  await p.reload(); await p.waitForTimeout(2000);
  await p.getByRole("button", { name: /Toque para ver/ }).click(); await p.waitForTimeout(1500);
  ok(await p.locator(".nome-amigo").isVisible(), "revela: " + (await p.locator(".nome-amigo").innerText().catch(() => "?")) + " " + (await textoToast(p)));
}
// home de novo e excluir
await org.goto(BASE + "#/"); await org.waitForTimeout(2000);
ok(await org.locator(".grupo").count() === 1, "início ainda mostra o grupo após sorteio");
for (const p of [org, ...conv]) ok(p.erros.length === 0, "sem erros no console: " + p.erros.slice(0, 2).join(" ; "));
await b.close();
console.log(falhas ? `FALHAS: ${falhas}` : "TUDO OK");
process.exit(falhas ? 1 : 0);
