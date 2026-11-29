import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { parse } from 'yaml'

const root = path.resolve(import.meta.dirname, '../content')
const drop = new Set(['layout', 'splash'])
const order = [
  'title',
  'name',
  'date',
  'draft',
  'description',
  'excerpt',
  'splashimage',
  'siteurl',
  'twitter',
  'sortby',
  'navlinks',
  'sociallinks'
]

const dateString = (value) => {
  if (value instanceof Date) {
    const year = value.getUTCFullYear()
    const month = String(value.getUTCMonth() + 1).padStart(2, '0')
    const day = String(value.getUTCDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }
  return String(value).slice(0, 10)
}

const oneLine = (value) => String(value).replace(/\s+/g, ' ').trim()

const links = (value, file) => {
  if (!Array.isArray(value)) {
    throw new Error(`${file}: expected a list of links`)
  }
  return JSON.stringify(
    value.map((link) => {
      const flat = { text: String(link.text), href: String(link.href) }
      if (link.icon != null) flat.icon = String(link.icon)
      return flat
    })
  )
}

const files = []
const walk = async (dir) => {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) await walk(full)
    else if (entry.name.endsWith('.md')) files.push(full)
  }
}

await walk(root)

for (const file of files) {
  const source = await readFile(file, 'utf8')
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)
  if (match == null) continue

  const data = parse(match[1]) ?? {}
  const flat = {}

  if (data.splashimage != null) flat.splashimage = oneLine(data.splashimage)
  if (data.splash?.image != null) flat.splashimage = oneLine(data.splash.image)

  for (const [key, value] of Object.entries(data)) {
    if (drop.has(key) || key === 'splashimage') continue
    if (key === 'navlinks' || key === 'sociallinks') {
      flat[key] = links(value, file)
      continue
    }
    if (key === 'date') {
      flat.date = dateString(value)
      continue
    }
    if (key === 'draft') {
      flat.draft = value === true || value === 'true' ? 'true' : 'false'
      continue
    }
    if (value != null && typeof value === 'object') {
      throw new Error(`${file}: cannot flatten ${key}`)
    }
    if (value != null) flat[key] = oneLine(value)
  }

  const keys = [
    ...order.filter((key) => flat[key] != null),
    ...Object.keys(flat).filter((key) => !order.includes(key))
  ]
  const lines = keys.map((key) => `${key}: ${flat[key]}`)
  const body = source.slice(match[0].length)
  await writeFile(file, `---\n${lines.join('\n')}\n---\n${body.startsWith('\n') ? body : `\n${body}`}`)
}
