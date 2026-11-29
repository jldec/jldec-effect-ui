import { Schema } from "effect"

const text = Schema.optionalKey(Schema.String)

export const PageFrontmatter = Schema.Struct({
  title: text,
  name: text,
  date: text,
  draft: text,
  description: text,
  excerpt: text,
  splashimage: text,
  siteurl: text,
  twitter: text,
  sortby: text,
  navlinks: text,
  sociallinks: text,
  author: text,
  alias: text
})

export const Iframe = Schema.Struct({
  src: Schema.String,
  title: text
})
