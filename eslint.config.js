import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";

const crossFeatureInternalPatterns = [
  {
    regex:
      "^(?:\\.\\./)+(?!\\.\\./)(?!\\.\\.$)[^/]+/(?:domain|application|infrastructure|ui)(?:/|$)",
    message:
      "Do not import another feature's internals (ADR 0005). Import only its public index.ts.",
  },
  {
    regex: "(?:^|/)features/[^/]+/(?:domain|application|infrastructure|ui)(?:/|$)",
    message:
      "Do not import another feature's internals (ADR 0005). Import only its public index.ts.",
  },
  {
    group: [
      "@features/*/*",
      "!@features/*/index",
      "!@features/*/index.js",
      "!@features/*/index.ts",
    ],
    message:
      "Do not import another feature's internals (ADR 0005). Import only its public index.ts.",
  },
];

const domainForbiddenPatterns = [
  {
    group: ["firebase", "firebase/*", "firebase*"],
    message: "Domain layer must not import Firebase SDKs (ADR 0005).",
  },
  {
    group: ["workbox", "workbox*"],
    message: "Domain layer must not import Workbox (ADR 0005).",
  },
  {
    group: ["../infrastructure/**", "../ui/**", "../application/**"],
    message:
      "Domain layer must not depend on application, infrastructure, or UI layers (ADR 0005).",
  },
  {
    group: ["../*/*", "../../features/**"],
    message: "Domain layer must not import other features (ADR 0005).",
  },
  ...crossFeatureInternalPatterns,
];

const applicationForbiddenPatterns = [
  {
    group: ["firebase", "firebase/*", "firebase*"],
    message: "Application layer must not import Firebase SDKs (ADR 0005).",
  },
  {
    group: ["workbox", "workbox*"],
    message: "Application layer must not import Workbox (ADR 0005).",
  },
  {
    group: ["../infrastructure/**", "../ui/**"],
    message:
      "Application layer must not depend on infrastructure or UI layers (ADR 0005).",
  },
  {
    group: ["../*/*", "!../domain/**", "../../features/**"],
    message: "Application layer must not import other features (ADR 0005).",
  },
  ...crossFeatureInternalPatterns,
];

export default tseslint.config(
  {
    ignores: [
      "dist/**",
      "node_modules/**",
      "playwright-report/**",
      "test-results/**",
      "prototype-glass/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: [
      "eslint.config.js",
      "vite.config.ts",
      "vitest.config.ts",
      "playwright.config.ts",
    ],
    languageOptions: {
      globals: globals.node,
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    files: ["src/pwa/service-worker.ts"],
    languageOptions: {
      globals: globals.serviceworker,
    },
  },
  {
    files: ["src/**/*.test.ts", "tests/**/*.ts"],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
  },
  {
    files: ["src/features/*/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: crossFeatureInternalPatterns,
        },
      ],
    },
  },
  {
    files: ["src/features/*/application/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: applicationForbiddenPatterns,
        },
      ],
    },
  },
  {
    files: ["src/features/*/domain/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: domainForbiddenPatterns,
        },
      ],
    },
  },
);
