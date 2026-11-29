// Sorteio: embaralha com fonte criptográfica e forma um único ciclo.
// Cada pessoa tira a próxima do ciclo, então ninguém tira a si mesmo
// e não existem "pares fechados" (A tira B e B tira A) com 3+ pessoas.
const crypto = require("crypto");

function embaralhar(lista) {
  const a = lista.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * @param {string[]} ids participantes
 * @returns {Record<string,string>} quemTira -> quemFoiTirado
 */
function sortear(ids) {
  if (!Array.isArray(ids) || ids.length < 3) {
    throw new Error("São necessários pelo menos 3 participantes.");
  }
  if (new Set(ids).size !== ids.length) throw new Error("Participantes duplicados.");
  const ordem = embaralhar(ids);
  const pares = {};
  for (let i = 0; i < ordem.length; i++) {
    pares[ordem[i]] = ordem[(i + 1) % ordem.length];
  }
  return pares;
}

module.exports = { sortear, embaralhar };
