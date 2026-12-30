import { defineConfig } from "vitest/config"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import path from "path"
import { execSync } from "node:child_process"
import { compression } from "vite-plugin-compression2"
import { ViteImageOptimizer } from "vite-plugin-image-optimizer"

/** Shown by `deploy --status`; Vercel builds have no git checkout to ask. */
const buildCommit = (
  process.env.VERCEL_GIT_COMMIT_SHA ?? execSync("git rev-parse HEAD").toString()
).slice(0, 7)

export default defineConfig({
  define: { __BUILD_COMMIT__: JSON.stringify(buildCommit) },
  plugins: [
    react(),
    tailwindcss(),
    // The dev server knows /limpa-log and /rastro; this adds the other languages.
    {
      name: "tools-languages",
      configureServer(server) {
        server.middlewares.use((request, _response, next) => {
          request.url = request.url?.replace(
            /^\/(?:pt|es|fr|zh)\/(limpa-log|rastro)(?=\?|$)/,
            "/$1.html"
          )
          next()
        })
      },
    },
    ViteImageOptimizer({
      jpg: { quality: 80 },
      jpeg: { quality: 80 },
      png: { quality: 80, compressionLevel: 9 },
      webp: { quality: 80 },
      svg: { multipass: true },
    }),
    // Pages are prerendered after this step, so compressing HTML here would
    // leave stale copies behind.
    compression({ algorithms: ["gzip"], exclude: /\.html$/ }),
    compression({ algorithms: ["brotliCompress"], exclude: /\.html$/ }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}", "scripts/**/*.test.mjs"],
  },
  // Each experiment is a chunk of its own, which only module workers can load.
  worker: { format: "es" },
  build: {
    // Tiny images would be inlined into the page chunk; they cache better alone.
    assetsInlineLimit: 0,
    // Read by scripts/prerender.mjs to preload each page's chunk.
    manifest: true,
    modulePreload: {
      // Only the home page opens the immersive mode, and it already has all the
      // rest: listing it again is weight before the first paint.
      resolveDependencies: (file, dependencies) =>
        file.includes("immersive-")
          ? dependencies.filter((name) => /immersive|diorama/i.test(name))
          : dependencies,
    },
    rollupOptions: {
      output: {
        // Told apart by the budget and by the tests of what loads when.
        chunkFileNames: ({ facadeModuleId }) =>
          facadeModuleId?.includes("/immersive/")
            ? "assets/immersive-[name]-[hash].js"
            : "assets/[name]-[hash].js",
        manualChunks(id) {
          if (
            /node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//.test(
              id
            )
          ) {
            return "react-vendor"
          }
        },
      },
    },
  },
})
