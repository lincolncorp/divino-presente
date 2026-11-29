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
console.log(`OK: ${ok}  FALHAS: ${falhas.length}`); falhas.forEach((f) => console.log(" ✗ " + f));
await env.cleanup(); process.exit(falhas.length ? 1 : 0);
