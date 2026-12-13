// Regras dos lembretes (funções puras, testadas em regras.test.mjs).
// Princípios: no máximo 1 aviso por dia por pessoa; cada tema em seu horário;
// espaçado (oração a cada 2 dias, presente a cada 3, desejos a cada 4–5) e diário só na reta final;
// nunca o nome de quem foi tirado (a notificação aparece na tela bloqueada).

const ddmm = (data, delta = 0) => { const d = new Date(Date.parse(data) + delta * 864e5); return `${String(d.getUTCDate()).padStart(2, "0")}/${String(d.getUTCMonth() + 1).padStart(2, "0")}`; };
export const diasEntre = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);

/**
 * @param {object} p
 * @param {"manha"|"meio"|"tarde"} p.turno
 * @param {string} p.hoje  YYYY-MM-DD (fuso de Brasília)
 * @param {{ultimoDia?:string, ultimo?:Record<string,string>}} p.disp
 * @param {Array<{id:string,nome:string,status:string,dataRevelacao:string,comprou:boolean,temDesejos:boolean,organizador?:boolean}>} p.grupos
 * @returns {null | {tipo:string, eventoId:string, titulo:string, corpo:string}}
 */
export function escolherLembrete({ turno, hoje, disp = {}, grupos }) {
  if (disp.ultimoDia === hoje) return null;                       // já recebeu um aviso hoje
  const ult = disp.ultimo || {};
  const desde = (tipo) => (ult[tipo] ? diasEntre(ult[tipo], hoje) : 999);
  const ativos = grupos
    .map((g) => ({ ...g, dias: diasEntre(hoje, g.dataRevelacao) }))
    .filter((g) => g.dias >= 0)
    .sort((a, b) => a.dias - b.dias);                              // o mais próximo primeiro

  if (turno === "manha") {
    const g = ativos.find((x) => x.status === "sorteado");
    if (!g) return null;
    if (g.dias === 0) return { tipo: "dia", eventoId: g.id, titulo: "🎁 Hoje é o dia da revelação!", corpo: `${g.nome}: que Deus abençoe cada presente e cada abraço.` };
    if (g.dias <= 3 || desde("oracao") >= 2)
      return { tipo: "oracao", eventoId: g.id, titulo: "🙏 Um minuto de oração", corpo: "Já orou hoje por quem você tirou? Abra o app e veja o pedido de oração." };
    return null;
  }
  if (turno === "meio") {
    const aberto = ativos.find((x) => x.status === "aberto" && !x.temDesejos);
    if (aberto && desde("desejos") >= 4)
      return { tipo: "desejos", eventoId: aberto.id, titulo: "✍️ O que você gostaria de ganhar?", corpo: `Conte no grupo “${aberto.nome}” e ajude quem vai te tirar a acertar no presente.` };
    const g = ativos.find((x) => x.status === "sorteado" && !x.comprou && x.dias >= 4 && x.dias <= 25);
    if (g && desde("ideias") >= 5)
      return { tipo: "ideias", eventoId: g.id, titulo: "💡 Ideias para o seu amigo secreto", corpo: "Veja a lista de desejos e mande uma pergunta pelo correio secreto, sem revelar quem você é." };
    return null;
  }
  if (turno === "tarde") {
    // Organizador com grupo ainda sem sorteio perto da data: a cada 2 dias, e todo dia na última semana.
    const s = ativos.find((x) => x.status === "aberto" && x.organizador && x.dias >= 1 && x.dias <= 14);
    if (s && (s.dias <= 7 || desde("sortear") >= 2)) {
      const quando = s.dias === 1 ? "A revelação é amanhã" : `Faltam ${s.dias} dias`;
      return { tipo: "sortear", eventoId: s.id, titulo: "🎲 Falta fazer o sorteio", corpo: `${quando} em “${s.nome}”. Sorteie logo para todos terem tempo de comprar o presente.` };
    }
    const g = ativos.find((x) => x.status === "sorteado" && !x.comprou && x.dias <= 21);
    if (!g || g.dias === 0) return null;
    if (g.dias <= 3 || desde("presente") >= 3) {
      const quando = g.dias === 1 ? "A revelação é amanhã" : `Faltam ${g.dias} dias`;
      const prazo = g.dias > 7 ? ` Pela internet, compre até ${ddmm(g.dataRevelacao, -7)} para chegar a tempo.` : g.dias >= 2 ? " Escolha entrega rápida ou compre numa loja perto." : "";
      return { tipo: "presente", eventoId: g.id, titulo: "🛍️ Já comprou o presente?", corpo: `${quando}.${prazo} Veja as ideias que combinam com o pedido do seu amigo.` };
    }
    return null;
  }
  return null;
}

// Turno pela hora de Brasília (as execuções agendadas caem perto de 8h40, 12h10 e 18h20).
export function turnoPelaHora(horaBrasilia) {
  if (horaBrasilia < 11) return "manha";
  if (horaBrasilia < 16) return "meio";
  return "tarde";
}
