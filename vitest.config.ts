import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["{apps,packages,workers}/*/tests/unit/**/*.test.ts"],
  },
});
