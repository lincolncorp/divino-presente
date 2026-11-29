# Teste ponta a ponta (app real + Firebase em emulador)

Roda o app de verdade (login Google, Firestore e regras) nos emuladores do Firebase,
simulando organizador e convidados abrindo o link. Pega erros que o modo demonstração não pega.

```bash
npm install -g firebase-tools          # precisa de Java instalado
cd testes-funcionais && npm install && npx playwright install chromium && cd ..
firebase emulators:exec --config firebase.e2e.json --only auth,firestore,hosting --project demo-dp "node testes-e2e/fluxo-real.mjs"
```
Rode antes de cada publicação.
