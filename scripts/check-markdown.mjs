import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { Schema } from 'effect'
import { parseMarkdownWithFrontmatter } from '@effect/ui/html/MarkdownParser'

const frontmatter = Schema.Struct({
  title: Schema.optionalKey(Schema.String),
  name: Schema.optionalKey(Schema.String),
  date: Schema.optionalKey(Schema.String),
  draft: Schema.optionalKey(Schema.String),
  description: Schema.optionalKey(Schema.String),
  excerpt: Schema.optionalKey(Schema.String),
  splashimage: Schema.optionalKey(Schema.String),
  siteurl: Schema.optionalKey(Schema.String),
  twitter: Schema.optionalKey(Schema.String),
  sortby: Schema.optionalKey(Schema.String),
  navlinks: Schema.optionalKey(Schema.String),
  sociallinks: Schema.optionalKey(Schema.String),
  author: Schema.optionalKey(Schema.String),
  alias: Schema.optionalKey(Schema.String)
})

const iframes = {
  Iframe: Schema.Struct({
    src: Schema.String,
    title: Schema.optionalKey(Schema.String)
  })
}

const root = path.resolve(import.meta.dirname, '../content')
const files = []
const walk = async (dir) => {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) await walk(full)
    else if (entry.name.endsWith('.md')) files.push(full)
  }
}
await walk(root)

let failed = 0
for (const file of files) {
  const source = await readFile(file, 'utf8')
  try {
    parseMarkdownWithFrontmatter(source, { frontmatter, islands: iframes })
  } catch (error) {
    failed += 1
    const message = error instanceof Error ? error.message : String(error)
    console.log(`${path.relative(root, file)}: ${message}`)
  }
}
console.log(`${files.length - failed}/${files.length} parsed`)
if (failed > 0) process.exitCode = 1
