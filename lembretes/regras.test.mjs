import assert from "node:assert/strict";
import { escolherLembrete as e } from "./regras.mjs";
const G = (o) => ({ id: "ev1", nome: "Família 2026", status: "sorteado", dataRevelacao: "2026-12-24", comprou: false, temDesejos: true, ...o });
let n = 0; const t = (nome, f) => { f(); n++; console.log("✔", nome); };

t("manhã: convida a orar", () => assert.equal(e({ turno: "manha", hoje: "2026-12-01", grupos: [G()] }).tipo, "oracao"));
t("oração espaçada: ontem já orou → hoje não", () => assert.equal(e({ turno: "manha", hoje: "2026-12-02", disp: { ultimo: { oracao: "2026-12-01" } }, grupos: [G()] }), null));
t("oração: dois dias depois volta", () => assert.equal(e({ turno: "manha", hoje: "2026-12-03", disp: { ultimo: { oracao: "2026-12-01" } }, grupos: [G()] }).tipo, "oracao"));
t("reta final: oração todo dia", () => assert.equal(e({ turno: "manha", hoje: "2026-12-22", disp: { ultimo: { oracao: "2026-12-21" } }, grupos: [G()] }).tipo, "oracao"));
t("no máximo 1 aviso por dia", () => assert.equal(e({ turno: "tarde", hoje: "2026-12-10", disp: { ultimoDia: "2026-12-10" }, grupos: [G()] }), null));
t("tarde: lembra do presente a 21 dias ou menos", () => assert.equal(e({ turno: "tarde", hoje: "2026-12-05", grupos: [G()] }).tipo, "presente"));
t("presente longe da data: não incomoda", () => assert.equal(e({ turno: "tarde", hoje: "2026-11-20", grupos: [G()] }), null));
t("quem já comprou não recebe lembrete do presente", () => assert.equal(e({ turno: "tarde", hoje: "2026-12-20", grupos: [G({ comprou: true })] }), null));
t("presente a cada 3 dias", () => assert.equal(e({ turno: "tarde", hoje: "2026-12-07", disp: { ultimo: { presente: "2026-12-05" } }, grupos: [G()] }), null));
t("véspera: 'é amanhã'", () => assert.match(e({ turno: "tarde", hoje: "2026-12-23", grupos: [G()] }).corpo, /amanhã/));
t("dia da revelação: mensagem de bênção de manhã", () => assert.equal(e({ turno: "manha", hoje: "2026-12-24", grupos: [G()] }).tipo, "dia"));
t("depois da revelação: nada", () => assert.equal(e({ turno: "manha", hoje: "2026-12-26", grupos: [G()] }), null));
t("grupo aberto sem desejos: pede os desejos ao meio-dia", () => assert.equal(e({ turno: "meio", hoje: "2026-12-01", grupos: [G({ status: "aberto", temDesejos: false })] }).tipo, "desejos"));
t("antes do sorteio não fala de oração nem presente", () => {
  assert.equal(e({ turno: "manha", hoje: "2026-12-01", grupos: [G({ status: "aberto" })] }), null);
  assert.equal(e({ turno: "tarde", hoje: "2026-12-01", grupos: [G({ status: "aberto" })] }), null);
});
t("nunca leva o nome de quem foi tirado", () => {
  for (const turno of ["manha", "meio", "tarde"]) for (const hoje of ["2026-12-01", "2026-12-20", "2026-12-23", "2026-12-24"]) {
    const r = e({ turno, hoje, grupos: [G({ amigo: "Tia Rosa" })] });
    if (r) assert.ok(!(r.titulo + r.corpo).includes("Tia Rosa"));
  }
});
t("escolhe o grupo com data mais próxima", () => assert.equal(e({ turno: "tarde", hoje: "2026-12-10", grupos: [G({ id: "longe", dataRevelacao: "2026-12-30" }), G({ id: "perto", dataRevelacao: "2026-12-15" })] }).eventoId, "perto"));
t("organizador sem sorteio a 10 dias: aviso à tarde", () => {
  const r = e({ turno: "tarde", hoje: "2026-12-14", grupos: [G({ status: "aberto", organizador: true })] });
  assert.equal(r.tipo, "sortear"); assert.match(r.corpo, /Faltam 10 dias/);
});
t("organizador: a cada 2 dias antes da última semana", () => assert.equal(e({ turno: "tarde", hoje: "2026-12-14", disp: { ultimo: { sortear: "2026-12-13" } }, grupos: [G({ status: "aberto", organizador: true })] }), null));
t("organizador: todo dia na última semana", () => assert.equal(e({ turno: "tarde", hoje: "2026-12-20", disp: { ultimo: { sortear: "2026-12-19" } }, grupos: [G({ status: "aberto", organizador: true })] }).tipo, "sortear"));
t("quem não organiza não recebe aviso de sortear", () => assert.equal(e({ turno: "tarde", hoje: "2026-12-14", grupos: [G({ status: "aberto" })] }), null));
t("longe da data (20 dias) não cobra o sorteio", () => assert.equal(e({ turno: "tarde", hoje: "2026-12-04", grupos: [G({ status: "aberto", organizador: true })] }), null));
t("presente com mais de 7 dias: diz até quando comprar pela internet", () => assert.match(e({ turno: "tarde", hoje: "2026-12-10", grupos: [G()] }).corpo, /compre até 17\/12/));
t("presente a 5 dias: entrega rápida ou loja perto", () => assert.match(e({ turno: "tarde", hoje: "2026-12-19", grupos: [G()] }).corpo, /entrega rápida/));
console.log(`${n} testes OK`);
