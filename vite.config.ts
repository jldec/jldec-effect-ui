import { plugin as htmlServer } from "@effect/ui/html/HtmlServerVite"
import { markdown } from "@effect/ui/html/MarkdownVite"
import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "vite"
import { Iframe, PageFrontmatter } from "./src/content/frontmatter.ts"

export default defineConfig({
  build: {
    // The client chunk includes every post so navigation does not fetch HTML.
    chunkSizeWarningLimit: 1024
  },
  plugins: [
    tailwindcss(),
    markdown({ frontmatter: PageFrontmatter, islands: { Iframe } }),
    htmlServer({ entry: "/src/entry.server.ts" })
  ]
})
