import { Head, Router, UiSchema } from "@effect/ui"
import { Html, HtmlHead, Markdown } from "@effect/ui/html"
import { Schema } from "effect"
import { longDate, newerPost, olderPost, pageAt, posts, resolveImage, splashUrl, type Page } from "./content/pages.ts"
import { AppRoute, hrefOf } from "./routes.ts"

export const AppMessage = UiSchema.TaggedEnum({
  ChangedRoute: { route: AppRoute }
})

const titleOf = (page: Page | undefined): string => page?.frontmatter.title ?? "Not found"

const iframes: Markdown.Islands<typeof AppMessage.Type> = {
  Iframe: (h, attributes) =>
    h.iframe
      .attr("src", attributes.src ?? "")
      .attr("title", attributes.title ?? "Iframe")
      .attr("width", "560")
      .attr("height", "315")
}

const viewsFor = (page: Page) => ({
  Image: (h: Html.H<typeof AppMessage.Type>, image: Markdown.Image) =>
    Markdown.defaultViews.Image(h, {
      ...image,
      url: resolveImage(page.file, image.url)
    })
})

const nav = <Msg>(h: Html.H<Msg>) =>
  h.p.children(
    h.a.attr("href", "/").children("Home"),
    " · ",
    h.a.attr("href", "/blog").children("Writings")
  )

const article = (h: Html.H<typeof AppMessage.Type>, route: AppRoute) => {
  const page = pageAt(hrefOf(route))
  if (page === undefined) {
    return h.article.class("prose mx-auto px-6 py-8").children(nav(h), h.h1.children("Not found"))
  }

  const splash = splashUrl(page)
  const newer = newerPost(page.href)
  const older = olderPost(page.href)
  const date = longDate(page.frontmatter.date)
  return h.article.class("prose mx-auto px-6 py-8").children(
    nav(h),
    date === undefined
      ? null
      : h.p.children(
          date,
          " · ",
          h.a.attr("href", "/blog").children("Writings"),
          newer === undefined
            ? null
            : h.span.children(
                " · ",
                h.a.attr("href", newer.href).attr("title", newer.frontmatter.title ?? newer.href).children("Newer")
              ),
          older === undefined
            ? null
            : h.span.children(
                " · ",
                h.a.attr("href", older.href).attr("title", older.frontmatter.title ?? older.href).children("Older")
              )
        ),
    splash === undefined ? null : h.img.attr("src", splash).attr("alt", page.frontmatter.title ?? ""),
    Markdown.view(h, Markdown.decodeDocument(page.document), {
      views: viewsFor(page),
      islands: iframes
    }),
    page.href === "/blog"
      ? h.ul.children(
          posts.map((post) =>
            h.li.key(post.href).children(
              h.a.attr("href", post.href).children(post.frontmatter.title ?? post.href),
              post.frontmatter.date === undefined ? "" : ` — ${post.frontmatter.date}`,
              post.frontmatter.draft === "true" ? " (draft)" : ""
            )
          )
        )
      : null
  )
}

export const App = Html.component({
  name: "App",
  props: Schema.Struct({ route: AppRoute }),
  model: Schema.Struct({ route: AppRoute }),
  message: AppMessage
}).make({
  init: ($) => ({ route: $.props.route }),
  update: {
    ChangedRoute: ($, { route }) => $.evolve({ route })
  },
  subscriptions: ({ model }) => [
    Router.subscription(AppRoute, model.route, (route) => AppMessage.ChangedRoute({ route }))
  ],
  head: ({ model }) => {
    const href = hrefOf(model.route)
    const page = pageAt(href)
    const newer = newerPost(href)
    const older = olderPost(href)
    const splash = splashUrl(newer)
    const entries = [Head.title(titleOf(page)), HtmlHead.link({ rel: "icon", href: "/favicon.webp" })]
    if (newer !== undefined) entries.push(HtmlHead.link({ rel: "prefetch", href: newer.href }))
    if (older !== undefined) entries.push(HtmlHead.link({ rel: "prefetch", href: older.href }))
    if (splash !== undefined) entries.push(HtmlHead.link({ rel: "preload", href: splash, as: "image" }))
    return entries
  },
  view: (h, { route }) => article(h, route)
})
