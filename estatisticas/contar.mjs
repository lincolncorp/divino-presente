// Números de uso do Divino Presente, direto do Firestore de produção. SÓ LEITURA: usa contagens (count()),
// não abre nenhum documento nem lê nomes, desejos ou pares. Cada contagem custa ~1 leitura a cada 1000 documentos.
//
// Credencial (uma das duas):
//   - gcloud auth application-default login   (com a conta Google dona do projeto divino-presente)
//   - FIREBASE_SERVICE_ACCOUNT com o JSON da conta de serviço (o mesmo segredo do robô de lembretes)
// Uso: npm install  e depois  npm run contar
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore, Timestamp } from "firebase-admin/firestore";

const credencial = process.env.FIREBASE_SERVICE_ACCOUNT;
initializeApp(credencial ? { credential: cert(JSON.parse(credencial)) } : { projectId: "divino-presente" });
const db = getFirestore();
const conta = async (q) => (await q.count().get()).data().count;
const desde = (dias) => Timestamp.fromMillis(Date.now() - dias * 864e5);

const eventos = db.collection("eventos");
const [usuarios, grupos, abertos, sorteados, arquivados, cancelados, participantes, comPar,
  grupos7, sorteios7, ativos7] = await Promise.all([
  conta(db.collection("usuarios")),
  conta(eventos),
  conta(eventos.where("status", "==", "aberto")),
  conta(eventos.where("status", "==", "sorteado")),
  conta(eventos.where("status", "==", "arquivado")),   // sorteados cuja revelação já passou
  conta(eventos.where("status", "==", "cancelado")),   // excluídos pelo organizador
  conta(db.collectionGroup("participantes")),          // inclui crianças e nomes ainda não vinculados
  conta(db.collectionGroup("pares")),                  // uma pessoa sorteada = um par
  conta(eventos.where("criadoEm", ">=", desde(7))),
  conta(eventos.where("sorteadoEm", ">=", desde(7))),
  conta(db.collection("usuarios").where("ultimoAcesso", ">=", desde(7))),
]);

const linhas = [
  ["Pessoas que já fizeram login", usuarios],
  ["  ...com acesso nos últimos 7 dias", ativos7],
  ["Grupos criados (total)", grupos],
  ["  aguardando sorteio", abertos],
  ["  já sorteados", sorteados],
  ["  sorteados e já revelados (arquivados)", arquivados],
  ["  excluídos pelo organizador", cancelados],
  ["Grupos que fizeram o sorteio", sorteados + arquivados],
  ["Pessoas nos grupos (com crianças)", participantes],
  ["Pessoas já sorteadas", comPar],
  ["Grupos criados nos últimos 7 dias", grupos7],
  ["Sorteios feitos nos últimos 7 dias", sorteios7],
];
console.log(`\nDivino Presente — ${new Date().toLocaleString("pt-BR")}\n`);
for (const [nome, n] of linhas) console.log(`${nome.padEnd(42, ".")} ${n}`);
console.log("\nObs.: o grupo da demonstração (?demo) não fica no banco e não entra na conta.");
