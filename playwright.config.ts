import { defineConfig, devices } from "@playwright/test";

function readIsCI(): boolean {
  const candidate: unknown = globalThis;
  if (
    typeof candidate !== "object" ||
    candidate === null ||
    !("process" in candidate)
  ) {
    return false;
  }
  const proc = candidate.process;
  if (typeof proc !== "object" || proc === null || !("env" in proc)) {
    return false;
  }
  const env = proc.env;
  return (
    typeof env === "object" && env !== null && "CI" in env && Boolean(env.CI)
  );
}

const isCI = readIsCI();

export default defineConfig({
  testDir: "./tests/browser",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: "http://127.0.0.1:4173",
    serviceWorkers: "allow",
  },
  webServer: {
    command: "npm run preview",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: !isCI,
    timeout: 30000,
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
    },
  ],
});
