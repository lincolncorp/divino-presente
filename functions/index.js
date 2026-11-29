// Divino Presente — backend (Firebase Cloud Functions v2)
//
// Toda leitura e escrita passa por aqui. As regras do Firestore negam
// acesso direto do celular ao banco, então ninguém (nem o organizador)
// consegue consultar quem tirou quem.

const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { onSchedule } = require("firebase-functions/v2/scheduler");
const { defineSecret } = require("firebase-functions/params");
const { setGlobalOptions } = require("firebase-functions/v2");
const admin = require("firebase-admin");
const { sortear } = require("./lib/sorteio");
const { cifrar, decifrar, token, hash } = require("./lib/cripto");

admin.initializeApp();
const db = admin.firestore();
const FieldValue = admin.firestore.FieldValue;
const PAIRS_KEY = defineSecret("PAIRS_KEY");

setGlobalOptions({ region: "southamerica-east1", maxInstances: 10 });

const DIAS_ATE_APAGAR = 30;
const MAX_PARTICIPANTES = 60;
const MAX_MSG = 500;
const MAX_MSGS_CONVERSA = 200;
const FAIXAS = ["", "crianca", "adolescente", "adulto", "60mais"];

// ---------- utilidades ----------

const falha = (codigo, msg) => new HttpsError(codigo, msg);

function texto(v, max, campo, obrigatorio = false) {
  const s = (v == null ? "" : String(v)).trim().slice(0, max);
  if (obrigatorio && !s) throw falha("invalid-argument", `Preencha ${campo}.`);
  return s;
}

function exigirLogin(req) {
  if (!req.auth) throw falha("unauthenticated", "Entre com sua conta Google.");
  return req.auth.uid;
}

async function carregarEvento(eventId) {
  if (!eventId || typeof eventId !== "string") throw falha("invalid-argument", "Grupo inválido.");
  const ref = db.collection("eventos").doc(eventId);
  const snap = await ref.get();
  if (!snap.exists) throw falha("not-found", "Esse amigo secreto não existe ou já foi encerrado.");
  return { ref, dados: snap.data() };
}

async function meuParticipante(eventoRef, uid) {
  const q = await eventoRef.collection("participantes").where("uid", "==", uid).limit(1).get();
  if (q.empty) return null;
  return { id: q.docs[0].id, ref: q.docs[0].ref, dados: q.docs[0].data() };
}

async function exigirParticipante(eventoRef, uid) {
  const p = await meuParticipante(eventoRef, uid);
  if (!p) throw falha("permission-denied", "Você não está neste amigo secreto.");
  return p;
}

async function meuAmigoId(eventoRef, meuId) {
  const par = await eventoRef.collection("pares").doc(meuId).get();
  if (!par.exists) throw falha("failed-precondition", "O sorteio ainda não foi feito.");
  return decifrar(par.data().enc, PAIRS_KEY.value());
}

async function registrarNoUsuario(uid, eventId, nome) {
  await db.collection("usuarios").doc(uid).set(
    { eventos: FieldValue.arrayUnion({ id: eventId, nome }) },
    { merge: true }
  );
}

// ---------- ações ----------

const acoes = {
  // Organizador cria o grupo e já entra como participante.
  async criarEvento(uid, d) {
    const nome = texto(d.nome, 60, "o nome do amigo secreto", true);
    const meuNome = texto(d.meuNome, 40, "o seu nome", true);
    const valor = texto(d.valor, 30, "o valor");
    const dataRevelacao = texto(d.dataRevelacao, 10, "a data", true);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dataRevelacao)) throw falha("invalid-argument", "Data inválida.");

    const ref = db.collection("eventos").doc();
    await ref.set({
      nome, valor, dataRevelacao,
      organizadorUid: uid,
      status: "aberto",
      criadoEm: FieldValue.serverTimestamp(),
      compraram: 0,
      total: 1,
    });
    await ref.collection("participantes").add({
      nome: meuNome, uid, entrouEm: FieldValue.serverTimestamp(),
      desejos: "", oracao: "", faixa: "", tamanhos: "", evitar: "", comprou: false, uidsAnteriores: [], acessoReiniciado: false,
    });
    await registrarNoUsuario(uid, ref.id, nome);
    return { eventId: ref.id };
  },

  // Dados que qualquer participante pode ver: nomes, contagens, status.
  async verEvento(uid, d) {
    const { ref, dados } = await carregarEvento(d.eventId);
    const eu = await meuParticipante(ref, uid);
    const base = {
      id: ref.id, nome: dados.nome, valor: dados.valor, dataRevelacao: dados.dataRevelacao,
      status: dados.status, total: dados.total || 0,
    };
    if (!eu) {
      // Quem teve o acesso reiniciado fica sabendo.
      const antigo = await ref.collection("participantes")
        .where("uidsAnteriores", "array-contains", uid).limit(1).get();
      return { ...base, souParticipante: false, acessoRemovido: !antigo.empty };
    }
    const lista = await ref.collection("participantes").orderBy("entrouEm").get();
    const souOrganizador = dados.organizadorUid === uid;
    return {
      ...base,
      souParticipante: true,
      souOrganizador,
      compraram: souOrganizador ? dados.compraram || 0 : undefined,
      participantes: lista.docs.map((p) => ({
        id: p.id,
        nome: p.data().nome,
        aguardandoAcesso: souOrganizador ? !p.data().uid : undefined,
      })),
      eu: {
        id: eu.id, nome: eu.dados.nome, desejos: eu.dados.desejos || "",
        oracao: eu.dados.oracao || "", faixa: eu.dados.faixa || "",
        tamanhos: eu.dados.tamanhos || "", evitar: eu.dados.evitar || "", comprou: !!eu.dados.comprou,
        acessoReiniciado: !!eu.dados.acessoReiniciado,
      },
    };
  },

  async entrar(uid, d) {
    const { ref, dados } = await carregarEvento(d.eventId);
    if (dados.status !== "aberto") throw falha("failed-precondition", "O sorteio já foi feito; não dá mais para entrar.");
    const nome = texto(d.nome, 40, "o seu nome", true);
    const ja = await meuParticipante(ref, uid);
    if (ja) return { participanteId: ja.id };

    const id = await db.runTransaction(async (tx) => {
      const ev = await tx.get(ref);
      if ((ev.data().total || 0) >= MAX_PARTICIPANTES) throw falha("resource-exhausted", "Grupo cheio.");
      const pRef = ref.collection("participantes").doc();
      tx.set(pRef, {
        nome, uid, entrouEm: FieldValue.serverTimestamp(),
        desejos: "", oracao: "", faixa: "", tamanhos: "", evitar: "", comprou: false, uidsAnteriores: [], acessoReiniciado: false,
      });
      tx.update(ref, { total: FieldValue.increment(1) });
      return pRef.id;
    });
    await registrarNoUsuario(uid, ref.id, dados.nome);
    return { participanteId: id };
  },

  async salvarPerfil(uid, d) {
    const { ref } = await carregarEvento(d.eventId);
    const eu = await exigirParticipante(ref, uid);
    await eu.ref.update({
      desejos: texto(d.desejos, 600, "os desejos"),
      oracao: texto(d.oracao, 400, "o pedido de oração"),
      faixa: FAIXAS.includes(d.faixa) ? d.faixa : "",
      tamanhos: texto(d.tamanhos, 100, "os tamanhos"),
      evitar: texto(d.evitar, 200, "o que evitar"),
    });
    return { ok: true };
  },

  async sortear(uid, d) {
    const { ref, dados } = await carregarEvento(d.eventId);
    if (dados.organizadorUid !== uid) throw falha("permission-denied", "Só o organizador pode sortear.");
    if (dados.status !== "aberto") throw falha("failed-precondition", "O sorteio já foi feito.");
    const lista = await ref.collection("participantes").get();
    const ids = lista.docs.map((p) => p.id);
    if (ids.length < 3) throw falha("failed-precondition", "São necessários pelo menos 3 participantes.");

    const pares = sortear(ids);
    const lote = db.batch();
    for (const [quem, tirou] of Object.entries(pares)) {
      lote.set(ref.collection("pares").doc(quem), { enc: cifrar(tirou, PAIRS_KEY.value()) });
    }
    lote.update(ref, { status: "sorteado", sorteadoEm: FieldValue.serverTimestamp() });
    await lote.commit();
    return { ok: true, total: ids.length };
  },

  // Só devolve o amigo de quem pediu.
  async meuAmigo(uid, d) {
    const { ref } = await carregarEvento(d.eventId);
    const eu = await exigirParticipante(ref, uid);
    const amigoId = await meuAmigoId(ref, eu.id);
    const a = (await ref.collection("participantes").doc(amigoId).get()).data();
    return {
      nome: a.nome, desejos: a.desejos || "", oracao: a.oracao || "",
      faixa: a.faixa || "", tamanhos: a.tamanhos || "", evitar: a.evitar || "",
    };
  },

  async marcarCompra(uid, d) {
    const { ref } = await carregarEvento(d.eventId);
    const eu = await exigirParticipante(ref, uid);
    const novo = !!d.comprou;
    if (!!eu.dados.comprou === novo) return { ok: true };
    await db.runTransaction(async (tx) => {
      tx.update(eu.ref, { comprou: novo });
      tx.update(ref, { compraram: FieldValue.increment(novo ? 1 : -1) });
    });
    return { ok: true };
  },

  // para: "amigo" (quem eu tirei) ou "quemMeTirou"
  async enviarMensagem(uid, d) {
    const { ref, dados } = await carregarEvento(d.eventId);
    if (dados.status !== "sorteado") throw falha("failed-precondition", "O correio abre depois do sorteio.");
    const eu = await exigirParticipante(ref, uid);
    const msg = texto(d.texto, MAX_MSG, "a mensagem", true);
    let conversaDe, de;
    if (d.para === "amigo") { conversaDe = await meuAmigoId(ref, eu.id); de = "quemTirou"; }
    else if (d.para === "quemMeTirou") { conversaDe = eu.id; de = "amigo"; }
    else throw falha("invalid-argument", "Destino inválido.");

    const cRef = ref.collection("conversas").doc(conversaDe);
    await db.runTransaction(async (tx) => {
      const c = await tx.get(cRef);
      const msgs = c.exists ? c.data().mensagens || [] : [];
      if (msgs.length >= MAX_MSGS_CONVERSA) throw falha("resource-exhausted", "Limite de mensagens atingido.");
      msgs.push({ de, enc: cifrar(msg, PAIRS_KEY.value()), em: Date.now() });
      tx.set(cRef, { mensagens: msgs });
    });
    return { ok: true };
  },

  async caixaPostal(uid, d) {
    const { ref } = await carregarEvento(d.eventId);
    const eu = await exigirParticipante(ref, uid);
    const amigoId = await meuAmigoId(ref, eu.id);
    const ler = async (id, euSou) => {
      const c = await ref.collection("conversas").doc(id).get();
      return (c.exists ? c.data().mensagens : []).map((m) => ({
        texto: decifrar(m.enc, PAIRS_KEY.value()), em: m.em, minha: m.de === euSou,
      }));
    };
    return {
      comAmigo: await ler(amigoId, "quemTirou"),
      comQuemMeTirou: await ler(eu.id, "amigo"),
    };
  },

  // Organizador gera um novo link para quem perdeu o acesso.
  // O acesso antigo é cortado e a pessoa é avisada quando entrar de novo.
  async reenviarAcesso(uid, d) {
    const { ref, dados } = await carregarEvento(d.eventId);
    if (dados.organizadorUid !== uid) throw falha("permission-denied", "Só o organizador pode reenviar acesso.");
    const pRef = ref.collection("participantes").doc(String(d.participanteId || ""));
    const p = await pRef.get();
    if (!p.exists) throw falha("not-found", "Participante não encontrado.");
    if (p.data().uid === uid) throw falha("failed-precondition", "Você não pode reiniciar o seu próprio acesso.");
    const t = token();
    await pRef.update({
      uidsAnteriores: p.data().uid ? FieldValue.arrayUnion(p.data().uid) : p.data().uidsAnteriores || [],
      uid: null,
      tokenHash: hash(t),
      acessoReiniciado: true,
    });
    return { token: t };
  },

  async resgatarAcesso(uid, d) {
    const { ref, dados } = await carregarEvento(d.eventId);
    if (await meuParticipante(ref, uid)) throw falha("already-exists", "Esta conta já participa deste grupo.");
    const q = await ref.collection("participantes").where("tokenHash", "==", hash(String(d.token || ""))).limit(1).get();
    if (q.empty) throw falha("not-found", "Link de acesso inválido ou já usado.");
    await q.docs[0].ref.update({ uid, tokenHash: FieldValue.delete() });
    await registrarNoUsuario(uid, ref.id, dados.nome);
    return { ok: true, nome: q.docs[0].data().nome };
  },

  async avisoVisto(uid, d) {
    const { ref } = await carregarEvento(d.eventId);
    const eu = await exigirParticipante(ref, uid);
    await eu.ref.update({ acessoReiniciado: false });
    return { ok: true };
  },

  async meusEventos(uid) {
    const u = await db.collection("usuarios").doc(uid).get();
    return { eventos: u.exists ? u.data().eventos || [] : [] };
  },
};

exports.api = onCall({ secrets: [PAIRS_KEY] }, async (req) => {
  const uid = exigirLogin(req);
  const { acao, ...dados } = req.data || {};
  const f = acoes[acao];
  if (!f) throw falha("invalid-argument", "Ação desconhecida.");
  try {
    return await f(uid, dados);
  } catch (e) {
    if (e instanceof HttpsError) throw e;
    console.error(acao, e);
    throw falha("internal", "Algo deu errado. Tente de novo.");
  }
});

// Todo dia de madrugada: 30 dias depois da revelação, apaga pares,
// mensagens, desejos e pedidos de oração. Ficam só nome do grupo e participantes.
exports.limpeza = onSchedule(
  { schedule: "every day 03:17", timeZone: "America/Sao_Paulo" },
  async () => {
    const limite = new Date(Date.now() - DIAS_ATE_APAGAR * 864e5).toISOString().slice(0, 10);
    const q = await db.collection("eventos")
      .where("status", "==", "sorteado").where("dataRevelacao", "<", limite).get();
    for (const ev of q.docs) {
      await db.recursiveDelete(ev.ref.collection("pares"));
      await db.recursiveDelete(ev.ref.collection("conversas"));
      const ps = await ev.ref.collection("participantes").get();
      const lote = db.batch();
      ps.docs.forEach((p) => lote.update(p.ref, { desejos: "", oracao: "", faixa: "", tamanhos: "", evitar: "" }));
      lote.update(ev.ref, { status: "arquivado" });
      await lote.commit();
    }
    console.log(`Arquivados: ${q.size}`);
  }
);
