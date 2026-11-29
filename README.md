# Divino Presente · Amigo Secreto

Sorteio de amigo secreto em família: cada pessoa entra pelo próprio celular com a conta Google, escreve o que gostaria de ganhar, um pedido de oração e, se quiser, faixa de idade, tamanhos e o que não gosta, e depois do sorteio vê **só quem ela tirou**. Tem versículo do dia, correio secreto anônimo e o botão "já comprei".

## Identidade visual

- Fontes arredondadas: **Fredoka** (títulos) e **Nunito** (texto), do Google Fonts.
- Cores: coral-terracota `#D4573F` (principal), mel `#F2B33D` (estrela e versículos), ameixa `#4A2545` (títulos e texto), sálvia `#5E9A6E` (confirmações), fundo pêssego-creme `#FFF6EC`.
- Marca: presente com laço dourado e a estrela de Belém no topo (`public/icon.svg`).
- Pensado para pessoas de mais idade: texto de 18px, botões altos e contraste forte.

## Como funciona o segredo

- O sorteio roda no servidor (Cloud Function). Nenhum celular recebe a lista de pares.
- Os pares e as mensagens ficam **criptografados** (AES-256) no banco. A chave fica no Secret Manager, então quem abre o painel do Firestore vê só texto embaralhado.
- As regras do Firestore bloqueiam qualquer acesso direto do celular. Tudo passa pela função `api`, que confere quem está pedindo.
- O organizador vê só os nomes, quantas pessoas entraram e quantas já compraram (nunca quem).
- **Reenviar acesso:** o organizador gera um link novo para quem perdeu o acesso. O acesso antigo da pessoa é cortado e ela vê um aviso, então se alguém usar isso para espiar, a pessoa percebe.
- 30 dias depois da revelação, uma rotina diária apaga os pares, as mensagens, os desejos e os pedidos de oração.

## Publicar (conta Lincoln Corp, cerca de 15 minutos)

Pré-requisito: Node 20+ instalado.

1. **Criar o projeto:** em https://console.firebase.google.com, entre com a conta Lincoln Corp e clique em *Adicionar projeto*. Pode chamar de `divino-presente`.
2. **Ativar o plano Blaze** (pagamento por uso). Ele é exigido para Cloud Functions e Secret Manager. Com uma família ou algumas centenas de grupos, o uso fica dentro da cota gratuita. Configure um alerta de orçamento de R$ 10 por segurança.
3. **Ligar o login Google:** *Authentication → Começar → Método de login → Google → Ativar*.
4. **Criar o banco:** *Firestore Database → Criar banco → modo produção*, na região `southamerica-east1` (São Paulo).
5. **Registrar o app da Web:** *Configurações do projeto → Seus apps → `</>`*. Copie os valores para `public/firebase-config.js` (apiKey, authDomain, projectId, appId).
6. **No terminal, dentro desta pasta:**
   ```bash
   npm install -g firebase-tools
   firebase login                      # conta Lincoln Corp
   firebase use --add                  # escolha o projeto criado
   cd functions && npm install && cd ..
   # chave dos pares (gere uma vez e NUNCA troque depois de um sorteio):
   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
   firebase functions:secrets:set PAIRS_KEY   # cole a chave gerada
   firebase deploy
   ```
7. O endereço do app aparece no final do deploy, por exemplo `https://divino-presente.web.app`. É esse link que você manda no grupo da família.

> Sem o `firebase-config.js` preenchido, ou abrindo com `?demo` no endereço, o app roda em **modo demonstração** (dados simulados no próprio aparelho).

## Estrutura

```
public/            app web (PWA, instala na tela inicial)
  app.js           telas e fluxo
  api-firebase.js  login Google + chamadas à função
  api-demo.js      servidor simulado para demonstração
  versiculos.js    29 versículos (Almeida Revista e Corrigida)
functions/         backend
  index.js         função "api" (todas as ações) + limpeza diária
  lib/sorteio.js   sorteio em ciclo único (ninguém tira a si mesmo)
  lib/cripto.js    AES-256-GCM
  test/            testes (npm test)
firestore.rules    bloqueia acesso direto
```

## Observações

- **Link aberto pelo WhatsApp:** no Android abre no Chrome e o login Google funciona. Se aparecer erro de login, use "abrir no navegador".
- **iPhone:** funciona no Safari. Para "instalar", toque em *Compartilhar → Adicionar à Tela de Início*.
- **Testes:** `cd functions && npm test` verifica o sorteio (ninguém tira a si mesmo, ciclo único, distribuição) e a criptografia.

## Próximas versões (ideias combinadas)

- E-mail automático com o versículo do dia e lembrete de compra
- Evitar repetir o par do ano anterior ("Repetir no ano que vem")
- Dicas de presente por faixa de preço, com links de afiliado
- Modo revelação na festa
- Plano premium para o organizador e banner discreto
