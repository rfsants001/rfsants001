import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://rfsants001.github.io",
  base: "/rfsants001/",
  trailingSlash: "always",
  output: "static",
  build: { assets: "static" },
});
