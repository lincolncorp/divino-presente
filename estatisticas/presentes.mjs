// Tipos de presente mais pedidos, por faixa de idade, e valores dos grupos. SÓ LEITURA.
// Privacidade: o texto da lista é convertido em categorias na memória e descartado; nada de texto, nome ou grupo
// é impresso. Um total só aparece quando reúne pelo menos MIN pessoas.
// Credencial: igual a contar.mjs (FIREBASE_SERVICE_ACCOUNT ou gcloud application-default).
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { categorizar, valorDoGrupo } from "./categorias.mjs";

const MIN = 5;
const credencial = process.env.FIREBASE_SERVICE_ACCOUNT;
initializeApp(credencial ? { credential: cert(JSON.parse(credencial)) } : { projectId: "divino-presente" });
const db = getFirestore();

// 1) valores dos grupos (só o campo "valor")
const evs = await db.collection("eventos").select("valor", "status").get();
const valores = evs.docs.filter((d) => d.get("status") !== "cancelado").map((d) => valorDoGrupo(d.get("valor"))).filter((v) => v != null).sort((a, b) => a - b);
const media = valores.length ? valores.reduce((a, b) => a + b, 0) / valores.length : 0;
const mediana = valores.length ? valores[Math.floor(valores.length / 2)] : 0;
const faixasValor = [[0, 30], [31, 50], [51, 80], [81, 100], [101, 150], [151, 1e9]];

// 2) desejos -> categorias, por faixa de idade
const perfis = await db.collectionGroup("perfis").select("desejos", "faixa").get();
const FAIXAS = { "": "Não informou", crianca: "Criança", adolescente: "Adolescente", adulto: "Adulto", "60mais": "60+" };
const tab = {};               // categoria -> faixa -> n
const porFaixa = {};          // faixa -> pessoas com desejo
let comDesejo = 0, semCategoria = 0;
for (const p of perfis.docs) {
  const desejos = p.get("desejos") || "";
  if (!desejos.trim()) continue;
  comDesejo++;
  const f = FAIXAS[p.get("faixa") || ""] || "Não informou";
  porFaixa[f] = (porFaixa[f] || 0) + 1;
  const cats = categorizar(desejos);
  if (!cats.length) semCategoria++;
  for (const c of cats) { tab[c] ??= {}; tab[c][f] = (tab[c][f] || 0) + 1; }
}
const k = (n) => (n >= MIN ? String(n) : "<5");
const total = (c) => Object.values(tab[c]).reduce((a, b) => a + b, 0);
const ordem = Object.keys(tab).sort((a, b) => total(b) - total(a));
const colunas = Object.values(FAIXAS);

const rel = {
  geradoEm: new Date().toISOString(),
  valores: { grupos: valores.length, media: Math.round(media), mediana, menor: valores[0] ?? null, maior: valores.at(-1) ?? null,
    distribuicao: faixasValor.map(([a, b]) => ({ faixa: b > 1e8 ? `acima de R$ ${a - 1}` : `R$ ${a}–${b}`, grupos: k(valores.filter((v) => v >= a && v <= b).length) })) },
  desejos: { perfisComDesejo: comDesejo, semCategoriaConhecida: k(semCategoria), porFaixa: Object.fromEntries(Object.entries(porFaixa).map(([f, n]) => [f, k(n)])),
    categorias: ordem.filter((c) => total(c) >= MIN).map((c) => ({ categoria: c, total: total(c), ...Object.fromEntries(colunas.map((f) => [f, k(tab[c][f] || 0)])) })) },
};
console.log(JSON.stringify(rel, null, 2));
