// Conexão real: login Google + função "api" no servidor.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect,
  onAuthStateChanged, signOut, browserLocalPersistence, setPersistence,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFunctions, httpsCallable } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-functions.js";

export function criarApi(config) {
  const app = initializeApp(config);
  const auth = getAuth(app);
  setPersistence(auth, browserLocalPersistence); // celular fica lembrado
  const fn = httpsCallable(getFunctions(app, "southamerica-east1"), "api");

  const chamar = async (acao, dados = {}) => {
    try {
      return (await fn({ acao, ...dados })).data;
    } catch (e) {
      throw new Error(e.message || "Falha de conexão. Tente de novo.");
    }
  };

  const api = {
    demo: false,
    usuario: () => auth.currentUser && { uid: auth.currentUser.uid, nome: auth.currentUser.displayName || "" },
    aoMudarLogin: (cb) => onAuthStateChanged(auth, () => cb(api.usuario())),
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
  };
  for (const a of ["criarEvento", "verEvento", "entrar", "salvarPerfil", "sortear", "meuAmigo",
    "marcarCompra", "enviarMensagem", "caixaPostal", "reenviarAcesso", "resgatarAcesso",
    "avisoVisto", "meusEventos"]) {
    api[a] = (dados) => chamar(a, dados);
  }
  return api;
}
