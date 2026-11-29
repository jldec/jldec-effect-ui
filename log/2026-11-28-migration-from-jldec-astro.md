# Migration from jldec-astro

Port [jldec-astro](../jldec-astro) to Effect UI. Keep the live site on Astro until this app serves the same URLs.

Reference clones, current as of this file:

- `../effect-ts/ui` at `9d672abe745c`
- `../effect-ts/effect` at `669d2143ee6c` (`effect` 4.1.7)

Read those trees, not memory of the API. Start with `../effect-ts/ui/LLMS.md`, `ai-docs/src/10_ui/47_markdown.ts`, `examples/domains` (server render and prerender), and `examples/routing`. `~/Desktop/astro-to-effect-ui-migration-plan.md` is the generic brief. This file is the plan for this site.

## What to preserve

- Public URLs: `/`, `/blog`, `/blog/<slug>`, `/404`, plus `public/_redirects`.
- Extensionless paths and no trailing slash (`trailingSlash: 'never'`, `build.format: 'file'`).
- Markdown in `content/`, images beside the posts, drafts hidden in production.
- Tailwind prose layout, splash images, prev/next posts, prefetch and preload.
- Cloudflare Workers static assets.
- Cache rules in `public/_headers`. Site origin `https://jldec.me`.

`jldec-astro` stays the content source until cutover. Copy files into this repo and flatten frontmatter in the copy. Edit a post body only when the markdown parser rejects it.

## Tooling

Match `jldec-astro`:

- `packageManager`: `pnpm@11.5.2`
- `engines.node`: `>=22.12.0`
- `pnpm-workspace.yaml`: `allowBuilds` denies `esbuild` and `workerd`
- Prettier settings live in `package.json`

`@effect/ui` is not on npm. Install the snapshot that matches the clone, and `effect` from npm:

```sh
pnpm add effect@^4.1.7 \
  @effect/ui@https://pkg.pr.new/Effect-TS/ui/@effect/ui@9d672abe745c
pnpm add -D typescript vite @tailwindcss/vite tailwindcss @tailwindcss/typography wrangler
```

Re-pin the `@effect/ui` URL when `../effect-ts/ui` moves. Do not `file:`-link either monorepo. After install, add an `AGENTS.md` that points at `node_modules/@effect/ui/AGENTS.md`.

`tsconfig.json` needs `strict` and `exactOptionalPropertyTypes`. Add `@effect/ui/html/MarkdownContent` and `@effect/ui/html/HtmlServerViteDocument` to `compilerOptions.types`.

## App shape

Follow `examples/domains`.

```
index.html                 # <!--app-html--> marker
vite.config.ts             # tailwindcss(), HtmlServerVite.plugin, markdown()
src/entry.client.ts        # HtmlHydrate + BrowserRouter
src/entry.server.ts        # layerHttp + prerender
src/routes.ts              # Route.union
src/App.ts
src/components/            # Layout, Menu, MarkdownPage
src/content/frontmatter.ts # Schema.Struct of string fields for markdown()
content/                   # copy of jldec-astro/content, frontmatter flattened
public/                    # favicon, redirects, headers, image-enlarge.js
wrangler.jsonc
```

`HtmlServerVite.plugin({ entry: "/src/entry.server.ts" })` renders in dev and writes `<path>.html` on build (`index.html` only for a path that ends in `/`). Set an absolute Vite `base` so nested pages still load `/assets/…`. `vite build` imports the server entry in Node to read `prerender`, so that module must stay Node-importable even when the production host is a Worker.

Routes:

| Path | Source |
| --- | --- |
| `/` | `content/index.md` |
| `/blog` | `content/blog/index.md` plus posts sorted by `date` |
| `/blog/:slug` | each post except `index` and production drafts |
| `/*` | 404 |

`export const prerender` lists every one of those URLs, discovered from `content/` at build time.

On Cloudflare, serve the client `dist` as assets with `html_handling: "drop-trailing-slash"` so `/blog/mcp` maps to `blog/mcp.html`. Use a new Worker name until the HTML matches production.

## Content pipeline

Import the copied `.md` files through `markdown()` from `@effect/ui/html/MarkdownVite`. One plugin, one `Schema.Struct` of string fields in `src/content/frontmatter.ts`. Every key is `Schema.optionalKey(Schema.String)`. A field the struct does not list fails the build. Render with `Markdown.view`. `frontmatter` on the module is the flat string record.

The plugin accepts one `key: value` string per line. Nesting, lists, and multi-line values fail the parse. Rewrite frontmatter in this repo's copy. Leave `jldec-astro` unchanged.

| Astro field | Flat field |
| --- | --- |
| `title`, `date`, `description`, `excerpt`, `twitter`, `siteurl`, `name`, `sortby` | same key, one line |
| `draft: true` | `draft: true` (the value is the string `"true"`) |
| `splash.image` or `splashimage` | `splashimage: images/bridge.webp` |
| `splash` with only a comment | omit `splashimage` |
| `navlinks`, `sociallinks` | one JSON array on that key |
| `layout` | drop it; the route chooses the page |

Collapse a multi-line `excerpt: \|` block onto one `excerpt:` line, spaces between lines. Keep dates as `YYYY-MM-DD`.

Homepage links, one line:

```yaml
navlinks: [{"text":"Home","href":"/","icon":"home"},{"text":"Writings","href":"/blog"}]
sociallinks: [{"text":"X","href":"https://x.com/jldec","icon":"twitter"},{"text":"GitHub","href":"https://github.com/jldec","icon":"github"},{"text":"Linkedin","href":"https://www.linkedin.com/in/jldec/","icon":"linkedin"},{"text":"Email","href":"mailto:jurgen@jldec.me","icon":"email"}]
```

The page decodes `navlinks` and `sociallinks` with `Schema.parseJson`. Treat `draft` as published unless the string is `"true"`.

The parser also rejects raw HTML, reference-style links and images, footnotes, and task lists. Inline images and links are allowed when the URL is relative or `http`, `https`, `mailto`, or `tel`.

Before the full import, scan `content/**/*.md` and list files the parser rejects. Expected hits include raw HTML on the homepage (`<a class="button">`), a few `<iframe>` embeds, and posts that paste HTML in a way the parser sees outside a fence. Fix those in the copy: turn an iframe into `::Iframe{src="…" title="…"}`, or rewrite other raw HTML as Markdown. Leave fenced code alone.

Images stay next to the posts (`content/blog/images/…`). The image view resolves a relative URL to a Vite asset. Splash images come from `splashimage`. Ship the current files as-is for the first visual match. Add a resize pipeline only after that match.

Code blocks: override the `CodeBlock` view and highlight with Shiki, theme `github-light-default`, same as `astro.config.mjs`.

## Order of work

1. **Shell.** Install the packages above. Prerender three empty routes (`/`, `/blog`, `/404`) inside the current layout: menu, max-width column, Tailwind typography. Hydration works on each route.
2. **One page.** Copy `content/` and flatten frontmatter with the table above. Load `content/index.md` and one simple post through `markdown()`. Confirm the string fields, a relative image, and a fenced code block.
3. **All static pages.** Blog index, every post, drafts off when `import.meta.env.PROD`, prev/next, date line, prefetch of the next post and preload of its splash.
4. **Edge files.** Copy `public/_redirects`, `public/_headers`, `favicon.webp`, `robots.txt`. Canonical URLs stay extensionless.
5. **Client behavior.** `$.viewTransition` for in-app navigation. Port `public/js/image-enlarge.js` as a subscription or its own directive, the same way `::Iframe` is drawn in `App`.
6. **Preview.** Deploy the static `dist` under a new Worker name. Diff routes against `https://jldec.me`. Check redirects and drafts. Switch the production Worker only after that.

## Done when

- Every public content URL prerenders: `/`, `/blog`, `/blog/<slug>`, and the 404.
- Production HTML omits `draft: true` posts.
- Old paths in `public/_redirects` still resolve.
- Menu, splash, prose, and code highlighting match the Astro site closely enough to ship.
- Client navigation updates the page without a full reload.
