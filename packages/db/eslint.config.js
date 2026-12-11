import { config } from "@repo/eslint-config/base";

export default [
  ...config,
  {
    files: ["prisma/**"],
    rules: {
      "no-console": "off",
      "turbo/no-undeclared-env-vars": "off",
    },
  },
];
