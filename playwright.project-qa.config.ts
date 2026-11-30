import { defineConfig } from "@playwright/test";
import base from "./playwright.config";
export default defineConfig({
  ...base,
  testDir: "./tests/project-qa",
  timeout: 45000,
  outputDir: "test-results/project-qa",
  reporter: [
    ["list"],
    ["json", { outputFile: "test-results/project-qa-report.json" }],
  ],
});
