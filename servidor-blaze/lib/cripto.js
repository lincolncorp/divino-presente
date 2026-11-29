// Criptografia AES-256-GCM dos pares e das mensagens secretas.
// A chave fica no Secret Manager (PAIRS_KEY), nunca no banco.
// Quem abre o painel do Firestore vê só texto embaralhado.
const crypto = require("crypto");

function chave(base64) {
  const k = Buffer.from(base64 || "", "base64");
  if (k.length !== 32) throw new Error("PAIRS_KEY deve ter 32 bytes em base64.");
  return k;
}

function cifrar(texto, chaveB64) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", chave(chaveB64), iv);
  const enc = Buffer.concat([c.update(String(texto), "utf8"), c.final()]);
  const tag = c.getAuthTag();
  return [iv, tag, enc].map((b) => b.toString("base64")).join(".");
}

function decifrar(pacote, chaveB64) {
  const [iv, tag, enc] = String(pacote).split(".").map((p) => Buffer.from(p, "base64"));
  const d = crypto.createDecipheriv("aes-256-gcm", chave(chaveB64), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(enc), d.final()]).toString("utf8");
}

function token() {
  return crypto.randomBytes(18).toString("base64url");
}

function hash(t) {
  return crypto.createHash("sha256").update(String(t)).digest("hex");
}

module.exports = { cifrar, decifrar, token, hash };
