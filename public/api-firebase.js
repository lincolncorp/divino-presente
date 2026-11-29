// Conexão real (plano grátis Spark): login Google + Firestore direto.
// O sorteio roda no celular do organizador; as regras do Firestore
// (firestore.rules) garantem que cada um só lê o que pode.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect,
  onAuthStateChanged, signOut, browserLocalPersistence, setPersistence,
  connectAuthEmulator, signInWithCredential,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  initializeFirestore, doc, getDoc, getDocFromServer, getDocs, setDoc, collection, writeBatch,
  serverTimestamp, query, orderBy, where, arrayUnion, arrayRemove, deleteDoc, updateDoc,
  connectFirestoreEmulator,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const FAIXAS = ["", "crianca", "adolescente", "adulto", "60mais"];
const ROUPAS = ["PP", "P", "M", "G", "GG", "XG", "XGG", ...["2", "4", "6", "8", "10", "12", "14", "16"].map((n) => "Infantil " + n)];
const DIAS_ATE_APAGAR = 30;

// Sorteio em ciclo único (ninguém tira a si mesmo) respeitando restrições:
// um dependente nunca tira o próprio responsável (senão o responsável descobriria quem o tirou).
function sortear(ids, proibido = () => false) {
  const aleatorio = (n) => { const r = new Uint32Array(1); crypto.getRandomValues(r); return r[0] % n; };
  for (let tentativa = 0; tentativa < 5000; tentativa++) {
    const a = ids.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = aleatorio(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    const pares = {};
    let valido = true;
    for (let i = 0; i < a.length; i++) {
      const quem = a[i], recebe = a[(i + 1) % a.length];
      if (proibido(quem, recebe)) { valido = false; break; }
      pares[quem] = recebe;
    }
    if (valido) return pares;
  }
  throw new Error("Não foi possível sortear com essas pessoas (crianças demais para o mesmo responsável). Adicione mais participantes.");
}

const novoId = (prefixo) => prefixo + Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 56]).join("");
const limparNomes = (lista) => [...new Set((lista || []).map((n) => String(n || "").trim().slice(0, 40)).filter(Boolean))].slice(0, 80);
const corta = (v, n) => String(v ?? "").trim().slice(0, n);

export function criarApi(config) {
  const app = initializeApp(config);
  const auth = getAuth(app);
  setPersistence(auth, browserLocalPersistence);
  const db = initializeFirestore(app, { experimentalAutoDetectLongPolling: true });

  // Só para testes automatizados: ?emulador no endereço conecta aos emuladores locais do Firebase.
  const emulador = new URLSearchParams(location.search).has("emulador") && ["localhost", "127.0.0.1"].includes(location.hostname);
  if (emulador) {
    connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
    connectFirestoreEmulator(db, "127.0.0.1", 8089);
    window.__entrarTeste = (email, nome) => signInWithCredential(auth,
      GoogleAuthProvider.credential(JSON.stringify({ sub: email, email, email_verified: true, name: nome || email })));
  }

  const uid = () => {
    if (!auth.currentUser) throw new Error("Entre com sua conta Google.");
    return auth.currentUser.uid;
  };
  const evRef = (id) => doc(db, "eventos", id);
  const sub = (id, nome, chave) => doc(db, "eventos", id, nome, chave);

  async function carregar(id) {
    const s = await getDoc(evRef(id));
    if (!s.exists()) throw new Error("Esse amigo secreto não existe.");
    return s.data();
  }

  async function registrar(eventId, nome) {
    await setDoc(doc(db, "usuarios", uid()), { eventos: arrayUnion({ id: eventId, nome }) }, { merge: true });
  }

  // 30 dias depois da revelação o app do organizador apaga pares, perfis, conversas e compras.
  async function limparSeVencido(id, e, ids) {
    if (e.status !== "sorteado" || e.organizadorUid !== uid()) return e.status;
    const limite = new Date(e.dataRevelacao + "T00:00:00");
    limite.setDate(limite.getDate() + DIAS_ATE_APAGAR);
    if (new Date() < limite) return e.status;
    for (const p of ids) {
      for (const c of ["pares", "perfis", "conversas", "compras"]) {
        await deleteDoc(sub(id, c, p)).catch(() => {});
      }
    }
    await updateDoc(evRef(id), { status: "arquivado" });
    return "arquivado";
  }

  // e-mail de quem entrou: só ele e o organizador leem
  const gravarContato = (eventId) => setDoc(sub(eventId, "contatos", uid()), {
    email: auth.currentUser.email || "", nome: corta(auth.currentUser.displayName, 60),
  }).catch(() => {});

  // nomes pré-cadastrados pelo organizador (cada um vira uma "vaga" até a pessoa se vincular)
  async function criarVagas(eventId, nomes) {
    for (let i = 0; i < nomes.length; i += 400) {
      const b = writeBatch(db);
      nomes.slice(i, i + 400).forEach((n, k) => b.set(sub(eventId, "participantes", novoId("vaga_")), { nome: n, entrouEm: Date.now() + i + k, vaga: true }));
      await b.commit();
    }
  }

  const proteger = (f) => async (d = {}) => {
    try { return await f(d); }
    catch (e) {
      if (e && e.code === "permission-denied") throw new Error("Você não tem acesso a isso.");
      if (e && (e.code === "unavailable" || /offline/i.test(e.message || ""))) throw new Error("Sem conexão com o servidor. Verifique a internet e toque em Tentar de novo.");
      console.error("[DivinoPresente]", e && e.code, e && e.message);
      throw new Error(e && e.message ? e.message : "Algo deu errado.");
    }
  };

  const api = {
    demo: false,
    usuario: () => auth.currentUser && { uid: auth.currentUser.uid, nome: auth.currentUser.displayName || "", email: auth.currentUser.email || "" },
    aoMudarLogin: (cb) => onAuthStateChanged(auth, async (u) => {
      // guarda nome e e-mail da conta Google no documento privado da pessoa (só ela lê).
      // ESPERA a gravação terminar antes de mostrar as telas: ler a lista ao mesmo tempo
      // devolvia só a parte recém-gravada, sem os grupos (bug da lista vazia).
      if (u) await setDoc(doc(db, "usuarios", u.uid), { email: u.email || "", nome: u.displayName || "", ultimoAcesso: serverTimestamp() }, { merge: true }).catch(() => {});
      cb(api.usuario());
    }),
    async entrarGoogle() {
      const p = new GoogleAuthProvider();
      p.setCustomParameters({ prompt: "select_account" });
      try { await signInWithPopup(auth, p); }
      catch (e) {
        if (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment") {
          await signInWithRedirect(auth, p);
        } else if (e.code !== "auth/popup-closed-by-user" && e.code !== "auth/cancelled-popup-request") {
          throw new Error("Não foi possível entrar com o Google. Se abriu pelo WhatsApp, tente abrir no Chrome.");
        }
      }
    },
    sair: () => signOut(auth),

    criarEvento: proteger(async (d) => {
      const nome = corta(d.nome, 60), meuNome = corta(d.meuNome, 40), dataRevelacao = corta(d.dataRevelacao, 10);
      if (!nome || !meuNome || !/^\d{4}-\d{2}-\d{2}$/.test(dataRevelacao)) throw new Error("Preencha nome, seu nome e data.");
      const ref = doc(collection(db, "eventos"));
      const b = writeBatch(db);
      b.set(ref, { nome, valor: corta(d.valor, 30), dataRevelacao, organizadorUid: uid(), status: "aberto", rodada: 0, criadoEm: serverTimestamp() });
      b.set(sub(ref.id, "participantes", uid()), { nome: meuNome, entrouEm: serverTimestamp() });
      await b.commit();
      await gravarContato(ref.id);
      const nomes = limparNomes(d.nomes).filter((n) => n.toLowerCase() !== meuNome.toLowerCase());
      if (nomes.length) await criarVagas(ref.id, nomes);
      await registrar(ref.id, nome);
      return { eventId: ref.id };
    }),

    verEvento: proteger(async ({ eventId }) => {
      const e = await carregar(eventId);
      const base = { id: eventId, nome: e.nome, valor: e.valor, dataRevelacao: e.dataRevelacao, status: e.status };
      const eu = await getDoc(sub(eventId, "participantes", uid()));
      if (!eu.exists()) {
        let vagas = [];
        if (e.status === "aberto") {
          const q = await getDocs(query(collection(db, "eventos", eventId, "participantes"), where("vaga", "==", true))).catch(() => null);
          vagas = q ? q.docs.map((v) => ({ id: v.id, nome: v.data().nome, em: v.data().entrouEm })).sort((a, b) => (a.em || 0) - (b.em || 0)) : [];
        }
        return { ...base, souParticipante: false, acessoRemovido: false, vagas };
      }

      const lista = await getDocs(query(collection(db, "eventos", eventId, "participantes"), orderBy("entrouEm")));
      const ids = lista.docs.map((p) => p.id);
      const souOrganizador = e.organizadorUid === uid();
      base.status = await limparSeVencido(eventId, e, ids);

      const nomes = Object.fromEntries(lista.docs.map((p) => [p.id, p.data().nome]));
      const depsIds = lista.docs.filter((p) => p.data().responsavelUid === uid()).map((p) => p.id);
      // dados de cada "pessoa" que eu represento: eu e meus dependentes
      const pessoa = async (id) => {
        const [pf, cp] = await Promise.all([getDoc(sub(eventId, "perfis", id)), getDoc(sub(eventId, "compras", id))]);
        const d = pf.exists() ? pf.data() : {};
        return {
          id, nome: nomes[id], dependente: id !== uid(),
          desejos: d.desejos || "", oracao: d.oracao || "", faixa: d.faixa || "", roupa: d.roupa || "",
          calcado: d.calcado || "", tamanhos: d.tamanhos || "", evitar: d.evitar || "",
          comprou: cp.exists() && !!cp.data().comprou, acessoReiniciado: false,
        };
      };
      const pessoas = await Promise.all([uid(), ...depsIds].map(pessoa));
      let emails = {};
      if (souOrganizador) {
        const cs = await getDocs(collection(db, "eventos", eventId, "contatos")).catch(() => null);
        if (cs) emails = Object.fromEntries(cs.docs.map((c) => [c.id, c.data().email]));
      }
      let compraram;
      if (souOrganizador && base.status === "sorteado") {
        const cs = await getDocs(collection(db, "eventos", eventId, "compras"));
        compraram = cs.docs.filter((c) => c.data().comprou).length;
      }
      return {
        ...base, total: ids.length, souParticipante: true, souOrganizador, compraram,
        participantes: lista.docs.map((p) => ({
          id: p.id, nome: p.data().nome,
          responsavel: p.data().responsavelUid ? nomes[p.data().responsavelUid] || "?" : "",
          meuDependente: p.data().responsavelUid === uid(),
          vaga: !!p.data().vaga, email: souOrganizador ? emails[p.id] || "" : undefined,
        })),
        pendentes: lista.docs.filter((p) => p.data().vaga).map((p) => p.data().nome),
        eu: pessoas[0], pessoas,
      };
    }),

    // Criança / pessoa sem celular: fica vinculada a quem adicionou (o responsável).
    adicionarDependente: proteger(async ({ eventId, nome }) => {
      const e = await carregar(eventId);
      if (e.status !== "aberto") throw new Error("Depois do sorteio não dá mais para adicionar pessoas.");
      const n = corta(nome, 40); if (!n) throw new Error("Escreva o nome.");
      const meu = await getDoc(sub(eventId, "participantes", uid()));
      if (!meu.exists()) throw new Error("Entre no grupo primeiro.");
      const atuais = meu.data().dependentes || [];
      if (atuais.length >= 4) throw new Error("Cada responsável pode ter até 4 pessoas vinculadas.");
      const id = "dep_" + Array.from(crypto.getRandomValues(new Uint8Array(9)), (b) => "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 56]).join("");
      const b = writeBatch(db);
      b.update(sub(eventId, "participantes", uid()), { dependentes: [...atuais, id] });
      b.set(sub(eventId, "participantes", id), { nome: n, entrouEm: serverTimestamp(), responsavelUid: uid() });
      await b.commit();
      return { id };
    }),

    removerDependente: proteger(async ({ eventId, depId }) => {
      const e = await carregar(eventId);
      if (e.status !== "aberto") throw new Error("Depois do sorteio não dá mais para remover.");
      const meu = await getDoc(sub(eventId, "participantes", uid()));
      const atuais = (meu.exists() && meu.data().dependentes) || [];
      await deleteDoc(sub(eventId, "perfis", depId)).catch(() => {});
      const b = writeBatch(db);
      b.delete(sub(eventId, "participantes", depId));
      b.update(sub(eventId, "participantes", uid()), { dependentes: atuais.filter((x) => x !== depId) });
      await b.commit();
      return { ok: true };
    }),

    entrar: proteger(async ({ eventId, nome }) => {
      const e = await carregar(eventId);
      if (e.status !== "aberto") throw new Error("O sorteio já foi feito; não dá mais para entrar.");
      const n = corta(nome, 40); if (!n) throw new Error("Preencha o seu nome.");
      await setDoc(sub(eventId, "participantes", uid()), { nome: n, entrouEm: serverTimestamp() });
      await gravarContato(eventId);
      await registrar(eventId, e.nome);
      return { participanteId: uid() };
    }),

    // "Sou eu": a pessoa acha o próprio nome na lista do organizador e se vincula
    vincular: proteger(async ({ eventId, vagaId }) => {
      const e = await carregar(eventId);
      if (e.status !== "aberto") throw new Error("O sorteio já foi feito; não dá mais para entrar.");
      const v = await getDoc(sub(eventId, "participantes", vagaId));
      if (!v.exists() || !v.data().vaga) throw new Error("Esse nome já foi escolhido por outra pessoa. Se for você, fale com o organizador.");
      const b = writeBatch(db);
      b.set(sub(eventId, "participantes", uid()), { nome: v.data().nome, entrouEm: v.data().entrouEm || serverTimestamp(), deVaga: vagaId });
      b.delete(sub(eventId, "participantes", vagaId));
      await b.commit();
      await gravarContato(eventId);
      await registrar(eventId, e.nome);
      return { nome: v.data().nome };
    }),

    adicionarNomes: proteger(async ({ eventId, nomes }) => {
      const e = await carregar(eventId);
      if (e.organizadorUid !== uid()) throw new Error("Só o organizador pode cadastrar nomes.");
      if (e.status !== "aberto") throw new Error("Depois do sorteio não dá mais para adicionar pessoas.");
      const lista = limparNomes(nomes); if (!lista.length) throw new Error("Escreva pelo menos um nome.");
      await criarVagas(eventId, lista);
      return { total: lista.length };
    }),

    removerParticipante: proteger(async ({ eventId, id }) => {
      const e = await carregar(eventId);
      if (e.organizadorUid !== uid()) throw new Error("Só o organizador pode remover pessoas.");
      if (e.status !== "aberto") throw new Error("Depois do sorteio não dá mais para remover. Se precisar, refaça o sorteio depois de ajustar.");
      if (id === uid()) throw new Error("O organizador não pode se remover; se quiser, exclua o grupo.");
      await deleteDoc(sub(eventId, "participantes", id));
      return { ok: true };
    }),

    salvarPerfil: proteger(async (d) => {
      await setDoc(sub(d.eventId, "perfis", d.como || uid()), {
        desejos: corta(d.desejos, 600), oracao: corta(d.oracao, 400),
        faixa: FAIXAS.includes(d.faixa) ? d.faixa : "",
        roupa: ROUPAS.includes(d.roupa) ? d.roupa : "",
        calcado: /^(1[5-9]|[2-3]\d|4[0-6])$/.test(d.calcado || "") ? d.calcado : "",
        tamanhos: corta(d.tamanhos, 100), evitar: corta(d.evitar, 200),
      });
      return { ok: true };
    }),

    // Roda no celular do organizador. Os pares vão direto para o banco,
    // cada um legível só por quem tirou; nada é mostrado na tela.
    sortear: proteger(async (d) => {
      const { eventId } = d;
      const e = await carregar(eventId);
      if (e.organizadorUid !== uid()) throw new Error("Só o organizador pode sortear.");
      const refazer = !!d.refazer;
      if (!refazer && e.status !== "aberto") throw new Error("O sorteio já foi feito.");
      if (refazer && e.status !== "sorteado") throw new Error("Ainda não há sorteio para refazer.");
      const lista = await getDocs(collection(db, "eventos", eventId, "participantes"));
      const ids = lista.docs.map((p) => p.id);
      const responsavelDe = Object.fromEntries(lista.docs.map((p) => [p.id, p.data().responsavelUid || ""]));
      const pendentes = lista.docs.filter((p) => p.data().vaga).map((p) => p.data().nome);
      if (pendentes.length) throw new Error(`Ainda falta se identificar: ${pendentes.join(", ")}. Peça para tocarem no próprio nome pelo link, ou remova da lista.`);
      if (ids.length < 3) throw new Error("São necessárias pelo menos 3 pessoas.");
      if (ids.length > 200) throw new Error("Grupo grande demais.");
      let pares = sortear(ids, (quem, recebe) => responsavelDe[quem] === recebe);
      const b = writeBatch(db);
      for (const quem of ids) b.set(sub(eventId, "pares", quem), { recebe: pares[quem] });
      b.update(evRef(eventId), { status: "sorteado", sorteadoEm: serverTimestamp(), rodada: (e.rodada || 0) + 1 });
      await b.commit();
      pares = null; // nada do sorteio fica guardado neste celular
      if (refazer) {
        // mensagens e "já comprei" eram do sorteio anterior
        for (const p of ids) {
          await deleteDoc(sub(eventId, "conversas", p)).catch(() => {});
          await deleteDoc(sub(eventId, "compras", p)).catch(() => {});
        }
      }
      return { ok: true, total: ids.length };
    }),

    meuAmigo: proteger(async ({ eventId, como }) => {
      const par = await getDoc(sub(eventId, "pares", como || uid()));
      if (!par.exists()) throw new Error("O sorteio ainda não foi feito.");
      const alvo = par.data().recebe;
      const [p, pf] = await Promise.all([getDoc(sub(eventId, "participantes", alvo)), getDoc(sub(eventId, "perfis", alvo))]);
      const d = pf.exists() ? pf.data() : {};
      return {
        nome: p.exists() ? p.data().nome : "?", desejos: d.desejos || "", oracao: d.oracao || "",
        faixa: d.faixa || "", roupa: d.roupa || "", calcado: d.calcado || "", tamanhos: d.tamanhos || "", evitar: d.evitar || "",
      };
    }),

    marcarCompra: proteger(async ({ eventId, comprou, como }) => {
      await setDoc(sub(eventId, "compras", como || uid()), { comprou: !!comprou });
      return { ok: true };
    }),

    enviarMensagem: proteger(async ({ eventId, para, texto, como }) => {
      const t = corta(texto, 500); if (!t) throw new Error("Escreva a mensagem.");
      const eu = como || uid();
      let alvo, de;
      if (para === "amigo") {
        const par = await getDoc(sub(eventId, "pares", eu));
        if (!par.exists()) throw new Error("O sorteio ainda não foi feito.");
        alvo = par.data().recebe; de = "quemTirou";
      } else { alvo = eu; de = "amigo"; }
      await setDoc(sub(eventId, "conversas", alvo), { mensagens: arrayUnion({ de, texto: t, em: Date.now() }) }, { merge: true });
      return { ok: true };
    }),

    caixaPostal: proteger(async ({ eventId, como }) => {
      const eu = como || uid();
      const par = await getDoc(sub(eventId, "pares", eu));
      if (!par.exists()) throw new Error("O sorteio ainda não foi feito.");
      const ler = async (id, euSou) => {
        const c = await getDoc(sub(eventId, "conversas", id));
        return (c.exists() ? c.data().mensagens || [] : []).map((m) => ({ texto: m.texto, em: m.em, minha: m.de === euSou }));
      };
      return { comAmigo: await ler(par.data().recebe, "quemTirou"), comQuemMeTirou: await ler(eu, "amigo") };
    }),

    // Lista os grupos da pessoa com data e situação; grupos excluídos somem da lista.
    meusEventos: proteger(async () => {
      const uref = doc(db, "usuarios", uid());
      // lê do servidor (a cópia local pode estar incompleta); se estiver sem conexão, usa a local
      const u = await getDocFromServer(uref).catch(() => getDoc(uref));
      const lista = u.exists() ? u.data().eventos || [] : [];
      const vistos = new Set(), saida = [], remover = [];
      for (const item of lista) {
        if (vistos.has(item.id)) continue; vistos.add(item.id);
        let e;
        try { e = await getDoc(evRef(item.id)); }
        catch (erro) {
          // sem conexão ou falha momentânea: mostra o grupo mesmo assim; NUNCA remove da lista por erro
          console.error("[DivinoPresente] grupo", item.id, erro && erro.code);
          saida.push({ id: item.id, nome: item.nome, status: "", semDetalhes: true });
          continue;
        }
        if (!e.exists() || e.data().status === "cancelado") { remover.push(item); continue; }
        const d = e.data();
        saida.push({ id: item.id, nome: d.nome, valor: d.valor, dataRevelacao: d.dataRevelacao, status: d.status, souOrganizador: d.organizadorUid === uid() });
      }
      if (remover.length) await updateDoc(uref, { eventos: arrayRemove(...remover) }).catch(() => {});
      saida.sort((a, b) => (a.dataRevelacao || "").localeCompare(b.dataRevelacao || ""));
      return { eventos: saida };
    }),

    // Organizador exclui o grupo: ele para de funcionar para todos.
    excluirEvento: proteger(async ({ eventId }) => {
      const e = await carregar(eventId);
      if (e.organizadorUid !== uid()) throw new Error("Só o organizador pode excluir o grupo.");
      await updateDoc(evRef(eventId), { status: "cancelado", canceladoEm: serverTimestamp() });
      await updateDoc(doc(db, "usuarios", uid()), { eventos: arrayRemove({ id: eventId, nome: e.nome }) }).catch(() => {});
      return { ok: true };
    }),

    // Participante sai antes do sorteio: apaga a própria ficha e os próprios desejos.
    sairEvento: proteger(async ({ eventId }) => {
      const e = await carregar(eventId);
      if (e.organizadorUid === uid()) throw new Error("O organizador não pode sair; se quiser, exclua o grupo.");
      if (e.status !== "aberto") throw new Error("Depois do sorteio não dá mais para sair.");
      const meu = await getDoc(sub(eventId, "participantes", uid()));
      for (const dep of (meu.exists() && meu.data().dependentes) || []) {
        await deleteDoc(sub(eventId, "perfis", dep)).catch(() => {});
        await deleteDoc(sub(eventId, "participantes", dep)).catch(() => {});
      }
      await deleteDoc(sub(eventId, "perfis", uid())).catch(() => {});
      await deleteDoc(sub(eventId, "participantes", uid()));
      await updateDoc(doc(db, "usuarios", uid()), { eventos: arrayRemove({ id: eventId, nome: e.nome }) }).catch(() => {});
      return { ok: true };
    }),
  };
  return api;
}
