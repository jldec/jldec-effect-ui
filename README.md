# jldec-effect-ui

Port of [jldec-astro](../jldec-astro) to [Effect UI](https://github.com/Effect-TS/ui). The live site stays on Astro until this app serves the same URLs. The remaining work is listed in [log/2026-11-28-migration-from-jldec-astro.md](log/2026-11-28-migration-from-jldec-astro.md).

## Scripts

```
pnpm dev       # Vite dev server, one request per page
pnpm build     # Prerender HTML and assets to dist/
pnpm check     # Typecheck, parse Markdown, build, and verify the pages
pnpm preview   # Serve the build
pnpm types     # Regenerate worker-configuration.d.ts
pnpm ship      # Build and deploy the static Worker
```

Node `>=22.12.0`, pnpm `12.24.0`. There is no lockfile (`lockfile: false` in `pnpm-workspace.yaml`). `@effect/ui` is not on npm. It is pinned to a [pkg.pr.new](https://pkg.pr.new) snapshot of `../effect-ts/ui` at `77391ee50ae3`. `effect` is `^4.1.7`.

## Shape

One Effect UI component, `src/App.ts`, renders every page. The server and the browser run that same component.

```
index.html                 # <!--app-html--> marker and the client entry
src/entry.server.ts        # layerHttp + the prerender list
src/entry.client.ts        # hydrate the server HTML
src/routes.ts              # / , /* , and redirects
src/App.ts                 # layout, markdown view, head
src/content/pages.ts       # imported markdown, images, post order
src/content/frontmatter.ts # string schema the markdown plugin checks
content/                   # pages and blog posts, images beside the posts
public/                    # favicon, robots.txt, _redirects, _headers
```

`vite dev` sends each page request to `entry.server.ts`. `HtmlServerHttp.layerHttp` renders `App` for the URL and fills `index.html` through `virtual:@effect/ui/document`. The response includes a `<script id="state">` payload. `entry.client.ts` adopts that payload with `HtmlHydrate`, then `BrowserRouter` handles later navigations without a full reload.

`vite build` builds the client, imports the server entry in Node, and requests every path in `prerender`. A 200 becomes `<path>.html` (`index.html` for `/`). A 404 becomes `404.html`. Anything else fails the build.

## Routes

`AppRoute` is two templates:

| Template | URL | Page |
| --- | --- | --- |
| `/` | `/` | `content/index.md` |
| `/*` | `/blog` | `content/blog/index.md` plus the post list |
| `/*` | `/blog/<slug>` | `content/blog/<slug>.md` |

`/*` is Effect UI's catch-all, so the framework would answer it with 404. `entry.server.ts` overrides that: a path present in the content catalog is 200, and any other path is 404.

`public/_redirects` is the same table as the Astro site. `src/redirects.ts` reads it, follows chains, and registers each old path with `Route.redirect`. A request such as `/writings` is a 301 to `/blog`. Those URLs are not in the prerender list. On Cloudflare they are also applied from the copied `_redirects` file.

Posts are ordered by `date`, newest first. A post page shows that date, a link to `/blog`, and Newer / Older links. The document head prefetches both neighbors and preloads the newer post's splash image. A `draft: true` post is included in `pnpm dev` and omitted from `pnpm build`.

## Content

`markdown()` from `@effect/ui/html/MarkdownVite` compiles each imported `.md` file at build time. The module's default export is an encoded document. `Markdown.decodeDocument` turns it back into data, and `Markdown.view` renders semantic elements: `h1`, `p`, `a`, `pre`, `img`, and so on. No markdown parser ships to the browser.

The plugin accepts one flat `key: value` string per frontmatter line. Nested YAML, lists, and multi-line values fail the parse. `scripts/flatten-frontmatter.mjs` rewrites a copy of the Astro files into that shape. `jldec-astro` is left as it is. `src/content/frontmatter.ts` is the schema: every key is an optional string, and an unknown key fails the build.

`splash.image` becomes `splashimage`. `navlinks` and `sociallinks` are one JSON array each. `draft: true` is the string `"true"`.

The parser also rejects raw HTML. The homepage button is a Markdown link. The three video and podcast players are `::Iframe` directives:

```
::Iframe{src="https://…" title="…"}
```

`App` draws each one as an `<iframe>`. Relative image URLs are resolved against the markdown file and imported through Vite, so a built page points at `/assets/…`.

## Styling

Effect UI does not ship CSS. `Markdown.view` emits unstyled elements, and classes are added in the view with `.class()`. This app uses Tailwind v4 (`@tailwindcss/vite` and `@import "tailwindcss"`) and puts Tailwind Typography's `prose` class on the article. That is the pattern in the Effect UI markdown guide. The Astro monospace theme is not carried over.

## What this tree does not do yet

View transitions and image enlarge are still ahead. `wrangler.jsonc` deploys `dist` as a static-only Worker: no Worker script, `not_found_handling: 404-page`. `public/_headers` sets a short cache on HTML and a long cache on `/assets/*`. See the migration doc.
