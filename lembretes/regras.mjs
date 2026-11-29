// Regras dos lembretes (funções puras, testadas em regras.test.mjs).
// Princípios: no máximo 1 aviso por dia por pessoa; cada tema em seu horário;
// espaçado (oração a cada 2 dias, presente a cada 3, desejos a cada 4–5) e diário só na reta final;
// nunca o nome de quem foi tirado (a notificação aparece na tela bloqueada).

export const diasEntre = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);

/**
 * @param {object} p
 * @param {"manha"|"meio"|"tarde"} p.turno
 * @param {string} p.hoje  YYYY-MM-DD (fuso de Brasília)
 * @param {{ultimoDia?:string, ultimo?:Record<string,string>}} p.disp
 * @param {Array<{id:string,nome:string,status:string,dataRevelacao:string,comprou:boolean,temDesejos:boolean}>} p.grupos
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
    const g = ativos.find((x) => x.status === "sorteado" && !x.comprou && x.dias <= 21);
    if (!g || g.dias === 0) return null;
    if (g.dias <= 3 || desde("presente") >= 3) {
      const quando = g.dias === 1 ? "A revelação é amanhã" : `Faltam ${g.dias} dias`;
      return { tipo: "presente", eventoId: g.id, titulo: "🛍️ Já comprou o presente?", corpo: `${quando}. Veja as ideias que combinam com o pedido do seu amigo.` };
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
