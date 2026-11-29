import type { DocumentEncoded } from "@effect/ui/html/Markdown"

interface MarkdownModule {
  readonly default: DocumentEncoded
  readonly frontmatter: Readonly<Record<string, string>> | undefined
}

const modules = import.meta.glob<MarkdownModule>("../../content/**/*.md", { eager: true })
const imageUrls = import.meta.glob<string>("../../content/**/*.{png,jpg,jpeg,webp,gif,svg}", {
  eager: true,
  query: "?url",
  import: "default"
})

export interface Page {
  readonly href: string
  readonly file: string
  readonly frontmatter: Readonly<Record<string, string>>
  readonly document: DocumentEncoded
}

const contentPath = (file: string): string => file.replace(/^.*?content\//, "")

const hrefFor = (file: string): string => {
  const withoutExt = contentPath(file).replace(/\.md$/, "")
  if (withoutExt === "index") return "/"
  if (withoutExt.endsWith("/index")) return `/${withoutExt.slice(0, -"/index".length)}`
  return `/${withoutExt}`
}

const images = new Map<string, string>()
for (const [file, url] of Object.entries(imageUrls)) {
  images.set(contentPath(file), url)
}

const published = (frontmatter: Readonly<Record<string, string>>): boolean =>
  !(import.meta.env.PROD && frontmatter.draft === "true")

export const pages: ReadonlyArray<Page> = Object.entries(modules)
  .map(([file, module]) => ({
    href: hrefFor(file),
    file,
    frontmatter: module.frontmatter ?? {},
    document: module.default
  }))
  .filter((page) => published(page.frontmatter))

const byHref = new Map(pages.map((page) => [page.href, page]))

export const pageAt = (href: string): Page | undefined => byHref.get(href)

export const posts: ReadonlyArray<Page> = pages
  .filter((page) => page.href.startsWith("/blog/") && page.href !== "/blog")
  .sort((a, b) => (b.frontmatter.date ?? "").localeCompare(a.frontmatter.date ?? ""))

const postIndex = new Map(posts.map((post, index) => [post.href, index]))

export const newerPost = (href: string): Page | undefined => {
  const index = postIndex.get(href)
  return index === undefined || index === 0 ? undefined : posts[index - 1]
}

export const olderPost = (href: string): Page | undefined => {
  const index = postIndex.get(href)
  return index === undefined || index === posts.length - 1 ? undefined : posts[index + 1]
}

export const longDate = (value: string | undefined): string | undefined => {
  if (value === undefined) return undefined
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (match === null) return value
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  return new Intl.DateTimeFormat("en-US", { dateStyle: "long" }).format(new Date(year, month - 1, day))
}

export const splashUrl = (page: Page | undefined): string | undefined => {
  const raw = page?.frontmatter.splashimage
  return page === undefined || raw === undefined ? undefined : resolveImage(page.file, raw)
}

const directory = (file: string): string => {
  const relative = contentPath(file)
  const slash = relative.lastIndexOf("/")
  return slash === -1 ? "" : relative.slice(0, slash)
}

const normalize = (value: string): string => {
  const out: Array<string> = []
  for (const part of value.split("/")) {
    if (part === "" || part === ".") continue
    if (part === "..") out.pop()
    else out.push(part)
  }
  return out.join("/")
}

export const resolveImage = (file: string, url: string): string => {
  if (/^[a-z][a-z0-9+.-]*:/i.test(url) || url.startsWith("/")) return url
  return images.get(normalize(`${directory(file)}/${url}`)) ?? url
}
