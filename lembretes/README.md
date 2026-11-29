# Robô de lembretes

Envia notificações para quem ligou os lembretes no app (cartão "🔔 Lembretes"). Roda no GitHub Actions (`.github/workflows/lembretes.yml`) três vezes ao dia:

| Horário (Brasília) | Tema | Frequência |
|---|---|---|
| 08:37 | Oração por quem você tirou | a cada 2 dias; todo dia nos 3 dias finais; no dia, mensagem de bênção |
| 12:13 | Desejos (grupo aberto, sem desejos) ou ideias e correio secreto (já sorteado) | a cada 4 a 5 dias |
| 18:23 | Presente (só para quem ainda não comprou, faltando 21 dias ou menos) | a cada 3 dias; todo dia nos 3 dias finais |

Outras regras:
- Cada pessoa recebe **no máximo um aviso por dia**.
- As notificações **nunca** mostram o nome de quem foi tirado, porque aparecem na tela bloqueada.
- O responsável recebe o lembrete do presente enquanto faltar comprar o dele ou o de alguma criança que ele cuida.

## Ligar
1. No Firebase, em ⚙ Configurações do projeto → Contas de serviço, clique em **Gerar nova chave privada**. Isso baixa um JSON.
2. No GitHub, em lincolncorp/divino-presente → Settings → Secrets and variables → Actions:
   - **New repository secret**: nome `FIREBASE_SERVICE_ACCOUNT`, valor com o conteúdo inteiro do JSON. Depois apague o arquivo baixado.
   - Aba **Variables** → **New repository variable**: nome `LEMBRETES_ATIVOS`, valor `sim`.
3. Para testar sem enviar nada, vá em Actions → Lembretes → **Run workflow**, com "simular" marcado.

O GitHub só roda os horários agendados a partir do ramo principal (`main`).

## Testes
`npm test` testa as regras. Para simular no emulador: `node semear-teste.mjs`, depois `GCLOUD_PROJECT=demo-dp node enviar.mjs --simular --turno=manha`.
