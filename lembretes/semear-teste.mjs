// Dados de teste para o emulador: um grupo sorteado e um aberto.
import { initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
initializeApp({ projectId: "demo-dp" });
const db = getFirestore();
const ev = db.collection("eventos").doc("evS");
await ev.set({ nome: "Família 2026", status: "sorteado", dataRevelacao: "2026-12-20", organizadorUid: "eber", rodada: 1 });
for (const [id, d] of Object.entries({ eber: { nome: "Éber", dependentes: ["dep_x"] }, vo: { nome: "Vó" }, tio: { nome: "Tio" }, dep_x: { nome: "Netinho", responsavelUid: "eber" } }))
  await ev.collection("participantes").doc(id).set({ ...d, entrouEm: 1 });
await ev.collection("compras").doc("vo").set({ comprou: true });
await ev.collection("compras").doc("eber").set({ comprou: true });          // o dele sim, o do netinho não
const ab = db.collection("eventos").doc("evA");
await ab.set({ nome: "Célula", status: "aberto", dataRevelacao: "2026-12-18", organizadorUid: "ana", rodada: 0 });
await ab.collection("participantes").doc("ana").set({ nome: "Ana", entrouEm: 1 });
for (const u of ["eber", "vo", "tio", "ana"]) await db.collection("dispositivos").doc(u).set({ tokens: ["tok-" + u], ativo: true });
await db.collection("dispositivos").doc("tio").set({ tokens: ["tok-tio"], ativo: true, ultimoDia: "2026-11-29" });
console.log("semeado");
