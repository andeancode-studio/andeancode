// Presupuesto de rendimiento (D-013): perfil de celular, mediana de 3 corridas.
// En local usa el Chromium de Playwright, para no depender del Chrome instalado. En GitHub usa el
// Chrome del servidor: allí el de Playwright no puede arrancar con su aislamiento (sandbox).
if (!process.env.CI) {
  process.env.CHROME_PATH ||= require("@playwright/test").chromium.executablePath();
}

module.exports = {
  ci: {
    collect: {
      startServerCommand: "pnpm preview --port 4322",
      startServerReadyPattern: "localhost:4322",
      // El inicio y la ficha más pesada.
      url: ["http://localhost:4322/", "http://localhost:4322/ejemplos/formon/"],
      numberOfRuns: 3,
      settings: {
        formFactor: "mobile",
        throttlingMethod: "simulate",
        throttling: { cpuSlowdownMultiplier: 4, rttMs: 150, throughputKbps: 1638.4 },
        // Sin PUBLIC_SITIO la página lleva noindex (D-037), y así se construye aquí.
        skipAudits: ["is-crawlable"],
      },
    },
    assert: {
      aggregationMethod: "median",
      assertions: {
        "categories:performance": ["error", { minScore: 0.95 }],
        "categories:accessibility": ["error", { minScore: 1 }],
        "categories:best-practices": ["error", { minScore: 1 }],
        "categories:seo": ["error", { minScore: 1 }],
        "largest-contentful-paint": ["error", { maxNumericValue: 2000 }],
        "cumulative-layout-shift": ["error", { maxNumericValue: 0.05 }],
        "total-blocking-time": ["error", { maxNumericValue: 200 }],
        "resource-summary:total:size": ["error", { maxNumericValue: 500000 }],
      },
    },
    upload: { target: "filesystem", outputDir: "./.lighthouseci" },
  },
};
