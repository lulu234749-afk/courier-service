// eslint.config.mjs
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import nextPlugin from "@next/eslint-plugin-next";
import reactHooks from "eslint-plugin-react-hooks";

export default [
  // Ignore build + dependency folders
  {
    ignores: [
      ".next/**",
      "node_modules/**",
      "dist/**",
    ],
  },

  // Base ESLint + TypeScript + Next.js configs
  js.configs.recommended,
  ...tseslint.configs.recommended,

  {
    // Register plugins
    plugins: {
      "@next/next": nextPlugin,
      "react-hooks": reactHooks,
    },

    // languageOptions: set parser options and global variables (no `env` here)
    languageOptions: {
      parserOptions: {
        ecmaVersion: 2022,
        sourceType: "module",
      },
      // Declare globals expected in both Node and browser contexts:
      globals: {
        // Node + runtime
        process: "readonly",
        console: "readonly",
        // Timers / window / DOM
        setTimeout: "readonly",
        clearTimeout: "readonly",
        setInterval: "readonly",
        clearInterval: "readonly",
        window: "readonly",
        document: "readonly",
        localStorage: "readonly",
        sessionStorage: "readonly",
        fetch: "readonly",
      },
    },

    rules: {
      // General rules
      "react/no-unescaped-entities": "off",

      // TypeScript rules
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/ban-ts-comment": "off",
      "@typescript-eslint/no-empty-object-type": "warn",
      "@typescript-eslint/no-unsafe-function-type": "warn",

      // Next.js rules
      "@next/next/no-img-element": "warn",
      "@next/next/no-html-link-for-pages": "warn",

      // React Hooks rules
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
    },
  },
];
