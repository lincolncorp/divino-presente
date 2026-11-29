import { firebaseConfig } from "./firebase-config.js";

const demo = new URLSearchParams(location.search).has("demo") || !firebaseConfig.apiKey;
if (demo) {
  window.App.start(window.DemoAPI);
} else {
  const { criarApi } = await import("./api-firebase.js");
  window.App.start(criarApi(firebaseConfig));
}
