// Disjuntor de custo do Divino Presente.
//
// O orçamento do Google Cloud (R$ 50/mês, com aviso por e-mail em 40% = R$ 20 e em 100%)
// publica o gasto do mês no tópico Pub/Sub "orcamento-divino" várias vezes ao dia.
// Quando o gasto chega ao valor do orçamento, esta função DESLIGA o faturamento do projeto:
// o app volta a ter só a cota grátis (como no plano Spark) e a conta nunca passa do teto.
// Para religar: Firebase › Utilização e faturamento › vincular a conta de faturamento de novo.
//
// Permissão necessária: a conta de serviço da função precisa do papel
// "Gerente de faturamento do projeto" (roles/billing.projectManager) neste projeto.

const { onMessagePublished } = require("firebase-functions/v2/pubsub");
const { logger } = require("firebase-functions");
const { CloudBillingClient } = require("@google-cloud/billing");

const TOPICO = "orcamento-divino";

exports.disjuntorCusto = onMessagePublished({ topic: TOPICO, region: "southamerica-east1", maxInstances: 1 }, async (evento) => {
  const d = evento.data.message.json || {};
  const gasto = Number(d.costAmount), teto = Number(d.budgetAmount);
  if (!Number.isFinite(gasto) || !Number.isFinite(teto) || teto <= 0) {
    logger.warn("Mensagem de orçamento sem valores", d);
    return;
  }
  logger.info(`Gasto do mês: ${gasto} ${d.currencyCode || ""} de ${teto}`);
  if (gasto < teto) return;

  const projeto = process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT;
  const nome = `projects/${projeto}`;
  const cliente = new CloudBillingClient();
  const [info] = await cliente.getProjectBillingInfo({ name: nome });
  if (!info.billingEnabled) { logger.info("Faturamento já está desligado."); return; }
  await cliente.updateProjectBillingInfo({ name: nome, projectBillingInfo: { billingAccountName: "" } });
  logger.error(`DISJUNTOR: gasto ${gasto} atingiu o teto ${teto}. Faturamento do projeto ${projeto} desligado.`);
});
