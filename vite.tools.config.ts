import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import path from "path"
import { compression } from "vite-plugin-compression2"
import { POLICY } from "./src/presentation/tool/policy"

/**
 * The tools are built after the site, on their own: sharing chunks with it
 * would add weight to the pages of the portfolio.
 */
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "tools-policy",
      transformIndexHtml: (html) =>
        html.replace(
          "<!-- policy -->",
          `<meta http-equiv="Content-Security-Policy" content="${POLICY}" />`
        ),
    },
    // What the offline worker keeps; the prerenderer reads it and removes it.
    {
      name: "tools-files",
      generateBundle(_, bundle) {
        this.emitFile({
          type: "asset",
          fileName: "tools.files.json",
          source: JSON.stringify(
            Object.keys(bundle).filter((file) => file.startsWith("assets/"))
          ),
        })
      },
    },
    compression({ algorithms: ["gzip"], exclude: /\.html$/ }),
    compression({ algorithms: ["brotliCompress"], exclude: /\.html$/ }),
  ],
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
  // The site's build has already put these in place.
  publicDir: false,
  build: {
    emptyOutDir: false,
    assetsInlineLimit: 0,
    rollupOptions: {
      input: ["limpa-log.html", "rastro.html"].map((page) =>
        path.resolve(__dirname, page)
      ),
    },
  },
})
