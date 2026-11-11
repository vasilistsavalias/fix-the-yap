import globals from "globals";

export default [
  { ignores: ["dist/**", "coverage/**", "node_modules/**", ".agents/**", ".claude/**", ".codex/**", ".gemini/**", "conductor/**", "for_ais/**"] },
  {
    files: ["src/**/*.js", "tests/browser-harness/**/*.js"],
    languageOptions: { ecmaVersion: 2023, sourceType: "module", globals: { ...globals.browser, chrome: "readonly" } },
    rules: { "no-unused-vars": ["error", { argsIgnorePattern: "^_" }], "no-undef": "error", eqeqeq: "error" }
  },
  {
    files: ["tests/**/*.js", "tools/**/*.mjs"],
    languageOptions: { ecmaVersion: 2023, sourceType: "module", globals: { ...globals.node } },
    rules: { "no-unused-vars": ["error", { argsIgnorePattern: "^_" }], "no-undef": "error", eqeqeq: "error" }
  }
];
