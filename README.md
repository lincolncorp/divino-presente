# Divino Presente · Amigo Secreto

Sorteio de amigo secreto em família: cada pessoa entra pelo próprio celular com a conta Google, escreve o que gostaria de ganhar, um pedido de oração e, se quiser, faixa de idade, tamanhos e o que não gosta, e depois do sorteio vê **só quem ela tirou**. Tem versículo do dia, correio secreto anônimo e o botão "já comprei".

## Identidade visual (v3)

- **Fontes:** Instrument Serif nos títulos, nomes e versículos; Inter Tight no texto. Cartões arredondados, botões em pílula e topo em destaque.
- **Tema que muda sozinho pela época**, com o mesmo processo:
  - **Natal:** a revelação cai entre 15/11 e 6/1. Verde-esmeralda, dourado e enfeites.
  - **Páscoa:** a revelação cai até 40 dias antes do domingo de Páscoa (calculado). Lilás, sol nascendo e túmulo vazio.
  - **Resto do ano:** linho editorial com azul-noite.
- **Contagem:** número grande de dias até a revelação, com barra de progresso.
- **Oração:** botão "Orei hoje" e sequência de dias, guardados só no celular.
- Inspiração: pins do Pinterest de apps de oração e Bíblia, de Natal e de Páscoa.

## Identidade visual (v1, histórico)

- Interface no padrão do **Giro Design System** (Zanthus): fonte **Figtree** (400/500/700), cantos de 8px, bordas de 1px, superfícies sem sombra, botões filled/outlined/text, campos de 44px, chips em pílula e switch.
- Cores: coral-terracota `#D4573F` (principal), mel `#F2B33D` (estrela e versículos), ameixa `#4A2545` (títulos e texto), sálvia `#5E9A6E` (confirmações), fundo pêssego-creme `#FFF6EC`.
- Marca: presente com laço dourado e a estrela de Belém no topo (`public/icon.svg`).
- Ajustes para pessoas de mais idade: texto de 17px, botões principais de 52px e contraste forte.

## Como funciona o segredo (plano grátis Spark)

- O sorteio roda no celular do organizador. Os pares vão direto para o banco (Firestore), e o celular não guarda nada: a lista fica só na memória durante o sorteio e é descartada.
- As **regras do Firestore** (`firestore.rules`) garantem que:
  - cada par só é lido por quem tirou (nem o organizador consegue ler os outros);
  - desejos, tamanhos e oração de alguém só são lidos pela própria pessoa e por quem a tirou;
  - o correio secreto só é lido pelos dois lados, e não guarda quem tirou;
  - o organizador vê só **quantos** já compraram, nunca quem tirou quem.
- **Refazer sorteio:** o organizador pode sortear de novo. Os pares antigos são substituídos, e as mensagens e os "já comprei" são apagados.
- 30 dias depois da revelação, quando o organizador abre o grupo, o app apaga pares, perfis, mensagens e compras.
- **Limite honesto:** no instante do sorteio, o celular do organizador "sabe" os pares. O app não mostra, mas alguém com conhecimento técnico poderia ver pelo navegador. Para segredo total (o sorteio no servidor), use a versão em `servidor-blaze/`, que exige o plano Blaze.
- As regras têm 39 testes de ataque no emulador do Firebase, todos barrados corretamente, e o sorteio foi testado com até 60 pessoas.

## Publicar (plano grátis, sem cartão)

1. **Criar o projeto** no console do Firebase (conta Lincoln Corp): `divino-presente`.
2. **Authentication → Método de login → Google → Ativar.**
3. **Firestore Database → Criar banco**, modo produção, região `southamerica-east1`.
4. **Configurações do projeto → Seus apps → `</>`** e copiar a configuração para `public/firebase-config.js`.
5. No terminal:
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase use divino-presente
   firebase deploy --only hosting,firestore
   ```
6. O endereço do app é `https://divino-presente.web.app`.

> Sem o `firebase-config.js` preenchido, ou com `?demo` no endereço, o app roda em **modo demonstração**.

## Estrutura

```
public/            app web (PWA, instala na tela inicial)
  app.js           telas e fluxo
  api-firebase.js  login Google + Firestore (sorteio no celular do organizador)
  api-demo.js      servidor simulado para demonstração
  versiculos.js    29 versículos (Almeida Revista e Corrigida)
firestore.rules    regras de segurança (quem pode ler o quê)
servidor-blaze/    versão com sorteio no servidor (exige plano Blaze), para o futuro
```

## Regra fundamental: grupos nunca se misturam

Tudo de um grupo (participantes, nomes da lista, desejos, crianças, pares, correio, compras, e-mails) fica **dentro** do próprio grupo no banco, e as regras exigem que quem lê ou grava **participe daquele grupo**. Isso é verificado em toda publicação por:
- **Testes de regras `[isolamento]`:** organizador de um grupo não sorteia, não lê nem grava em outro; responsável não age por criança de outro grupo; ninguém se vincula a nome de outro grupo.
- **Teste funcional `isolamento.spec.js`:** dois grupos do mesmo organizador, com desejos, criança, pessoas e sorteio separados.
- **Ponta a ponta real:** o mesmo organizador com dois grupos e pessoas diferentes. O sorteio do B só envolve o B, os desejos do A ficam intactos, e quem é do B não vê nada do A.

## Lista de nomes do organizador ("Sou eu")

- **Cadastro pelo organizador:** ao criar o grupo, ou depois no cartão "Cadastrar nomes na lista", o organizador escreve os nomes, um por linha.
- **Quem abre o link:** entra com o Google, vê **"Ache seu nome na lista"** e toca em **"Sou eu: Tio João"**. Se não achar o nome, entra informando como a família o chama.
- **Confirmação de entrada:** ao entrar, a pessoa vê uma tela grande "🎉 Pronto, Tia Rosa! Você entrou no sorteio" com o nome do grupo, e o app já a leva para a lista de desejos. Até o sorteio, o grupo mostra no topo o cartão verde "✅ Você está participando!" com o nome dela.
- **Acompanhamento:** o organizador vê quem ainda não se identificou e o e-mail de quem já entrou. O e-mail é visível só para ele.
- **Ajuda:** o organizador tem o botão **"❓ Como funciona"**, com os dois jeitos de cadastrar, as crianças, o sorteio e as correções. Quem está chegando tem o botão **"❓ Como participar"**: como achar o nome, preencher os desejos, cadastrar os filhos (sem duplicar um nome que já está na lista) e o que fazer depois do sorteio.
- **Correções:** o organizador pode **remover** alguém da lista, o que também desfaz quem tocou no nome errado.
- **Sorteio:** só libera quando todos os nomes cadastrados tiverem se identificado (ou forem removidos).

## Crianças e pessoas sem celular (responsável)

- **Pelo organizador, antes de todos entrarem:** ele coloca o nome da criança na lista e toca em **"👶 Responsável"** ao lado do nome para escolher quem cuida dela, que pode ser alguém que ainda nem entrou. Atalho na lista de nomes: `Joãozinho > Éber`. A criança não aparece para "Sou eu". Quando o responsável abre o link, ela passa a ser dele automaticamente, e o sorteio só libera depois disso.
- **Como adicionar:** qualquer participante pode adicionar até 4 pessoas no cartão "Crianças e quem não tem celular". Elas ficam **vinculadas a ele (o responsável)**.
- **O que o responsável faz:** com o seletor **"Ver como"**, preenche os desejos da criança, vê quem ela tirou, marca "já comprei" e usa o correio secreto por ela.
- **Na lista do grupo:** aparece "Joãozinho (responsável: Éber)", o que também diferencia nomes iguais.
- **No sorteio:** a criança **nunca tira o próprio responsável**, senão ele descobriria quem o tirou.
- **Segurança:** as regras garantem que só o responsável vê o par e os dados da criança, e que ninguém consegue "pegar" a criança de outra pessoa. Isso é coberto pelos testes de regras.

## Sugestões de presente (afiliados)

Quando a pessoa vê quem tirou, o app mostra até 4 **ideias de presente** com link para o Mercado Livre:
- **Como escolhe:** compara as palavras da lista de desejos, a faixa de idade, o valor do grupo e o "evite" com um catálogo (`public/sugestoes.js`). Tudo acontece no próprio celular.
- **Privacidade:** o link é sempre um link fixo do catálogo. Nunca leva o nome da pessoa, o texto dos desejos, o tamanho, o pedido de oração ou o código do grupo. O link sai com `noreferrer`, então o Mercado Livre não sabe de qual grupo veio o clique. Isso é garantido por testes funcionais.
- **Transparência:** aparece o aviso "Links de parceiros: o app pode receber uma pequena comissão".

**Para ganhar comissão no Mercado Livre:**
1. Cadastre-se no Programa de Afiliados e Criadores do Mercado Livre.
2. Em afiliados.mercadolivre.com.br, vá em **Ferramentas → Gerador de link** e crie a etiqueta `divinopresente`.
3. Para cada item do catálogo, abra um produto bom e barato no Mercado Livre, cole a URL no gerador e copie o link gerado.
4. Cole no campo `link` do item em `public/sugestoes.js` e publique (`publicar.cmd`).

Enquanto o `link` estiver vazio, o botão abre a busca comum, sem comissão. O Mercado Livre orienta compartilhar links de **produtos individuais ou listas de afiliados**, por isso o catálogo usa um produto por item.

**TikTok Shop:** no Brasil, gerar links de afiliado exige pelo menos 1.000 seguidores e a verificação de idade. Quando a conta estiver aprovada, basta acrescentar um campo `tiktok` aos itens do catálogo.

## E-mail dos usuários

Ao entrar com o Google, o app guarda o nome e o e-mail da conta em `usuarios/{uid}`. Só a própria pessoa lê esse documento: nem o organizador nem os outros participantes. As regras também impedem gravar um e-mail diferente do da conta. Ele servirá para lembretes por e-mail no futuro. Se o app abrir ao público, isso precisa constar na política de privacidade (LGPD).

## Testes

**Funcionais (Playwright)**, pasta `testes-funcionais/`. Rodam no modo demonstração, em tela de Android e de iPhone:
```bash
cd testes-funcionais
npm install
npx playwright install chromium
npm test            # ou: npm run test:ver   (abre o navegador para assistir)
```
Cobrem:
- **Links recebidos:** quem abre o convite deslogado vê só "Entrar com Google", **nunca** tela de criar senha, e-mail/senha ou cadastro. Depois do login cai direto no grupo; quem já participa não vê a entrada de novo; link depois do sorteio, link de grupo inexistente e link quebrado também estão cobertos.
- **Links compartilhados:** o convite do WhatsApp leva o link certo e o versículo, e a mensagem do dia não revela pares.
- **Novo acesso:** o link funciona uma vez só, e o acesso antigo é avisado.
- **Sorteio:** ninguém tira a si mesmo, todos são tirados, o organizador não vê os pares, só o organizador sorteia e o mínimo é de 3 pessoas.
- **Desejos, correio e compras:** faixa, tamanhos e "evite" chegam a quem tirou; o correio secreto é anônimo; o "já comprei" aparece só como contagem; refazer o sorteio zera as mensagens e as compras.
- **Qualidade:** nenhuma tela com campo de senha, sem rolagem lateral no celular, botões de 44px ou mais, sem erros no console e proteção contra nome com código HTML.

**Ponta a ponta (app real + Firebase em emulador)**, pasta `testes-e2e/`: login Google simulado, Firestore e regras de verdade; organizador cria, convidados entram pelo link, sorteio e revelação. Rode antes de publicar.

**Regras de segurança**, pasta `testes-regras/` (emulador do Firebase, precisa de Java): `cd testes-regras && npm install && npm test`.

## Observações

- **Link aberto pelo WhatsApp:** no Android abre no Chrome e o login Google funciona. Se aparecer erro de login, use "abrir no navegador".
- **iPhone:** funciona no Safari. Para "instalar", toque em *Compartilhar → Adicionar à Tela de Início*.
- **Testes:** `cd servidor-blaze && npm test` verifica o sorteio (ninguém tira a si mesmo, ciclo único, distribuição).

## Atualização sozinha e lembretes

- **Grupo ao vivo:** com o grupo aberto, o app escuta mudanças (sorteio feito, alguém entrou ou saiu) e atualiza sozinho. Se a pessoa estiver digitando, só aparece um aviso.
- **🔔 Lembretes:** cartão para ligar as notificações (Web Push / Firebase Cloud Messaging). O token fica em `dispositivos/{uid}`, que só a própria pessoa lê. O envio é feito pelo robô em `lembretes/` (GitHub Actions); veja `lembretes/README.md`.
- **Aviso "Baixe o app":** fica desligado até o app estar publicado (`LINK_PLAY` em `app.js`). Nunca aparece dentro do app (`?origem=app`).
- **Homologação:** `publicar-hml.cmd` publica só o site de teste `divino-presente-hml.web.app`, a partir do ramo `homologacao`. `publicar.cmd` publica a produção a partir do `main`.

## Próximas versões (ideias combinadas)

- Push diário (versículo + contagem) via GitHub Actions + Firebase Cloud Messaging, grátis

- E-mail automático com o versículo do dia e lembrete de compra
- Evitar repetir o par do ano anterior ("Repetir no ano que vem")
- Dicas de presente por faixa de preço, com links de afiliado
- Modo revelação na festa
- Plano premium para o organizador e banner discreto
