import { defineConfig } from "eslint/config";
import coreWebVitals from "eslint-config-next/core-web-vitals";

export default defineConfig([
  ...coreWebVitals,
  { rules: { "@next/next/no-img-element": "off" } },
]);
