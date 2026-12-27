import assert from "node:assert/strict";
import { juntarHistorico, resumoContas } from "./uso.mjs";

const h = juntarHistorico([{ data: "2026-12-25", ativos1: 5 }, { data: "2026-12-26", ativos1: 7 }], { data: "2026-12-26", ativos1: 9 });
assert.deepEqual(h.map((x) => [x.data, x.ativos1]), [["2026-12-25", 5], ["2026-12-26", 9]], "mesmo dia é substituído");
assert.equal(juntarHistorico(Array.from({ length: 130 }, (_, i) => ({ data: `d${String(i).padStart(3, "0")}` })), { data: "z" }).length, 120, "guarda no máximo 120 dias");
assert.equal(juntarHistorico(null, { data: "2026-12-27" }).length, 1, "histórico vazio");

const agora = Date.parse("2026-12-27T12:00:00Z"), d = 864e5;
const r = resumoContas([agora - 0.5 * d, agora - 3 * d, agora - 10 * d, agora - 40 * d], agora, 5);
assert.deepEqual(r, { novos1: 1, novos7: 2, novos30: 3, voltaram7: 3 });
assert.equal(resumoContas([agora], agora, 0).voltaram7, 0, "nunca negativo");
console.log("uso.test.mjs: ok");
