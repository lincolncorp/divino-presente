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
  initializeFirestore, doc, getDoc, getDocFromServer, getDocs, getDocsFromCache, setDoc, collection, writeBatch,
  serverTimestamp, query, orderBy, where, arrayUnion, arrayRemove, deleteDoc, updateDoc,
  connectFirestoreEmulator, onSnapshot, getCountFromServer, Timestamp,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getMessaging, getToken, deleteToken, isSupported } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging.js";

// Chave pública de Web Push (Firebase → Cloud Messaging → Certificados push da Web). É pública por natureza.
const VAPID = "BGEleFkczpt1-fuPxId2Uk8pDuFWiXLwL2mRokzRTLaNWa0r1gDt_W5h78Tszq6BvfWaLvfENSqlnNUaI3CeE9Y";

const FAIXAS = ["", "crianca", "adolescente", "adulto", "60mais"];
const ROUPAS = ["PP", "P", "M", "G", "GG", "XG", "XGG", ...["2", "4", "6", "8", "10", "12", "14", "16"].map((n) => "Infantil " + n)];
const DIAS_ATE_APAGAR = 30;
// Dono do app: só esta conta vê o painel de estatísticas (as regras do Firestore conferem o mesmo e-mail).
const ADMIN_EMAIL = "lincolncorp@gmail.com";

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
// "Joãozinho > Éber" = Joãozinho precisa de responsável, e o responsável é Éber
export const lerEntradas = (lista) => {
  const vistos = new Set(), saida = [];
  for (const linha of lista || []) {
    const [a, b] = String(linha || "").split(">");
    const nome = String(a || "").trim().slice(0, 40), resp = String(b || "").trim().slice(0, 40);
    if (!nome || vistos.has(nome.toLowerCase())) continue;
    vistos.add(nome.toLowerCase()); saida.push({ nome, resp });
  }
  return saida.slice(0, 80);
};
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

  // ---------- escuta do grupo aberto (economia de leituras) ----------
  // O plano grátis tem 50 mil leituras por dia. Antes, cada tela do grupo relia a lista inteira de
  // participantes duas vezes (getDocs + escuta nova). Agora há UMA escuta por grupo aberto, que fica
  // ligada enquanto a pessoa está nele; a lista sai do cache local que ela mantém em dia.
  // Uma escuta ligada só cobra os documentos que mudam.
  const escutas = new Map(); // eventId -> { membro, subs, prontos, aoMudar, esperas }
  function pararEscutas(exceto) {
    for (const [id, e] of escutas) {
      if (id === exceto) continue;
      e.subs.forEach((f) => f());
      e.esperas.forEach((w) => w.nao());
      escutas.delete(id);
    }
  }
  function garantirEscuta(eventId, membro) {
    pararEscutas(eventId);
    let e = escutas.get(eventId);
    if (e && (e.membro || !membro)) return e;      // a de membro já cobre a de visitante
    if (e) { e.subs.forEach((f) => f()); e.esperas.forEach((w) => w.nao()); }
    e = { membro, subs: [], prontos: false, aoMudar: null, esperas: [] };
    escutas.set(eventId, e);
    const avisar = (s) => { if (!s.metadata.hasPendingWrites && e.aoMudar) e.aoMudar(); };
    let primeiraEv = true;
    e.subs.push(onSnapshot(evRef(eventId), (s) => { if (primeiraEv) { primeiraEv = false; return; } avisar(s); }, () => {}));
    if (membro) {
      let primeira = true;
      e.subs.push(onSnapshot(collection(db, "eventos", eventId, "participantes"), (s) => {
        if (!s.metadata.fromCache && !e.prontos) {
          e.prontos = true;
          e.esperas.splice(0).forEach((w) => w.sim());
        }
        if (primeira) { primeira = false; return; }
        avisar(s);
      }, () => {
        // sem permissão (saiu do grupo, acesso reiniciado): desliga; a próxima leitura vai ao servidor
        e.prontos = false; e.esperas.splice(0).forEach((w) => w.nao());
        if (escutas.get(eventId) === e) { e.subs.forEach((f) => f()); escutas.delete(eventId); }
      }));
    }
    return e;
  }
  // Lista de participantes: do cache da escuta quando ela já sincronizou com o servidor; senão, do servidor.
  async function listarParticipantes(eventId) {
    const q = query(collection(db, "eventos", eventId, "participantes"), orderBy("entrouEm"));
    const e = garantirEscuta(eventId, true);
    if (!e.prontos) {
      await new Promise((sim, nao) => {
        const w = { sim, nao };
        e.esperas.push(w);
        setTimeout(() => nao(new Error("tempo")), 8000);
      }).catch(() => {});
    }
    if (e.prontos) { try { return await getDocsFromCache(q); } catch { /* cai para o servidor */ } }
    return getDocs(q);
  }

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

  // nomes pré-cadastrados pelo organizador (cada um vira uma "vaga" até a pessoa se vincular).
  // Uma vaga pode indicar um responsável (criança / sem celular): quando ele entrar, ela vira dependente dele.
  // "existentes": participantes já conhecidos ({id, nome, ...}). Num grupo recém-criado só há o organizador,
  // então quem cria o grupo passa essa lista e a leitura de participantes no servidor é dispensada.
  async function criarVagas(eventId, entradas, existentes) {
    const lista = existentes || (await getDocs(collection(db, "eventos", eventId, "participantes"))).docs.map((p) => ({ id: p.id, ...p.data() }));
    const porNome = {};
    lista.forEach((x) => { if (!x.responsavelUid && !x.responsavel) porNome[(x.nome || "").toLowerCase()] = x.id; });
    const novas = entradas.map((en) => ({ ...en, id: novoId("vaga_") }));
    novas.forEach((n) => { if (!n.resp) porNome[n.nome.toLowerCase()] ??= n.id; });
    const semResponsavel = [];
    const b = writeBatch(db);
    novas.forEach((n, k) => {
      const dados = { nome: n.nome, entrouEm: Date.now() + k, vaga: true };
      if (n.resp) {
        const r = porNome[n.resp.toLowerCase()];
        if (r && r !== n.id) dados.responsavel = r; else semResponsavel.push(n.nome);
      }
      b.set(sub(eventId, "participantes", n.id), dados);
    });
    await b.commit();
    return { semResponsavel };
  }

  // Quem foi indicado como responsável assume as crianças cadastradas pelo organizador
  async function assumirCriancas(eventId, docs) {
    const meu = docs.find((p) => p.id === uid()); if (!meu) return [];
    const chaves = [uid(), meu.data().deVaga].filter(Boolean);
    const atuais = meu.data().dependentes || [];
    const minhas = docs.filter((p) => p.data().vaga && chaves.includes(p.data().responsavel)).slice(0, Math.max(0, 4 - atuais.length));
    if (!minhas.length) return [];
    const novos = minhas.map(() => novoId("dep_"));
    const b = writeBatch(db);
    b.update(sub(eventId, "participantes", uid()), { dependentes: [...atuais, ...novos] });
    minhas.forEach((v, i) => {
      b.set(sub(eventId, "participantes", novos[i]), { nome: v.data().nome, entrouEm: v.data().entrouEm || Date.now(), responsavelUid: uid() });
      b.delete(sub(eventId, "participantes", v.id));
    });
    await b.commit();
    return minhas.map((v) => v.data().nome);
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

    // ---------- painel do administrador: só contagens de grupos (nenhum documento é aberto) ----------
    // Usa só o que as regras atuais já permitem (listar "eventos"). Logins: ver no console do Firebase (Authentication).
    souAdmin: () => !!(auth.currentUser && auth.currentUser.emailVerified && auth.currentUser.email === ADMIN_EMAIL),
    estatisticas: proteger(async () => {
      if (!api.souAdmin()) throw new Error("Você não tem acesso a isso.");
      const conta = async (q) => (await getCountFromServer(q)).data().count;
      const evs = collection(db, "eventos");
      const semana = Timestamp.fromMillis(Date.now() - 7 * 864e5);
      const st = (v) => conta(query(evs, where("status", "==", v)));
      const [grupos, aberto, sorteado, arquivado, cancelado, criados7, sorteados7] = await Promise.all([
        conta(evs), st("aberto"), st("sorteado"), st("arquivado"), st("cancelado"),
        conta(query(evs, where("criadoEm", ">=", semana))), conta(query(evs, where("sorteadoEm", ">=", semana))),
      ]);
      // "sorteado" só vira "arquivado" 30 dias depois da revelação: conta à parte os que já passaram da data.
      const hoje = new Date().toLocaleDateString("sv-SE");
      const sort = await getDocs(query(evs, where("status", "==", "sorteado")));
      const revelados = sort.docs.filter((d) => (d.data().dataRevelacao || "9999") <= hoje).length;
      return { grupos, status: { aberto, sorteado, arquivado, cancelado }, revelados, criados7, sorteados7, em: Date.now() };
    }),
    // Totais anônimos dos desejos (menos de quem pediu para não usar a lista), gravados pelo robô em estatisticas/desejos.
    estatisticasDesejos: proteger(async () => {
      if (!api.souAdmin()) throw new Error("Você não tem acesso a isso.");
      const d = await getDoc(doc(db, "estatisticas", "desejos"));
      return d.exists() ? d.data() : null;
    }),
    // Quantas pessoas abriram o app (24h, 7 e 30 dias) e o histórico diário, gravados pelo robô em estatisticas/uso.
    usoDoApp: proteger(async () => {
      if (!api.souAdmin()) throw new Error("Você não tem acesso a isso.");
      const d = await getDoc(doc(db, "estatisticas", "uso"));
      return d.exists() ? d.data() : null;
    }),
    // Valores combinados nos grupos (campo "valor"), para média, menor e maior no painel.
    // Lê os grupos não excluídos e devolve só esse campo: nenhum outro dado sai daqui.
    valoresDosGrupos: proteger(async () => {
      if (!api.souAdmin()) throw new Error("Você não tem acesso a isso.");
      const snap = await getDocs(query(collection(db, "eventos"), where("status", "in", ["aberto", "sorteado", "arquivado"])));
      return snap.docs.map((d) => String(d.data().valor || ""));
    }),

    criarEvento: proteger(async (d) => {
      const nome = corta(d.nome, 60), meuNome = corta(d.meuNome, 40), dataRevelacao = corta(d.dataRevelacao, 10);
      if (!nome || !meuNome || !/^\d{4}-\d{2}-\d{2}$/.test(dataRevelacao)) throw new Error("Preencha nome, seu nome e data.");
      const ref = doc(collection(db, "eventos"));
      const b = writeBatch(db);
      b.set(ref, { nome, valor: corta(d.valor, 30), dataRevelacao, organizadorUid: uid(), status: "aberto", rodada: 0, criadoEm: serverTimestamp() });
      b.set(sub(ref.id, "participantes", uid()), { nome: meuNome, entrouEm: serverTimestamp() });
      await b.commit();
      // Depois que o grupo existe, o resto é independente: contato, nomes da lista e "meus grupos" em paralelo.
      const nomes = lerEntradas(d.nomes).filter((n) => n.nome.toLowerCase() !== meuNome.toLowerCase());
      const [, vagas] = await Promise.all([
        gravarContato(ref.id),
        nomes.length ? criarVagas(ref.id, nomes, [{ id: uid(), nome: meuNome }]) : { semResponsavel: [] },
        registrar(ref.id, nome),
      ]);
      return { eventId: ref.id, semResponsavel: vagas.semResponsavel };
    }),

    // ---------- lembretes (notificações) ----------
    // dispositivos/{uid}: tokens deste usuário. Só ele lê e grava; o robô de lembretes usa a conta de serviço.
    async lembretesSuportados() {
      try { return "Notification" in window && "serviceWorker" in navigator && (await isSupported()); } catch { return false; }
    },
    lembretesEstado() {
      if (!("Notification" in window)) return "sem-suporte";
      if (Notification.permission === "denied") return "bloqueado";
      // O navegador disse "sim" ao site mas o celular bloqueou (ex.: notificações do Samsung Internet desligadas no Android).
      try { if (localStorage.getItem("dp-lembretes-bloqueado") === "sim") return "bloqueado"; } catch {}
      try { return localStorage.getItem("dp-lembretes") === "sim" && Notification.permission === "granted" ? "ativo" : "inativo"; } catch { return "inativo"; }
    },
    ativarLembretes: proteger(async () => {
      if (!(await isSupported().catch(() => false))) throw new Error("Este navegador não recebe notificações. No Android, use o Chrome ou o app.");
      const bloqueou = () => {
        try { localStorage.setItem("dp-lembretes-bloqueado", "sim"); } catch {}
        return new Error("As notificações estão bloqueadas neste celular. Veja logo abaixo como liberar.");
      };
      try { localStorage.removeItem("dp-lembretes-bloqueado"); } catch {}
      const perm = await Notification.requestPermission();
      if (perm !== "granted") throw bloqueou();
      // Samsung Internet: a resposta chega "granted" antes de Notification.permission mudar. Se o Firebase lê
      // "default" ali, pede de novo fora do toque e o navegador nega (messaging/permission-blocked). Espera assentar.
      for (let i = 0; i < 20 && Notification.permission !== "granted"; i++) await new Promise((r) => setTimeout(r, 100));
      if (Notification.permission === "denied") throw bloqueou();
      const reg = await navigator.serviceWorker.register("sw.js");
      await navigator.serviceWorker.ready;
      let token;
      try { token = await getToken(getMessaging(app), { vapidKey: VAPID, serviceWorkerRegistration: reg }); }
      catch (e) {
        const c = (e && e.code) || "";
        if (/permission-blocked|permission-default/.test(c)) throw bloqueou();
        console.error("[DivinoPresente] lembretes", c, e && e.message);
        throw new Error("Não consegui ligar os lembretes agora. Verifique a internet e tente de novo.");
      }
      if (!token) throw new Error("Não consegui ligar os lembretes agora. Tente de novo.");
      await setDoc(doc(db, "dispositivos", uid()), {
        tokens: arrayUnion(token), ativo: true, atualizadoEm: serverTimestamp(),
        fuso: Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Sao_Paulo",
      }, { merge: true });
      try { localStorage.setItem("dp-lembretes", "sim"); localStorage.setItem("dp-token", token); } catch {}
      return { ok: true };
    }),
    desativarLembretes: proteger(async () => {
      let token = ""; try { token = localStorage.getItem("dp-token") || ""; } catch {}
      if (token) await setDoc(doc(db, "dispositivos", uid()), { tokens: arrayRemove(token), atualizadoEm: serverTimestamp() }, { merge: true }).catch(() => {});
      try { await deleteToken(getMessaging(app)); } catch {}
      try { localStorage.removeItem("dp-lembretes"); localStorage.removeItem("dp-token"); } catch {}
      return { ok: true };
    }),

    // Avisa quando algo muda no grupo (sorteio feito, alguém entrou ou saiu), sem precisar recarregar.
    // Reaproveita a escuta do grupo (não religa a cada tela); mudanças feitas por mim não avisam.
    observarEvento(eventId, aoMudar, souMembro) {
      const e = garantirEscuta(eventId, !!souMembro);
      e.aoMudar = aoMudar;
      return () => { if (e.aoMudar === aoMudar) e.aoMudar = null; };
    },
    // Ao sair das telas do grupo, desliga as escutas.
    pararEscutas: () => pararEscutas(null),

    verEvento: proteger(async ({ eventId }) => {
      const e = await carregar(eventId);
      const base = { id: eventId, nome: e.nome, valor: e.valor, dataRevelacao: e.dataRevelacao, status: e.status };
      const eu = await getDoc(sub(eventId, "participantes", uid()));
      if (!eu.exists()) {
        let vagas = [];
        if (e.status === "aberto") {
          const q = await getDocs(query(collection(db, "eventos", eventId, "participantes"), where("vaga", "==", true))).catch(() => null);
          vagas = q ? q.docs.filter((v) => !v.data().responsavel).map((v) => ({ id: v.id, nome: v.data().nome, em: v.data().entrouEm })).sort((a, b) => (a.em || 0) - (b.em || 0)) : [];
        }
        return { ...base, souParticipante: false, acessoRemovido: false, vagas };
      }

      const listar = () => listarParticipantes(eventId);
      let lista = await listar();
      let assumidas = [];
      if (e.status === "aberto") assumidas = await assumirCriancas(eventId, lista.docs).catch((er) => { console.warn("[DivinoPresente] assumir", er && er.code); return []; });
      if (assumidas.length) lista = await listar();
      const ids = lista.docs.map((p) => p.id);
      const souOrganizador = e.organizadorUid === uid();
      base.status = await limparSeVencido(eventId, e, ids);

      const nomes = Object.fromEntries(lista.docs.map((p) => [p.id, p.data().nome]));
      // vaga reivindicada some; quem a reivindicou guarda deVaga
      lista.docs.forEach((p) => { if (p.data().deVaga) nomes[p.data().deVaga] = p.data().nome; });
      const depsIds = lista.docs.filter((p) => p.data().responsavelUid === uid()).map((p) => p.id);
      // dados de cada "pessoa" que eu represento: eu e meus dependentes
      const pessoa = async (id) => {
        const [pf, cp] = await Promise.all([getDoc(sub(eventId, "perfis", id)), getDoc(sub(eventId, "compras", id))]);
        const d = pf.exists() ? pf.data() : {};
        return {
          id, nome: nomes[id], dependente: id !== uid(),
          desejos: d.desejos || "", oracao: d.oracao || "", faixa: d.faixa || "", roupa: d.roupa || "",
          calcado: d.calcado || "", tamanhos: d.tamanhos || "", evitar: d.evitar || "",
          contribuir: d.contribuir !== false, // entra nas estatísticas, a não ser que tenha pedido para não usar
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
          responsavel: p.data().responsavelUid ? nomes[p.data().responsavelUid] || "?" : p.data().responsavel ? nomes[p.data().responsavel] || "?" : "",
          responsavelId: p.data().responsavel || "",
          esperaResponsavel: !!(p.data().vaga && p.data().responsavel),
          meuDependente: p.data().responsavelUid === uid(),
          vaga: !!p.data().vaga, email: souOrganizador ? emails[p.id] || "" : undefined,
        })),
        pendentes: lista.docs.filter((p) => p.data().vaga).map((p) => p.data().nome),
        eu: pessoas[0], pessoas, assumidas, deVaga: (lista.docs.find((p) => p.id === uid())?.data().deVaga) || "",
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
      if (v.data().responsavel) throw new Error("Esse nome é de alguém que entra pelo responsável. Fale com o organizador.");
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
      const lista = lerEntradas(nomes); if (!lista.length) throw new Error("Escreva pelo menos um nome.");
      const { semResponsavel } = await criarVagas(eventId, lista);
      return { total: lista.length, semResponsavel };
    }),

    // Organizador indica (ou tira) o responsável de um nome da lista que ainda não se identificou
    definirResponsavel: proteger(async ({ eventId, vagaId, responsavelId }) => {
      const e = await carregar(eventId);
      if (e.organizadorUid !== uid()) throw new Error("Só o organizador pode fazer isso.");
      if (e.status !== "aberto") throw new Error("Depois do sorteio não dá mais para mudar.");
      if (responsavelId === vagaId) throw new Error("Escolha outra pessoa como responsável.");
      await updateDoc(sub(eventId, "participantes", vagaId), { responsavel: responsavelId || "" });
      return { ok: true };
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
        contribuir: d.contribuir !== false && d.contribuir !== "nao",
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
        const d = c.exists() ? c.data() : {};
        const meu = euSou === "quemTirou" ? "lidoQuemTirou" : "lidoAlvo", dele = euSou === "quemTirou" ? "lidoAlvo" : "lidoQuemTirou";
        return { msgs: (d.mensagens || []).map((m) => ({ texto: m.texto, em: m.em, minha: m.de === euSou })), eu: d[meu] || 0, outro: d[dele] || 0 };
      };
      const a = await ler(par.data().recebe, "quemTirou"), q = await ler(eu, "amigo");
      return { comAmigo: a.msgs, comQuemMeTirou: q.msgs, leitura: { amigo: { eu: a.eu, outro: a.outro }, quemMeTirou: { eu: q.eu, outro: q.outro } } };
    }),

    // Grava a hora em que esta pessoa leu a conversa (só a hora, nada de quem é quem).
    marcarLido: proteger(async ({ eventId, aba, em, como }) => {
      const eu = como || uid();
      let alvo, campo;
      if (aba === "amigo") {
        const par = await getDoc(sub(eventId, "pares", eu));
        if (!par.exists()) return { ok: false };
        alvo = par.data().recebe; campo = "lidoQuemTirou";
      } else { alvo = eu; campo = "lidoAlvo"; }
      await updateDoc(sub(eventId, "conversas", alvo), { [campo]: Math.min(Number(em) || Date.now(), Date.now()) });
      return { ok: true };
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
