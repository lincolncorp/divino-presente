// Intensidade de uso do app, para o painel do dono. Só contagens: nenhum nome, e-mail ou grupo sai daqui.
// "Abriu o app" = o campo usuarios/{uid}.ultimoAcesso, que o app atualiza toda vez que é aberto com a conta logada.
// Novas contas vêm do Firebase Authentication (data de criação). Roda junto com as estatísticas, uma vez por dia.

const DIA = 864e5;

// Junta o dia de hoje ao histórico (um registro por data, mais novo por último, até 120 dias).
export function juntarHistorico(historico, hoje, max = 120) {
  const resto = (historico || []).filter((h) => h && h.data !== hoje.data);
  return [...resto, hoje].sort((a, b) => (a.data < b.data ? -1 : 1)).slice(-max);
}

// Novas contas e contas antigas que voltaram, a partir das datas de criação (ms) e do total de ativos.
export function resumoContas(criacoes, agora, ativos7) {
  const novos = (dias) => criacoes.filter((t) => t >= agora - dias * DIA).length;
  const novos7 = novos(7);
  return { novos1: novos(1), novos7, novos30: novos(30), voltaram7: Math.max(0, ativos7 - novos7) };
}

export async function medirUso({ db, auth, agora = Date.now() }) {
  const usuarios = db.collection("usuarios");
  const desde = (dias) => new Date(agora - dias * DIA);
  const conta = async (q) => (await q.count().get()).data().count;
  const [total, ativos1, ativos7, ativos30] = await Promise.all([
    conta(usuarios),
    conta(usuarios.where("ultimoAcesso", ">=", desde(1))),
    conta(usuarios.where("ultimoAcesso", ">=", desde(7))),
    conta(usuarios.where("ultimoAcesso", ">=", desde(30))),
  ]);
  const criacoes = [];
  let pagina;
  do {
    const r = await auth.listUsers(1000, pagina);
    r.users.forEach((u) => criacoes.push(Date.parse(u.metadata.creationTime) || 0));
    pagina = r.pageToken;
  } while (pagina);
  const data = new Date(agora - 3 * 36e5).toISOString().slice(0, 10); // dia em Brasília
  return { data, total, ativos1, ativos7, ativos30, ...resumoContas(criacoes, agora, ativos7) };
}
