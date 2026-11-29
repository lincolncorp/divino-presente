import { initializeTestEnvironment, assertSucceeds } from "@firebase/rules-unit-testing";
import { readFileSync } from "fs";
const env = await initializeTestEnvironment({ projectId: "demo-dp", firestore: { rules: readFileSync("firestore.rules", "utf8"), host: "127.0.0.1", port: 8089 } });
for (const n of [10, 25, 60]) {
  const E = "g" + n, d = env.authenticatedContext("u0").firestore(), ev = d.collection("eventos").doc(E);
  await ev.set({ nome: "x", valor: "", dataRevelacao: "2026-12-24", organizadorUid: "u0", status: "aberto", rodada: 0 });
  for (let i = 0; i < n; i++) await env.authenticatedContext("u" + i).firestore().collection("eventos").doc(E).collection("participantes").doc("u" + i).set({ nome: "p" + i, entrouEm: i });
  const b = d.batch();
  for (let i = 0; i < n; i++) b.set(ev.collection("pares").doc("u" + i), { recebe: "u" + ((i + 1) % n) });
  b.update(ev, { status: "sorteado", sorteadoEm: 1, rodada: 1 });
  try { await assertSucceeds(b.commit()); console.log(n, "pessoas: OK"); } catch (e) { console.log(n, "pessoas: FALHOU", e.message.split("\n")[0]); }
}
await env.cleanup(); process.exit(0);
