import { defineConfig } from "vite";

const simulationBuildId =
  process.env.VERCEL_GIT_COMMIT_SHA ||
  process.env.CIRCLE_SHA1 ||
  process.env.GITHUB_SHA ||
  "local-development";

export default defineConfig(({ mode }) => ({
  define: {
    __UTETRIS_SIMULATION_BUILD_ID__: JSON.stringify(simulationBuildId),
    __UTETRIS_E2E_MODE__: JSON.stringify(mode === "e2e"),
  },
  root: "apps/web",
  base: "./",
  build: {
    outDir: "../../dist/web",
    emptyOutDir: true,
    sourcemap: true,
  },
}));
