// Robô de lembretes do Divino Presente. Roda no GitHub Actions 3x ao dia (ver .github/workflows/lembretes.yml).
// Uso: node enviar.mjs [--turno=manha|meio|tarde] [--simular]
// Credencial: variável FIREBASE_SERVICE_ACCOUNT (JSON da conta de serviço), guardada nos segredos do GitHub.
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { getMessaging } from "firebase-admin/messaging";
import { escolherLembrete, turnoPelaHora } from "./regras.mjs";

const arg = (n) => (process.argv.find((a) => a.startsWith(`--${n}=`)) || "").split("=")[1];
const simular = process.argv.includes("--simular");
const BASE = process.env.BASE_URL || "https://divino-presente.web.app";

const agoraBr = new Date(Date.now() - 3 * 3600e3);                 // Brasília (sem horário de verão)
const hoje = agoraBr.toISOString().slice(0, 10);
const turno = arg("turno") || turnoPelaHora(agoraBr.getUTCHours());

const credencial = process.env.FIREBASE_SERVICE_ACCOUNT;
initializeApp(credencial ? { credential: cert(JSON.parse(credencial)) } : { projectId: process.env.GCLOUD_PROJECT || "divino-presente" });
const db = getFirestore();

console.log(`Lembretes · ${hoje} · turno ${turno}${simular ? " · SIMULAÇÃO (nada é enviado)" : ""}`);

// 1) grupos em andamento e quem participa (pessoas com conta; dependentes contam para o responsável)
const eventos = await db.collection("eventos").where("status", "in", ["aberto", "sorteado"]).get();
const porPessoa = new Map();                                          // uid -> [grupo]
for (const ev of eventos.docs) {
  const e = ev.data();
  const parts = await ev.ref.collection("participantes").get();
  const compras = e.status === "sorteado" ? await ev.ref.collection("compras").get() : null;
  const comprou = new Set(compras ? compras.docs.filter((c) => c.data().comprou).map((c) => c.id) : []);
  for (const p of parts.docs) {
    const d = p.data();
    if (d.vaga || d.responsavelUid) continue;                         // nome ainda não reivindicado / dependente
    const deps = d.dependentes || [];
    let temDesejos = true;
    if (e.status === "aberto") {
      const pf = await ev.ref.collection("perfis").doc(p.id).get();
      temDesejos = !!(pf.exists && (pf.data().desejos || "").trim());
    }
    const g = {
      id: ev.id, nome: e.nome, status: e.status, dataRevelacao: e.dataRevelacao, temDesejos, organizador: e.organizadorUid === p.id,
      comprou: comprou.has(p.id) && deps.every((x) => comprou.has(x)),  // falta comprar o meu ou o de alguma criança?
    };
    porPessoa.set(p.id, [...(porPessoa.get(p.id) || []), g]);
  }
}

// 2) para cada pessoa com lembretes ligados, no máximo um aviso
let enviados = 0, pulados = 0, invalidos = 0;
for (const [uid, grupos] of porPessoa) {
  const ds = await db.collection("dispositivos").doc(uid).get();
  if (!ds.exists) continue;
  const disp = ds.data();
  const tokens = (disp.tokens || []).filter(Boolean);
  if (disp.ativo === false || !tokens.length) continue;
  const l = escolherLembrete({ turno, hoje, disp, grupos });
  if (!l) { pulados++; continue; }
  const link = `${BASE}/#/e/${l.eventoId}`;
  if (simular) { console.log(`  → ${uid.slice(0, 6)}… [${l.tipo}] ${l.titulo} — ${l.corpo}`); enviados++; continue; }
  const r = await getMessaging().sendEachForMulticast({
    tokens,
    notification: { title: l.titulo, body: l.corpo },
    webpush: { fcmOptions: { link }, notification: { icon: `${BASE}/icon.svg`, badge: `${BASE}/icon.svg`, tag: l.tipo } },
    android: { notification: { tag: l.tipo } },
  });
  const ruins = r.responses.map((x, i) => (!x.success && /registration-token-not-registered|invalid-registration-token|invalid-argument/.test(x.error?.code || "") ? tokens[i] : null)).filter(Boolean);
  invalidos += ruins.length;
  await ds.ref.set({
    ultimoDia: hoje, ultimo: { ...(disp.ultimo || {}), [l.tipo]: hoje },
    ...(ruins.length ? { tokens: FieldValue.arrayRemove(...ruins) } : {}),
  }, { merge: true });
  enviados += r.successCount ? 1 : 0;
}
console.log(`Pessoas avisadas: ${enviados} · sem aviso neste turno: ${pulados} · tokens inválidos removidos: ${invalidos}`);
process.exit(0);
