// Service worker mínimo: permite "adicionar à tela inicial".
// Não guarda dados do sorteio em cache.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
