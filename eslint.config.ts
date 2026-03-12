import js from "@eslint/js";
import reactPlugin from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import prettierConfig from "eslint-config-prettier";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["build/", ".react-router/", "node_modules/"] },
  js.configs.recommended,
  tseslint.configs.recommended,
  reactPlugin.configs.flat.recommended,
  reactPlugin.configs.flat["jsx-runtime"],
  reactHooks.configs.flat["recommended-latest"],
  prettierConfig,
  {
    settings: {
      react: { version: "detect" },
    },
    rules: {
      "react/prop-types": "off",
      // Empty destructuring `({}: SomeType)` is idiomatic in React Router for typing unused args
      "no-empty-pattern": "off",
    },
  },
);
