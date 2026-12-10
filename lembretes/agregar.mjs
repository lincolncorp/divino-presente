// Estatísticas anônimas dos desejos (funções puras, testadas em agregar.test.mjs).
// Não entram as pessoas que marcaram "Não usar a minha lista" no app. Nada identifica alguém:
// cada item conta uma vez por pessoa, e só aparece o que pelo menos MINIMO pessoas pediram;
// um recorte (faixa de idade ou de valor) só aparece com pelo menos MINIMO pessoas.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
globalThis.window = globalThis.window || {};
createRequire(import.meta.url)(fileURLToPath(new URL("../public/sugestoes.js", import.meta.url)));
const S = globalThis.window.Sugestoes;

export const MINIMO = 5;
const TOPO = 20;

function contar(pessoas) {
  const itens = new Map(), categorias = new Map();
  for (const p of pessoas) {
    const termos = new Set(S.itensDoDesejo(p.desejos, 12).map(S.termoDoItem).filter((t) => t.length >= 3));
    const cats = new Set(S.categoriasDoTexto(p.desejos).map((i) => i.titulo));
    termos.forEach((t) => itens.set(t, (itens.get(t) || 0) + 1));
    cats.forEach((c) => categorias.set(c, (categorias.get(c) || 0) + 1));
  }
  const topo = (m) => [...m].filter(([, n]) => n >= MINIMO).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, TOPO).map(([nome, n]) => ({ nome, n })); // Firestore não guarda lista dentro de lista
  return { itens: topo(itens), categorias: topo(categorias) };
}

/**
 * @param {Array<{desejos:string, faixa:string, valor:string}>} pessoas  menos quem pediu para não usar a lista
 * @param {Date} agora
 */
export function agregar(pessoas, agora = new Date()) {
  const comLista = pessoas.filter((p) => String(p.desejos || "").trim());
  const grupos = [];
  const porRecorte = new Map();
  for (const p of comLista) {
    const k = p.faixa || "";
    if (!porRecorte.has(k)) porRecorte.set(k, []);
    porRecorte.get(k).push(p);
  }
  for (const [k, ps] of porRecorte) {
    if (ps.length < MINIMO) continue;
    grupos.push({ faixa: k, pessoas: ps.length, ...contar(ps) });
  }
  grupos.sort((a, b) => b.pessoas - a.pessoas);
  const porValor = [];
  const bandas = new Map();
  for (const p of comLista) {
    const v = S.valorEmReais(p.valor);
    if (v == null) continue;
    const rotulo = S.faixaDoValor(v)[2];
    if (!bandas.has(rotulo)) bandas.set(rotulo, []);
    bandas.get(rotulo).push(p);
  }
  for (const [rotulo, ps] of bandas) if (ps.length >= MINIMO) porValor.push({ rotulo, pessoas: ps.length, categorias: contar(ps).categorias });
  return {
    atualizadoEm: agora.toISOString(), minimo: MINIMO,
    pessoas: comLista.length >= MINIMO ? comLista.length : 0,
    geral: comLista.length >= MINIMO ? contar(comLista) : { itens: [], categorias: [] },
    grupos, porValor,
  };
}
