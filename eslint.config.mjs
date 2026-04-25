// ESLint 9 Flat Config - Next.js 16 + TypeScript 호환
import js from "@eslint/js";
import tsPlugin from "@typescript-eslint/eslint-plugin";
import tsParser from "@typescript-eslint/parser";
import globals from "globals";

export default [
  js.configs.recommended,
  {
    files: ["**/*.ts", "**/*.tsx"],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
        ecmaFeatures: { jsx: true },
      },
      globals: {
        // 브라우저 전역 변수 포함 (HTMLElement 등)
        ...globals.browser,
        // Next.js/React 전역 변수
        React: "readonly",
      },
    },
    plugins: {
      "@typescript-eslint": tsPlugin,
    },
    rules: {
      // no-unused-vars 기본 규칙 비활성화 (TypeScript 버전으로 대체)
      "no-unused-vars": "off",
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
      "@typescript-eslint/no-explicit-any": "warn",
      "no-console": "warn",
      // React 17+ JSX Transform을 사용하므로 React import 불필요
      "no-undef": "off",
    },
  },
  {
    // 빌드 출력 및 설정 파일 제외
    ignores: [".next/**", "node_modules/**", "out/**"],
  },
];
