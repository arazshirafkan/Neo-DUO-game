import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

function resolveBasePath(value: string | undefined): string {
  const configured = value?.trim() || "/";
  const rooted = configured.startsWith("/") ? configured : `/${configured}`;
  return rooted.endsWith("/") ? rooted : `${rooted}/`;
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  return {
    base: resolveBasePath(env.VITE_BASE_PATH),
    plugins: [react()],
    build: { target: "es2022", sourcemap: true, assetsDir: "assets" },
    test: {
      environment: "jsdom",
      setupFiles: ["./src/test/setup.ts"],
      include: ["src/**/*.test.{ts,tsx}"],
      css: true,
    },
  };
});
