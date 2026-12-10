import { firebaseConfig } from "./firebase-config.js?v=202612100300";

const demo = new URLSearchParams(location.search).has("demo") || !firebaseConfig.apiKey;
// ?emulador (só em localhost) usa o app real contra os emuladores do Firebase
if (demo) {
  window.App.start(window.DemoAPI);
} else {
  const { criarApi } = await import("./api-firebase.js?v=202612100300");
  window.App.start(criarApi(firebaseConfig));
}
