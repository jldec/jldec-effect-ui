import { Head, Router, UiSchema } from "@effect/ui"
import { Html, HtmlHead, Markdown } from "@effect/ui/html"
import { Option, Schema } from "effect"
import { longDate, newerPost, olderPost, pageAt, posts, resolveImage, splashUrl, type Page } from "./content/pages.ts"
import {
  chevronDownIcon,
  chevronUpIcon,
  emailIcon,
  gitHubIcon,
  homeIcon,
  linkedinIcon,
  listIcon,
  twitterIcon
} from "./icons.ts"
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
    }),
  Link: (
    h: Html.H<typeof AppMessage.Type>,
    link: Markdown.Link,
    content: Markdown.InlineContent<typeof AppMessage.Type>
  ) => {
    const anchor = h.a.attr("href", link.url).attr("title", Option.getOrUndefined(link.title))
    return (page.href === "/" && link.url === "/blog" ? anchor.class("button") : anchor).children(content)
  }
})

const menuLink = "px-1.5 hover:text-orange-500 transition-colors duration-200 ease-in-out hover:underline"
const menuIcon = "h-5"

const menu = <Msg>(h: Html.H<Msg>) =>
  h.nav.class("flex flex-wrap mb-4").children(
    h.a.class(menuLink).attr("href", "/").attr("aria-label", "Home").children(homeIcon(h, menuIcon)),
    h.a.class(menuLink).attr("href", "/blog").attr("aria-label", "Writings").children("Writings"),
    h.span.class("grow"),
    h.a.class(menuLink).attr("href", "https://x.com/jldec").attr("aria-label", "X").children(twitterIcon(h, menuIcon)),
    h.a
      .class(menuLink)
      .attr("href", "https://github.com/jldec")
      .attr("aria-label", "GitHub")
      .children(gitHubIcon(h, menuIcon)),
    h.a
      .class(menuLink)
      .attr("href", "https://www.linkedin.com/in/jldec/")
      .attr("aria-label", "Linkedin")
      .children(linkedinIcon(h, menuIcon)),
    h.a
      .class(menuLink)
      .attr("href", "mailto:jurgen@jldec.me")
      .attr("aria-label", "Email")
      .children(emailIcon(h, menuIcon))
  )

const postIcon = "h-[1.4rem]"
const postLink = "px-1.5 text-gray-400 hover:text-orange-500"

const postNav = (h: Html.H<typeof AppMessage.Type>, page: Page) => {
  const newer = newerPost(page.href)
  const older = olderPost(page.href)
  return h.p.class("flex mb-4").children(
    h.span.class("grow").children(longDate(page.frontmatter.date) ?? ""),
    h.a.class(postLink).attr("href", "/blog").children(listIcon(h, postIcon)),
    newer === undefined
      ? null
      : h.a
          .class(postLink)
          .attr("href", newer.href)
          .attr("title", `Next: ${newer.frontmatter.title ?? newer.href}`)
          .children(chevronUpIcon(h, postIcon)),
    older === undefined
      ? null
      : h.a
          .class(postLink)
          .attr("href", older.href)
          .attr("title", `Prev: ${older.frontmatter.title ?? older.href}`)
          .children(chevronDownIcon(h, postIcon))
  )
}

const postList = (h: Html.H<typeof AppMessage.Type>) =>
  h.div.class("prose max-w-none mt-4").children(
    h.ul.children(
      posts.map((post) =>
        h.li.key(post.href).class("leading-[1.1rem] pb-1").children(
          h.a
            .class(
              "group flex items-end gap-4 no-underline border-b-[1.5px] border-b-transparent hover:border-b-current"
            )
            .attr("href", post.href)
            .children(
              h.span.class("grow").children(
                post.frontmatter.title ?? post.href,
                post.frontmatter.draft === "true" ? " (draft)" : ""
              ),
              h.span
                .class("hidden sm:block text-transparent group-hover:text-orange-500")
                .children(post.frontmatter.date ?? "")
            )
        )
      )
    )
  )

const column = "max-w-3xl m-auto py-3 px-3 lg:px-0 overflow-hidden"

const pageView = (h: Html.H<typeof AppMessage.Type>, route: AppRoute) => {
  const page = pageAt(hrefOf(route))
  if (page === undefined) {
    return h.div.class(column).children(
      menu(h),
      h.main.children(h.div.class("prose max-w-none").children(h.h1.children("Not found")))
    )
  }

  const splash = splashUrl(page)
  const isPost = page.href.startsWith("/blog/")
  return h.div.class(column).children(
    menu(h),
    splash === undefined
      ? null
      : h.img
          .class("h-42 w-full my-6 object-cover cursor-pointer rounded")
          .attr("id", "splashimage")
          .attr("src", splash)
          .attr("alt", "splash image"),
    h.main.children(
      isPost ? postNav(h, page) : null,
      h.div.class("prose max-w-none").children(
        Markdown.view(h, Markdown.decodeDocument(page.document), {
          views: viewsFor(page),
          islands: iframes
        })
      ),
      page.href === "/blog" ? postList(h) : null
    )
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
  view: (h, { route }) => pageView(h, route)
})
