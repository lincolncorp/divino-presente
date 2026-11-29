// Service worker: permite "adicionar à tela inicial" e recebe os lembretes (Firebase Cloud Messaging).
// Não guarda dados do sorteio em cache.
importScripts(
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js",
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js",
);
firebase.initializeApp({
  apiKey: "AIzaSyAUsvghnRg6ah5EBxERZbowwf9iBdkL8rA",
  authDomain: "divino-presente.firebaseapp.com",
  projectId: "divino-presente",
  messagingSenderId: "81318080667",
  appId: "1:81318080667:web:b1872e917d1e447c8d563e",
});
// Mensagens com "notification" são mostradas pelo próprio Firebase; o toque abre o link enviado (fcm_options.link).
firebase.messaging();

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
