// Testes funcionais do Divino Presente (Playwright).
// Rodam sobre o MODO DEMONSTRAÇÃO (?demo), sem tocar no Firebase de produção.
// Uso: npm install && npx playwright install chromium && npm test
const { defineConfig, devices } = require("@playwright/test");

const PORTA = 4173;

module.exports = defineConfig({
  testDir: "./cenarios",
  timeout: 30_000,
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: `http://127.0.0.1:${PORTA}`,
    locale: "pt-BR",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
  },
  projects: [
    { name: "android", use: { ...devices["Pixel 7"] } },
    { name: "iphone", use: { ...devices["iPhone 14"], browserName: "chromium", defaultBrowserType: "chromium" } },
  ],
  webServer: {
    command: `npx http-server ../public -p ${PORTA} -s -c-1`,
    url: `http://127.0.0.1:${PORTA}/index.html`,
    reuseExistingServer: !process.env.CI,
  },
});
