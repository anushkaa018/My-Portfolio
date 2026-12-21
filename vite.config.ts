import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

export default defineConfig(({ mode }) =>
  mode === "web"
    ? { build: { outDir: "dist-web" } }
    : { plugins: [viteSingleFile()] },
);
