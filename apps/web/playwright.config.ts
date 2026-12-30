import { defineConfig, devices } from "@playwright/test";

const puerto = 4321;
const enCI = Boolean(process.env["CI"]);

export default defineConfig({
  testDir: "tests/e2e",
  globalSetup: "./tests/e2e/construir-todas.ts",
  fullyParallel: true,
  forbidOnly: enCI,
  retries: enCI ? 1 : 0,
  reporter: enCI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL: `http://localhost:${puerto}`, trace: "on-first-retry" },
  projects: [
    { name: "celular", use: { ...devices["Pixel 7"], viewport: { width: 360, height: 780 } } },
    { name: "escritorio", use: { ...devices["Desktop Chrome"] } },
  ],
  // Sirve el sitio ya construido: corra `pnpm build` antes.
  webServer: {
    command: `pnpm preview --port ${puerto}`,
    url: `http://localhost:${puerto}/`,
    reuseExistingServer: !enCI,
  },
});
