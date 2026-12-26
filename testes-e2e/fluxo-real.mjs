// Fluxo real (Firebase Auth + Firestore + regras) nos emuladores, com o app de verdade.
import { chromium } from "playwright";
const BASE = "http://127.0.0.1:5055/?emulador";
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] });
let falhas = 0;
const ok = (c, m) => { console.log((c ? "✔ " : "✘ ") + m); if (!c) falhas++; };
async function pessoa(email, nome) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(() => { try { localStorage.setItem("dp-tour-off", "1"); } catch {} });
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
await org.getByLabel(/Quem vai participar/).fill("Vó Maria\nNetinha > Vó Maria");
await org.getByRole("button", { name: /Criar e convidar/ }).click();
await org.waitForURL(/#\/e\//);
const link = org.url();
await org.getByRole("heading", { name: /Convide a família/ }).waitFor({ timeout: 8000 }).catch(() => {});
ok(await org.getByRole("heading", { name: /Convide a família/ }).isVisible(), "organizador cria o grupo");
ok((await org.locator(".pessoas").last().innerText()).includes("entra quando Vó Maria abrir o link"), "criança pré-cadastrada espera a Vó (responsável indicado)");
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

// criança sem celular, com o organizador como responsável
await org.locator("#fDep input").fill("Joãozinho");
await org.locator("#fDep button").click();
await org.locator(".persona").waitFor({ timeout: 8000 }).catch(() => {});
ok(await org.locator(".persona-op.ativa").innerText().then((t) => t.includes("Joãozinho")).catch(() => false), "responsável adiciona criança e vê 'Ver como'");
await org.getByLabel(/Lista de desejos/).fill("Bola de futebol");
await org.getByRole("button", { name: "Salvar" }).click(); await org.waitForTimeout(1200);
ok(/Joãozinho/.test(await textoToast(org)), "salva desejos da criança: " + (await textoToast(org)));
await org.locator(".persona-op", { hasText: "Eu (" }).click(); await org.waitForTimeout(1500);
ok((await org.getByLabel(/Lista de desejos/).inputValue()) === "Livro devocional", "desejos do responsável continuam separados");

// convidados
const conv = [];
// Vó acha o nome na lista; Tio não está na lista e entra informando o nome
{
  const p = await pessoa("vo@x.com", "Maria da Silva");
  await p.goto(link); await p.reload();
  await p.getByRole("heading", { name: /Ache seu nome/ }).waitFor({ timeout: 8000 }).catch(() => {});
  ok(await p.getByRole("button", { name: /Sou eu: Vó Maria/ }).isVisible(), "Vó vê 'Sou eu: Vó Maria'");
  ok(await p.locator('input[type="password"]').count() === 0, "nenhum campo de senha");
  ok(await p.getByRole("button", { name: /Sou eu: Netinha/ }).count() === 0, "criança não aparece para 'Sou eu'");
  await p.getByRole("button", { name: /Sou eu: Vó Maria/ }).click(); await p.locator("[data-resp=sim]").click(); await p.waitForTimeout(2000);
  ok(/Você e Netinha entraram no sorteio/.test(await p.locator(".boas-vindas").innerText().catch(() => "")), "Vó vê 'Você e Netinha entraram no sorteio'");
  await p.locator(".boas-vindas [data-resp=sim]").click(); await p.waitForTimeout(800);
  ok(await p.locator("#estouDentro").isVisible(), "Vó vê o cartão 'Você está participando'");
  ok(await p.locator(".persona-op", { hasText: "Netinha" }).isVisible(), "Vó assumiu a Netinha (Ver como) no banco real");
  ok((await p.locator(".pessoas").last().innerText()).includes("Netinha (responsável: Vó Maria)"), "lista: 'Netinha (responsável: Vó Maria)'");
  ok(await p.getByRole("heading", { name: /O que você gostaria/ }).isVisible(), "Vó se vinculou ao próprio nome (" + (await textoToast(p)) + ")");
  conv.push(p);
}
{
  const p = await pessoa("tio@x.com", "João Pereira");
  await p.goto(link); await p.reload();
  await p.getByRole("heading", { name: /Participar|Não achou/ }).waitFor({ timeout: 8000 }).catch(() => {});
  const ver = await p.getByRole("button", { name: /Entrar no amigo secreto|Entrar com este nome/ }).isVisible();
  ok(ver, "Tio João vê como entrar (lista vazia → formulário)");
  await p.getByLabel(/Seu nome/).fill("Tio João");
  await p.getByRole("button", { name: /Entrar no amigo secreto|Entrar com este nome/ }).click(); await p.waitForTimeout(1500);
  ok(/Você entrou no sorteio/.test(await p.locator(".boas-vindas").innerText().catch(() => "")), "Tio vê 'Você entrou no sorteio'");
  await p.locator(".boas-vindas [data-resp=sim]").click(); await p.waitForTimeout(800);
  ok(await p.getByRole("heading", { name: /O que você gostaria/ }).isVisible(), "Tio João entrou");
  conv.push(p);
}
ok((await conv[0].locator(".pessoas").last().innerText()).includes("Joãozinho (responsável: Éber"), "lista mostra 'Joãozinho (responsável: Éber…)'");

// sorteio
await org.goto(link); await org.reload(); await org.waitForTimeout(2500);
const listaOrg = await org.locator(".pessoas").last().innerText();
ok(listaOrg.includes("vo@x.com") && listaOrg.includes("tio@x.com"), "organizador vê o e-mail de quem entrou");
ok(!(await conv[1].locator(".pessoas").last().innerText()).includes("@"), "participante comum não vê e-mails");
await org.getByRole("button", { name: /Sortear agora/ }).click(); await org.locator("[data-resp=sim]").click(); await org.waitForTimeout(2000);
ok(/Sorteio feito/.test(await textoToast(org)), "sorteio: " + (await textoToast(org)));
await conv[1].waitForTimeout(6000);
ok(await conv[1].getByRole("button", { name: /Toque para ver/ }).isVisible().catch(() => false), "sem recarregar: a tela do participante mostra o sorteio sozinha");
for (const p of [org, ...conv]) {
  await p.reload(); await p.waitForTimeout(2000);
  await p.getByRole("button", { name: /Toque para ver/ }).click(); await p.waitForTimeout(1500);
  ok(await p.locator(".nome-amigo").isVisible(), "revela: " + (await p.locator(".nome-amigo").innerText().catch(() => "?")) + " " + (await textoToast(p)));
}
// a criança nunca tira o responsável (sorteio + 6 refeitos, no Firebase real)
let viuResponsavel = false;
for (let i = 0; i < 7; i++) {
  if (i > 0) {
    await org.locator(".persona-op", { hasText: "Eu (" }).click(); await org.waitForTimeout(1000);
    await org.getByRole("button", { name: /Refazer sorteio/ }).click(); await org.locator("[data-resp=sim]").click(); await org.waitForTimeout(2000);
  }
  await org.locator(".persona-op", { hasText: "Joãozinho" }).click(); await org.waitForTimeout(1500);
  await org.getByRole("button", { name: /Toque para ver quem Joãozinho tirou/ }).click(); await org.waitForTimeout(1500);
  const nome = await org.locator(".nome-amigo").innerText().catch(() => "?");
  if (nome.trim() === "Éber" || nome === "?") viuResponsavel = true;
}
ok(!viuResponsavel, "criança nunca tirou o responsável em 7 sorteios reais");

// correio secreto no banco real: aviso de mensagem nova e "✓✓ Lida" para quem enviou
{
  await org.locator(".persona-op", { hasText: "Eu (" }).click(); await org.waitForTimeout(1500);
  await org.getByRole("button", { name: /Toque para ver/ }).click().catch(() => {}); await org.waitForTimeout(1500);
  const amigo = (await org.locator(".nome-amigo").innerText().catch(() => "?")).trim();
  await org.locator("#fMsg input").fill("Qual seu tamanho?"); await org.locator("#fMsg button").click(); await org.waitForTimeout(1500);
  ok((await org.locator(".msg.minha .lida").innerText().catch(() => "")).includes("Enviada"), "correio: mensagem aparece como enviada");
  const alvo = { "Vó Maria": [conv[0], "Eu ("], "Netinha": [conv[0], "Netinha"], "Tio João": [conv[1], "Eu ("], "Joãozinho": [org, "Joãozinho"] }[amigo];
  ok(!!alvo, "correio: amigo do organizador é " + amigo);
  if (alvo) {
    const [pg, op] = alvo;
    await pg.reload(); await pg.waitForTimeout(2000);
    if (await pg.locator(".persona-op").count()) { await pg.locator(".persona-op", { hasText: op }).click(); await pg.waitForTimeout(2000); }
    const aviso = await pg.locator(".aviso-correio").innerText().catch(() => "");
    ok(/1 mensagem nova/.test(aviso) && !/Éber/.test(aviso), "correio: quem recebeu vê o aviso sem saber quem mandou (" + aviso.replace(/\s+/g, " ").slice(0, 80) + ")");
    await pg.locator(".aviso-correio").getByRole("button", { name: "Ler agora" }).click().catch(() => {}); await pg.waitForTimeout(2000);
    ok((await pg.locator("#msgs").innerText().catch(() => "")).includes("tamanho"), "correio: 'Ler agora' abre a mensagem");
    ok(await pg.locator(".aviso-correio").count() === 0, "correio: aviso some depois de ler");
    ok(!pg.erros.some((e) => /permission|insufficient/i.test(e)), "correio: marcar como lida sem erro de permissão " + pg.erros.join(" | ").slice(0, 120));
    await org.reload(); await org.waitForTimeout(2000);
    await org.locator(".persona-op", { hasText: "Eu (" }).click().catch(() => {}); await org.waitForTimeout(2000);
    ok((await org.locator(".msg.minha .lida").innerText().catch(() => "")).includes("Lida"), "correio: quem enviou vê ✓✓ Lida");
  }
}

// home de novo e excluir
await org.goto(BASE + "#/"); await org.waitForTimeout(2000);
ok(await org.locator(".grupo").count() === 1, "início ainda mostra o grupo após sorteio");
// ===== ISOLAMENTO: segundo grupo do mesmo organizador =====
await org.goto(BASE + "#/"); await org.waitForTimeout(1500);
await org.getByRole("link", { name: /Criar outro amigo secreto/ }).click();
await org.getByLabel(/Nome do amigo secreto/).fill("Amigo Secreto do Trabalho");
await org.getByRole("button", { name: /Criar e convidar/ }).click();
await org.waitForURL(/#\/e\//); await org.waitForTimeout(1500);
const linkB = org.url();
ok(linkB !== link, "[isolamento] segundo grupo tem link próprio");
await org.getByLabel(/Lista de desejos/).fill("Caneca do trabalho");
await org.getByRole("button", { name: "Salvar" }).click(); await org.waitForTimeout(1200);
const colegas = [];
for (const [email, nome] of [["c1@x.com", "Colega Ana"], ["c2@x.com", "Colega Beto"]]) {
  const p = await pessoa(email, nome);
  await p.goto(linkB); await p.reload(); await p.waitForTimeout(2000);
  await p.getByLabel(/Seu nome/).fill(nome);
  await p.getByRole("button", { name: /Entrar/ }).click(); await p.waitForTimeout(1500);
  await p.locator(".boas-vindas [data-resp=sim]").click(); await p.waitForTimeout(500);
  colegas.push(p);
}
await org.goto(linkB); await org.reload(); await org.waitForTimeout(2500);
const listaB = await org.locator(".pessoas").last().innerText();
ok(listaB.includes("Colega Ana") && !listaB.includes("Vó Maria") && !listaB.includes("Joãozinho"), "[isolamento] lista do grupo B só tem gente do B");
ok(await org.locator(".persona").count() === 0, "[isolamento] criança do grupo A não aparece no B");
await org.getByRole("button", { name: /Sortear agora/ }).click(); await org.locator("[data-resp=sim]").click(); await org.waitForTimeout(2000);
for (const p of [org, ...colegas]) {
  await p.reload(); await p.waitForTimeout(2000);
  await p.getByRole("button", { name: /Toque para ver/ }).click(); await p.waitForTimeout(1500);
  const n = (await p.locator(".nome-amigo").innerText().catch(() => "?")).trim();
  ok(["Éber", "Colega Ana", "Colega Beto"].includes(n), `[isolamento] sorteio do B só com gente do B (tirou ${n})`);
}
await org.goto(link); await org.reload(); await org.waitForTimeout(2500);
await org.locator(".persona-op", { hasText: "Eu (" }).click().catch(() => {}); await org.waitForTimeout(1200);
ok((await org.getByLabel(/Lista de desejos/).inputValue()) === "Livro devocional", "[isolamento] desejos do grupo A intactos");
ok(!(await org.locator(".pessoas").last().innerText().catch(() => "")).includes("Colega"), "[isolamento] lista do grupo A sem gente do B");
const viaA = await colegas[0].evaluate(async (l) => { location.href = l; return true; }, link);
await colegas[0].waitForTimeout(2500);
{
  const txt = await colegas[0].locator("#app").innerText().catch(() => "");
  const vazou = ["Vó Maria", "Tio João", "Joãozinho", "Livro devocional", "Bola de futebol"].filter((x) => txt.includes(x));
  ok(vazou.length === 0 && /já foi feito/.test(txt), "[isolamento] colega do B abrindo link do A não vê nada do A" + (vazou.length ? " — VAZOU: " + vazou.join(", ") : "") + " | tela: " + txt.replace(/\s+/g, " ").slice(0, 140));
}
await org.goto(BASE + "#/"); await org.waitForTimeout(2000);
ok(await org.locator(".grupo").count() === 2, "[isolamento] início mostra os 2 grupos separados");

for (const p of [org, ...conv]) ok(p.erros.length === 0, "sem erros no console: " + p.erros.slice(0, 2).join(" ; "));
await b.close();
console.log(falhas ? `FALHAS: ${falhas}` : "TUDO OK");
process.exit(falhas ? 1 : 0);
