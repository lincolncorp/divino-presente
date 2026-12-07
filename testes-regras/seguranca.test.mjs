import { initializeTestEnvironment, assertSucceeds, assertFails } from "@firebase/rules-unit-testing";
import { readFileSync } from "fs";
const env = await initializeTestEnvironment({ projectId: "demo-dp", firestore: { rules: readFileSync("firestore.rules", "utf8"), host: "127.0.0.1", port: 8089 } });
const db = (u) => env.authenticatedContext(u).firestore();
const E = "ev1"; let ok = 0, falhas = [];
async function t(nome, p) { try { await p; ok++; } catch (e) { falhas.push(nome + ": " + e.message.split("\n")[0]); } }
const ev = (d) => d.collection("eventos").doc(E);
const s = (d, c, id) => ev(d).collection(c).doc(id);

// criar evento + organizador participante (lote)
{ const d = db("org"); const b = d.batch();
  b.set(ev(d), { nome: "Natal", valor: "", dataRevelacao: "2026-12-24", organizadorUid: "org", status: "aberto", rodada: 0 });
  b.set(s(d, "participantes", "org"), { nome: "Éber", entrouEm: 1 });
  await t("criar evento", assertSucceeds(b.commit())); }
await t("criar evento em nome de outro", assertFails(db("x").collection("eventos").doc("ev2").set({ nome: "a", valor: "", dataRevelacao: "2026-12-24", organizadorUid: "org", status: "aberto", rodada: 0 })));
for (const u of ["a", "b", "c"]) await t("entrar " + u, assertSucceeds(s(db(u), "participantes", u).set({ nome: u, entrouEm: 2 })));
await t("entrar em nome de outro", assertFails(s(db("a"), "participantes", "zz").set({ nome: "z", entrouEm: 2 })));
await t("não-membro lista participantes", assertFails(ev(db("estranho")).collection("participantes").get()));
await t("convidado novo consulta a própria ficha (ainda não existe)", assertSucceeds(s(db("novo"), "participantes", "novo").get()));
await t("convidado novo lê ficha de outro", assertFails(s(db("novo"), "participantes", "a").get()));
await t("convidado novo lê o evento", assertSucceeds(ev(db("novo")).get()));
await t("membro lista participantes", assertSucceeds(ev(db("a")).collection("participantes").get()));
await t("participante cria par", assertFails(s(db("a"), "pares", "a").set({ recebe: "b" })));
await t("organizador grava par sem avançar rodada", assertFails(s(db("org"), "pares", "a").set({ recebe: "b" })));
await t("participante muda status", assertFails(ev(db("a")).update({ status: "sorteado", rodada: 1 })));

// sorteio: org->a->b->c->org
const pares1 = { org: "a", a: "b", b: "c", c: "org" };
{ const d = db("org"); const b = d.batch();
  for (const [q, r] of Object.entries(pares1)) b.set(s(d, "pares", q), { recebe: r });
  b.update(ev(d), { status: "sorteado", sorteadoEm: 3, rodada: 1 });
  await t("sortear", assertSucceeds(b.commit())); }
await t("organizador lê par de outro", assertFails(s(db("org"), "pares", "a").get()));
await t("organizador lista pares", assertFails(ev(db("org")).collection("pares").get()));
await t("a lê o próprio par", assertSucceeds(s(db("a"), "pares", "a").get()));
await t("a lê par de b", assertFails(s(db("a"), "pares", "b").get()));
await t("entrar depois do sorteio", assertFails(s(db("d"), "participantes", "d").set({ nome: "d", entrouEm: 4 })));

// perfis
await t("b salva perfil", assertSucceeds(s(db("b"), "perfis", "b").set({ desejos: "livro", oracao: "", faixa: "adulto", tamanhos: "", evitar: "" })));
await t("b salva roupa e calçado", assertSucceeds(s(db("b"), "perfis", "b").set({ desejos: "livro", oracao: "", faixa: "adulto", roupa: "GG", calcado: "38", tamanhos: "", evitar: "" })));
await t("campo estranho no perfil", assertFails(s(db("b"), "perfis", "b").set({ desejos: "x", oracao: "", faixa: "", roupa: "G", calcado: "38", tamanhos: "", evitar: "", cpf: "123" })));
await t("a (tirou b) lê perfil de b", assertSucceeds(s(db("a"), "perfis", "b").get()));
await t("c lê perfil de b", assertFails(s(db("c"), "perfis", "b").get()));
await t("org lê perfil de b", assertFails(s(db("org"), "perfis", "b").get()));
await t("a escreve perfil de b", assertFails(s(db("a"), "perfis", "b").set({ desejos: "x", oracao: "", faixa: "", tamanhos: "", evitar: "" })));

// correio secreto (conversa do alvo b; a é quem tirou b)
const arr = (v) => ({ mensagens: v });
await t("a pergunta para b", assertSucceeds(s(db("a"), "conversas", "b").set(arr([{ de: "quemTirou", texto: "tamanho?", em: 1 }]))));
await t("b responde", assertSucceeds(s(db("b"), "conversas", "b").set(arr([{ de: "quemTirou", texto: "tamanho?", em: 1 }, { de: "amigo", texto: "M", em: 2 }]))));
await t("b finge ser quem tirou", assertFails(s(db("b"), "conversas", "b").set(arr([{ de: "quemTirou", texto: "tamanho?", em: 1 }, { de: "amigo", texto: "M", em: 2 }, { de: "quemTirou", texto: "x", em: 3 }]))));
await t("b apaga histórico", assertFails(s(db("b"), "conversas", "b").set(arr([{ de: "amigo", texto: "oi", em: 5 }]))));
await t("c lê conversa de b", assertFails(s(db("c"), "conversas", "b").get()));
await t("org lê conversa de b", assertFails(s(db("org"), "conversas", "b").get()));
await t("c escreve na conversa de b", assertFails(s(db("c"), "conversas", "b").set(arr([{ de: "quemTirou", texto: "tamanho?", em: 1 }, { de: "amigo", texto: "M", em: 2 }, { de: "quemTirou", texto: "oi", em: 6 }]))));
await t("b lê própria conversa", assertSucceeds(s(db("b"), "conversas", "b").get()));

// compras
await t("a marca compra", assertSucceeds(s(db("a"), "compras", "a").set({ comprou: true })));
await t("org vê compras", assertSucceeds(ev(db("org")).collection("compras").get()));
await t("b vê compra de a", assertFails(s(db("b"), "compras", "a").get()));

// refazer sorteio
const pares2 = { org: "b", b: "a", a: "c", c: "org" };
{ const d = db("a"); const b = d.batch();
  for (const [q, r] of Object.entries(pares2)) b.set(s(d, "pares", q), { recebe: r });
  b.update(ev(d), { sorteadoEm: 9, rodada: 2 });
  await t("participante refaz sorteio", assertFails(b.commit())); }
{ const d = db("org"); const b = d.batch();
  for (const [q, r] of Object.entries(pares2)) b.set(s(d, "pares", q), { recebe: r });
  b.update(ev(d), { sorteadoEm: 9, rodada: 2 });
  await t("organizador refaz sorteio", assertSucceeds(b.commit())); }
await t("org apaga conversa ao refazer", assertSucceeds(s(db("org"), "conversas", "b").delete()));
await t("org apaga compra ao refazer", assertSucceeds(s(db("org"), "compras", "a").delete()));
await t("a (agora tira c) lê perfil de b", assertFails(s(db("a"), "perfis", "b").get()));
await t("b (agora tira a) lê par novo", assertSucceeds(s(db("b"), "pares", "b").get()));

// usuarios (e-mail privado)
const dbm = (u, email) => env.authenticatedContext(u, { email }).firestore();
await t("salva o próprio e-mail", assertSucceeds(dbm("a", "a@x.com").collection("usuarios").doc("a").set({ email: "a@x.com", nome: "A" }, { merge: true })));
await t("e-mail falso", assertFails(dbm("a", "a@x.com").collection("usuarios").doc("a").set({ email: "outro@x.com" }, { merge: true })));
await t("lê o próprio", assertSucceeds(dbm("a", "a@x.com").collection("usuarios").doc("a").get()));
await t("lê e-mail de outro", assertFails(dbm("b", "b@x.com").collection("usuarios").doc("a").get()));
await t("org lê e-mail de outro", assertFails(dbm("org", "o@x.com").collection("usuarios").doc("a").get()));
// sair e excluir grupo
{ const d = db("org2"); const b = d.batch(); const e2 = d.collection("eventos").doc("ev2");
  b.set(e2, { nome: "G2", valor: "", dataRevelacao: "2026-12-24", organizadorUid: "org2", status: "aberto", rodada: 0 });
  b.set(e2.collection("participantes").doc("org2"), { nome: "O", entrouEm: 1 }); await b.commit(); }
const ev2 = (u) => db(u).collection("eventos").doc("ev2");
await t("x entra no ev2", assertSucceeds(ev2("x").collection("participantes").doc("x").set({ nome: "x", entrouEm: 2 })));
await t("x sai do ev2 antes do sorteio", assertSucceeds(ev2("x").collection("participantes").doc("x").delete()));
await t("y tira outra pessoa do grupo", assertFails(ev2("y").collection("participantes").doc("org2").delete()));
await t("organizador não sai (só exclui)", assertFails(ev2("org2").collection("participantes").doc("org2").delete()));
await t("participante exclui o grupo", assertFails(ev2("x").update({ status: "cancelado", canceladoEm: 1 })));
await t("organizador exclui o grupo", assertSucceeds(ev2("org2").update({ status: "cancelado", canceladoEm: 1 })));
await t("entrar em grupo excluído", assertFails(ev2("z").collection("participantes").doc("z").set({ nome: "z", entrouEm: 3 })));
await t("reabrir grupo excluído", assertFails(ev2("org2").update({ status: "aberto" })));
// ===== dependentes (crianças / sem celular) =====
{ const d = db("o3"); const b = d.batch(); const e3 = d.collection("eventos").doc("ev3");
  b.set(e3, { nome: "G3", valor: "", dataRevelacao: "2026-12-24", organizadorUid: "o3", status: "aberto", rodada: 0 });
  b.set(e3.collection("participantes").doc("o3"), { nome: "O", entrouEm: 1 }); await b.commit(); }
const e3 = (u) => db(u).collection("eventos").doc("ev3");
const p3 = (u, id) => e3(u).collection("participantes").doc(id);
for (const u of ["r", "x", "y"]) await t("entra no ev3: " + u, assertSucceeds(p3(u, u).set({ nome: u, entrouEm: 2 })));
async function addDep(u, depId, resp = u, lista = [depId]) {
  const d = db(u); const b = d.batch(); const ev = d.collection("eventos").doc("ev3");
  b.update(ev.collection("participantes").doc(u), { dependentes: lista });
  b.set(ev.collection("participantes").doc(depId), { nome: "Criança", entrouEm: 3, responsavelUid: resp });
  return b.commit();
}
await t("r adiciona dependente", assertSucceeds(addDep("r", "dep_crianca1")));
await t("x cria dependente em nome de r", assertFails(p3("x", "dep_falso01").set({ nome: "z", entrouEm: 3, responsavelUid: "r" })));
await t("x cria dependente sem atualizar a lista", assertFails(p3("x", "dep_falso02").set({ nome: "z", entrouEm: 3, responsavelUid: "x" })));
await t("x 'sequestra' o dependente de r pela lista", assertFails(p3("x", "x").update({ dependentes: ["dep_crianca1"] })));
await t("não-membro adiciona dependente", assertFails(addDep("nm", "dep_falso03")));
await t("id de dependente inválido", assertFails(addDep("r", "crianca2", "r", ["dep_crianca1", "crianca2"])));
await t("mais de 4 dependentes", assertFails(p3("r", "r").update({ dependentes: ["dep_aaaaaa1", "dep_aaaaaa2", "dep_aaaaaa3", "dep_aaaaaa4", "dep_aaaaaa5"] })));
await t("r adiciona 2º dependente", assertSucceeds(addDep("r", "dep_crianca2", "r", ["dep_crianca1", "dep_crianca2"])));
{ const d = db("r"); const b = d.batch(); const ev = d.collection("eventos").doc("ev3");
  b.delete(ev.collection("participantes").doc("dep_crianca2")); b.update(ev.collection("participantes").doc("r"), { dependentes: ["dep_crianca1"] });
  await t("r remove o 2º dependente antes do sorteio", assertSucceeds(b.commit())); }
await t("x remove dependente de r", assertFails(p3("x", "dep_crianca1").delete()));
await t("r troca o vínculo do dependente", assertFails(p3("r", "dep_crianca1").update({ responsavelUid: "x" })));
await t("r renomeia o dependente", assertSucceeds(p3("r", "dep_crianca1").update({ nome: "Joãozinho" })));
const perf = { desejos: "bola", oracao: "", faixa: "crianca", roupa: "Infantil 8", calcado: "30", tamanhos: "", evitar: "" };
await t("r salva desejos do dependente", assertSucceeds(e3("r").collection("perfis").doc("dep_crianca1").set(perf)));
await t("x salva desejos do dependente de r", assertFails(e3("x").collection("perfis").doc("dep_crianca1").set(perf)));
await t("x salva perfil", assertSucceeds(e3("x").collection("perfis").doc("x").set({ ...perf, desejos: "livro", faixa: "adulto" })));
// sorteio: dep→x, x→y, y→r, r→o3, o3→dep
const pares3 = { dep_crianca1: "x", x: "y", y: "r", r: "o3", o3: "dep_crianca1" };
{ const d = db("o3"); const b = d.batch(); const ev = d.collection("eventos").doc("ev3");
  for (const [q, rr] of Object.entries(pares3)) b.set(ev.collection("pares").doc(q), { recebe: rr });
  b.update(ev, { status: "sorteado", sorteadoEm: 5, rodada: 1 }); await t("sorteio com dependente", assertSucceeds(b.commit())); }
await t("r vê quem o dependente tirou", assertSucceeds(e3("r").collection("pares").doc("dep_crianca1").get()));
await t("x vê quem o dependente de r tirou", assertFails(e3("x").collection("pares").doc("dep_crianca1").get()));
await t("organizador vê par do dependente", assertFails(e3("o3").collection("pares").doc("dep_crianca1").get()));
await t("r lê perfil de x (o dependente tirou x)", assertSucceeds(e3("r").collection("perfis").doc("x").get()));
await t("y lê perfil de x (não tirou)", assertFails(e3("y").collection("perfis").doc("x").get()));
await t("o3 lê perfil do dependente (tirou ele)", assertSucceeds(e3("o3").collection("perfis").doc("dep_crianca1").get()));
await t("y lê perfil do dependente", assertFails(e3("y").collection("perfis").doc("dep_crianca1").get()));
const cv = (u, alvo) => e3(u).collection("conversas").doc(alvo);
await t("r pergunta a x pelo dependente", assertSucceeds(cv("r", "x").set({ mensagens: [{ de: "quemTirou", texto: "tamanho?", em: 1 }] })));
await t("x responde", assertSucceeds(cv("x", "x").set({ mensagens: [{ de: "quemTirou", texto: "tamanho?", em: 1 }, { de: "amigo", texto: "M", em: 2 }] })));
await t("o3 pergunta ao dependente", assertSucceeds(cv("o3", "dep_crianca1").set({ mensagens: [{ de: "quemTirou", texto: "cor?", em: 3 }] })));
await t("r responde pelo dependente", assertSucceeds(cv("r", "dep_crianca1").set({ mensagens: [{ de: "quemTirou", texto: "cor?", em: 3 }, { de: "amigo", texto: "azul", em: 4 }] })));
await t("y lê conversa do dependente", assertFails(cv("y", "dep_crianca1").get()));
await t("r marca compra do dependente", assertSucceeds(e3("r").collection("compras").doc("dep_crianca1").set({ comprou: true })));
await t("x marca compra do dependente", assertFails(e3("x").collection("compras").doc("dep_crianca1").set({ comprou: true })));
await t("r remove dependente depois do sorteio", assertFails(p3("r", "dep_crianca1").delete()));
// ===== lista pré-cadastrada (vagas) =====
{ const d = db("o4"); const b = d.batch(); const e4 = d.collection("eventos").doc("ev4");
  b.set(e4, { nome: "G4", valor: "", dataRevelacao: "2026-12-24", organizadorUid: "o4", status: "aberto", rodada: 0 });
  b.set(e4.collection("participantes").doc("o4"), { nome: "Org", entrouEm: 1 }); await b.commit(); }
const e4 = (u) => db(u).collection("eventos").doc("ev4");
const p4 = (u, id) => e4(u).collection("participantes").doc(id);
await t("organizador pré-cadastra Tio João", assertSucceeds(p4("o4", "vaga_tiojoao1").set({ nome: "Tio João", entrouEm: 2, vaga: true })));
await t("organizador pré-cadastra Vó", assertSucceeds(p4("o4", "vaga_vomaria1").set({ nome: "Vó Maria", entrouEm: 2, vaga: true })));
await t("não-organizador cria vaga", assertFails(p4("zz", "vaga_falsa001").set({ nome: "x", entrouEm: 2, vaga: true })));
await t("quem tem o link lista as vagas", assertSucceeds(e4("tio").collection("participantes").where("vaga", "==", true).get()));
await t("quem tem o link não lista todos", assertFails(e4("tio").collection("participantes").get()));
await t("quem tem o link lê ficha de membro", assertFails(p4("tio", "o4").get()));
async function vincular(u, vaga, nome) {
  const d = db(u); const b = d.batch(); const ev = d.collection("eventos").doc("ev4");
  b.set(ev.collection("participantes").doc(u), { nome, entrouEm: 3, deVaga: vaga });
  b.delete(ev.collection("participantes").doc(vaga)); return b.commit();
}
await t("vincular sem apagar a vaga", assertFails(p4("tio", "tio").set({ nome: "Tio João", entrouEm: 3, deVaga: "vaga_tiojoao1" })));
await t("apagar vaga sem se vincular", assertFails(p4("tio", "vaga_tiojoao1").delete()));
await t("tio se vincula ao próprio nome", assertSucceeds(vincular("tio", "vaga_tiojoao1", "Tio João")));
await t("outro tenta a mesma vaga (já usada)", assertFails(vincular("intruso", "vaga_tiojoao1", "Tio João")));
await t("tio vira membro e lista todos", assertSucceeds(e4("tio").collection("participantes").get()));
await t("vincular a algo que não é vaga", assertFails(vincular("ana", "o4", "Org")));
const ctt = (u, id) => e4(u).collection("contatos").doc(id);
const dbm4 = (u, email) => env.authenticatedContext(u, { email }).firestore().collection("eventos").doc("ev4").collection("contatos");
await t("tio grava o próprio e-mail", assertSucceeds(dbm4("tio", "tio@x.com").doc("tio").set({ email: "tio@x.com", nome: "Tio João" })));
await t("e-mail falso nos contatos", assertFails(dbm4("tio", "tio@x.com").doc("tio").set({ email: "outro@x.com", nome: "Tio João" })));
await t("organizador lê e-mail do tio", assertSucceeds(ctt("o4", "tio").get()));
await t("outro participante lê e-mail do tio", assertFails(ctt("ana", "tio").get()));
await t("organizador remove a vaga não usada", assertSucceeds(p4("o4", "vaga_vomaria1").delete()));
await t("organizador desfaz vínculo errado (remove tio)", assertSucceeds(p4("o4", "tio").delete()));
await t("participante remove outro", assertFails(p4("ana", "o4").delete()));
// ===== ISOLAMENTO ENTRE GRUPOS (regra fundamental) =====
// "a" participa do ev1; "r" é responsável no ev3; "o3"/"o4" organizam ev3/ev4; "tio" estava no ev4.
const docEv = (u, e) => db(u).collection("eventos").doc(e);
await t("[isolamento] membro do ev1 não lista participantes do ev3", assertFails(docEv("a", "ev3").collection("participantes").get()));
await t("[isolamento] membro do ev1 não lê ficha no ev3", assertFails(docEv("a", "ev3").collection("participantes").doc("r").get()));
await t("[isolamento] membro do ev3 não lê pares do ev1", assertFails(docEv("r", "ev1").collection("pares").doc("r").get()));
await t("[isolamento] membro do ev3 não lê perfis do ev1", assertFails(docEv("x", "ev1").collection("perfis").doc("b").get()));
await t("[isolamento] organizador do ev3 não grava pares no ev1", assertFails(docEv("o3", "ev1").collection("pares").doc("a").set({ recebe: "b" })));
await t("[isolamento] organizador do ev3 não sorteia o ev1", assertFails(docEv("o3", "ev1").update({ status: "sorteado", rodada: 9 })));
await t("[isolamento] organizador do ev3 não cria vaga no ev1", assertFails(docEv("o3", "ev1").collection("participantes").doc("vaga_intrusa1").set({ nome: "x", entrouEm: 1, vaga: true })));
await t("[isolamento] responsável no ev3 não age pelo dependente no ev1", assertFails(docEv("r", "ev1").collection("perfis").doc("dep_crianca1").set({ desejos: "x", oracao: "", faixa: "", roupa: "", calcado: "", tamanhos: "", evitar: "" })));
await t("[isolamento] responsável no ev3 não lê par do dependente no ev1", assertFails(docEv("r", "ev1").collection("pares").doc("dep_crianca1").get()));
await t("[isolamento] dependente do ev3 não vira membro do ev1", assertFails(docEv("r", "ev1").collection("participantes").doc("dep_crianca1").set({ nome: "x", entrouEm: 1, responsavelUid: "r" })));
await t("[isolamento] correio do ev3 não é lido do ev1", assertFails(docEv("r", "ev1").collection("conversas").doc("x").get()));
await t("[isolamento] organizador do ev4 não lê e-mails do ev3", assertFails(docEv("o4", "ev3").collection("contatos").doc("r").get()));
await t("[isolamento] vincular-se a vaga de outro grupo", assertFails((async () => {
  const d = db("y"); const b = d.batch();
  b.set(d.collection("eventos").doc("ev1").collection("participantes").doc("y"), { nome: "y", entrouEm: 1, deVaga: "vaga_tiojoao1" });
  return b.commit(); })()));
// ===== criança pré-cadastrada pelo organizador com responsável indicado =====
{ const d = db("o5"); const b = d.batch(); const e5 = d.collection("eventos").doc("ev5");
  b.set(e5, { nome: "G5", valor: "", dataRevelacao: "2026-12-24", organizadorUid: "o5", status: "aberto", rodada: 0 });
  b.set(e5.collection("participantes").doc("o5"), { nome: "Org", entrouEm: 1 }); await b.commit(); }
const e5 = (u) => db(u).collection("eventos").doc("ev5");
const p5 = (u, id) => e5(u).collection("participantes").doc(id);
await t("organizador cria vaga da mãe", assertSucceeds(p5("o5", "vaga_mae00001").set({ nome: "Mãe", entrouEm: 2, vaga: true })));
await t("organizador cria criança com responsável = vaga da mãe", assertSucceeds(p5("o5", "vaga_filho0001").set({ nome: "Filho", entrouEm: 3, vaga: true, responsavel: "vaga_mae00001" })));
await t("organizador cria criança ligada a ele mesmo", assertSucceeds(p5("o5", "vaga_bebe00001").set({ nome: "Bebê", entrouEm: 3, vaga: true, responsavel: "o5" })));
await t("responsável inexistente", assertFails(p5("o5", "vaga_x00000001").set({ nome: "X", entrouEm: 3, vaga: true, responsavel: "ninguem" })));
await t("criança como responsável de outra criança", assertFails(p5("o5", "vaga_x00000002").set({ nome: "X", entrouEm: 3, vaga: true, responsavel: "vaga_filho0001" })));
await t("responsável de si mesma", assertFails(p5("o5", "vaga_x00000003").set({ nome: "X", entrouEm: 3, vaga: true, responsavel: "vaga_x00000003" })));
await t("não-organizador indica responsável", assertFails(p5("intruso", "vaga_mae00001").update({ responsavel: "o5" })));
await t("organizador troca o responsável", assertSucceeds(p5("o5", "vaga_filho0001").update({ responsavel: "o5" })));
await t("organizador volta o responsável para a mãe", assertSucceeds(p5("o5", "vaga_filho0001").update({ responsavel: "vaga_mae00001" })));
await t("organizador muda o nome junto (não pode)", assertFails(p5("o5", "vaga_filho0001").update({ responsavel: "o5", nome: "Outro" })));
async function vincular5(u, vaga, nome) {
  const d = db(u); const b = d.batch(); const ev = d.collection("eventos").doc("ev5");
  b.set(ev.collection("participantes").doc(u), { nome, entrouEm: 3, deVaga: vaga });
  b.delete(ev.collection("participantes").doc(vaga)); return b.commit();
}
await t("ninguém se vincula à vaga de criança ('Sou eu' no filho)", assertFails(vincular5("espertinho", "vaga_filho0001", "Filho")));
await t("mãe se vincula à própria vaga", assertSucceeds(vincular5("mae", "vaga_mae00001", "Mãe")));
async function assumir(u, vaga, depId, deps = [depId]) {
  const d = db(u); const b = d.batch(); const ev = d.collection("eventos").doc("ev5");
  b.update(ev.collection("participantes").doc(u), { dependentes: deps });
  b.set(ev.collection("participantes").doc(depId), { nome: "Filho", entrouEm: 3, responsavelUid: u });
  b.delete(ev.collection("participantes").doc(vaga)); return b.commit();
}
await t("outro membro tenta assumir a criança da mãe", assertFails((async () => {
  await p5("tia", "tia").set({ nome: "Tia", entrouEm: 4 }); return assumir("tia", "vaga_filho0001", "dep_roubo00001"); })()));
await t("mãe assume a criança indicada para ela", assertSucceeds(assumir("mae", "vaga_filho0001", "dep_filho00001")));
await t("mãe preenche os desejos do filho", assertSucceeds(e5("mae").collection("perfis").doc("dep_filho00001").set({ desejos: "bola", oracao: "", faixa: "", roupa: "", calcado: "", tamanhos: "", evitar: "" })));
await t("organizador assume o bebê ligado a ele", assertSucceeds(assumir("o5", "vaga_bebe00001", "dep_bebe000001")));
await t("[isolamento] organizador do ev5 não indica responsável no ev4", assertFails(docEv("o5", "ev4").collection("participantes").doc("vaga_x00000009").set({ nome: "x", entrouEm: 1, vaga: true, responsavel: "o4" })));
// ===== lembretes: tokens de notificação =====
const disp = (u, id) => db(u).collection("dispositivos").doc(id);
await t("pessoa grava o próprio token", assertSucceeds(disp("ana", "ana").set({ tokens: ["t1"], ativo: true, fuso: "America/Sao_Paulo" })));
await t("pessoa lê o próprio token", assertSucceeds(disp("ana", "ana").get()));
await t("outro lê o token da Ana", assertFails(disp("bia", "ana").get()));
await t("outro grava token na Ana", assertFails(disp("bia", "ana").set({ tokens: ["x"] })));
await t("campo estranho nos dispositivos", assertFails(disp("ana", "ana").set({ tokens: ["t1"], admin: true })));
await t("tokens demais", assertFails(disp("ana", "ana").set({ tokens: Array.from({ length: 11 }, (_, i) => "t" + i) })));
await t("sem login não lê dispositivos", assertFails(env.unauthenticatedContext().firestore().collection("dispositivos").doc("ana").get()));
// ===== painel do administrador: só contagens de usuarios e eventos =====
{
  const ADMIN = "lincolncorp@gmail.com";
  const adm = env.authenticatedContext("dono", { email: ADMIN, email_verified: true }).firestore();
  const naoVerificado = env.authenticatedContext("dono2", { email: ADMIN, email_verified: false }).firestore();
  const comum = env.authenticatedContext("ana", { email: "ana@exemplo.com", email_verified: true }).firestore();
  await env.withSecurityRulesDisabled(async (c) => {
    await c.firestore().collection("usuarios").doc("u1").set({ email: "u1@exemplo.com", nome: "U1", ultimoAcesso: new Date() });
  });
  // count() exige a mesma permissão de listar (list): o SDK compat dos testes não tem count, então testamos a listagem.
  const conta = async (d, nome, filtro) => (await (filtro ? d.collection(nome).where(...filtro) : d.collection(nome)).get()).size;
  await t("[admin] conta usuarios", assertSucceeds(conta(adm, "usuarios")));
  await t("[admin] conta eventos", assertSucceeds(conta(adm, "eventos")));
  await t("[admin] conta eventos por status", assertSucceeds(conta(adm, "eventos", ["status", "==", "sorteado"])));
  await t("[admin] conta usuarios ativos na semana", assertSucceeds(conta(adm, "usuarios", ["ultimoAcesso", ">=", new Date(Date.now() - 7 * 864e5)])));
  await t("[admin] contagem de eventos dá número", (async () => { if (!(await conta(adm, "eventos") > 0)) throw new Error("zero"); })());
  await t("[não-admin] conta usuarios", assertFails(conta(comum, "usuarios")));
  await t("[não-admin] conta eventos", assertFails(conta(comum, "eventos")));
  await t("[não-admin] lista eventos", assertFails(comum.collection("eventos").get()));
  await t("[e-mail não verificado] conta eventos", assertFails(conta(naoVerificado, "eventos")));
  await t("[sem login] conta eventos", assertFails(conta(env.unauthenticatedContext().firestore(), "eventos")));
  await t("[não-admin] ainda abre um grupo pelo link", assertSucceeds(comum.collection("eventos").doc(E).get()));
  await t("[admin] abre o documento de um usuário pelo id", assertFails(adm.collection("usuarios").doc("u1").get()));
  const evA = adm.collection("eventos").doc(E);
  for (const sub of ["participantes", "perfis", "pares", "conversas", "contatos", "compras"]) {
    await t(`[admin] lista ${sub} de um grupo`, assertFails(evA.collection(sub).get()));
  }
  await t("[admin] lê o par de alguém", assertFails(evA.collection("pares").doc("a").get()));
  await t("[admin] lê o perfil de alguém", assertFails(evA.collection("perfis").doc("b").get()));
  await t("[admin] lê a conversa de alguém", assertFails(evA.collection("conversas").doc("b").get()));
  await t("[admin] conta pares de todos os grupos", assertFails(adm.collectionGroup("pares").get()));
  await t("[admin] lista participantes de todos os grupos", assertFails(adm.collectionGroup("participantes").get()));
  await t("[admin] lista perfis de todos os grupos", assertFails(adm.collectionGroup("perfis").get()));
  await t("[admin] grava em evento alheio", assertFails(evA.update({ status: "cancelado" })));
  await t("[admin] grava em usuario alheio", assertFails(adm.collection("usuarios").doc("u1").set({ nome: "x" }, { merge: true })));
}
console.log(`OK: ${ok}  FALHAS: ${falhas.length}`); falhas.forEach((f) => console.log(" ✗ " + f));
await env.cleanup(); process.exit(falhas.length ? 1 : 0);
