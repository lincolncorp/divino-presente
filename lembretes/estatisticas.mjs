// Robô das estatísticas de desejos. Roda no GitHub Actions uma vez por dia (ver .github/workflows/estatisticas.yml).
// Lê os perfis dos grupos (menos quem marcou "Não usar a minha lista", contribuir: false), soma de forma anônima (agregar.mjs)
// e grava os totais em estatisticas/desejos, que só o dono do app lê no painel.
// Nenhum texto de lista, nome ou grupo é gravado ou mostrado: só itens pedidos por pelo menos 5 pessoas.
// Uso: node estatisticas.mjs [--simular]
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";
import { medirUso, juntarHistorico } from "./uso.mjs";
import { agregar } from "./agregar.mjs";

const simular = process.argv.includes("--simular");
const credencial = process.env.FIREBASE_SERVICE_ACCOUNT;
initializeApp(credencial ? { credential: cert(JSON.parse(credencial)) } : { projectId: process.env.GCLOUD_PROJECT || "divino-presente" });
const db = getFirestore();

const eventos = await db.collection("eventos").where("status", "in", ["aberto", "sorteado", "arquivado"]).get();
const pessoas = [];
for (const ev of eventos.docs) {
  const valor = String(ev.data().valor || "");
  const perfis = await ev.ref.collection("perfis").get();
  for (const p of perfis.docs) {
    const d = p.data();
    if (d.contribuir === false) continue; // pediu para não usar a lista
    pessoas.push({ desejos: d.desejos || "", faixa: d.faixa || "", valor });
  }
}
const r = agregar(pessoas);
console.log(`Estatísticas · ${r.atualizadoEm} · grupos lidos: ${eventos.size} · pessoas com lista: ${r.pessoas || "menos de " + r.minimo}`);
console.log(`Itens que aparecem: ${r.geral.itens.length} · recortes por idade: ${r.grupos.length} · faixas de valor: ${r.porValor.length}`);
if (!simular) await db.collection("estatisticas").doc("desejos").set(r);

// Intensidade de uso (quantas pessoas abriram o app), com histórico diário para ver se continuam voltando.
try {
  const hoje = await medirUso({ db, auth: getAuth() });
  console.log(`Uso · ${hoje.data} · contas: ${hoje.total} · abriram 24h: ${hoje.ativos1} · 7 dias: ${hoje.ativos7} · 30 dias: ${hoje.ativos30} · novas 7 dias: ${hoje.novos7} · voltaram 7 dias: ${hoje.voltaram7}`);
  if (!simular) {
    const ref = db.collection("estatisticas").doc("uso");
    const antes = await ref.get();
    await ref.set({ hoje, historico: juntarHistorico(antes.exists ? antes.data().historico : [], hoje), atualizadoEm: Date.now() });
  }
} catch (e) { console.error("Uso: não consegui medir:", e.message); process.exitCode = 1; }
process.exit(process.exitCode || 0);
