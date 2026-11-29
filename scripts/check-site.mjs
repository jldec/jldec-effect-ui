import { readdir, readFile, stat } from 'node:fs/promises'
import path from 'node:path'

const dist = path.resolve(import.meta.dirname, '../dist')
const failures = []
const fail = (message) => failures.push(message)

const exists = async (relative) => {
  try {
    await stat(path.join(dist, relative))
    return true
  } catch {
    return false
  }
}

const htmlFiles = []
const walk = async (dir) => {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) await walk(full)
    else if (entry.name.endsWith('.html')) htmlFiles.push(full)
  }
}
await walk(dist)

const pages = {
  'index.html': ['Jürgen Leschner', 'Product engineer', 'class="button"'],
  'blog.html': ['Writings'],
  'blog/mcp.html': ['Model Context Protocol', '<iframe'],
  '404.html': ['Not found']
}

for (const [relative, needles] of Object.entries(pages)) {
  if (!(await exists(relative))) {
    fail(`missing ${relative}`)
    continue
  }
  const html = await readFile(path.join(dist, relative), 'utf8')
  for (const needle of needles) {
    if (!html.includes(needle)) fail(`${relative} does not contain ${JSON.stringify(needle)}`)
  }
}

if (await exists('resume.html')) fail('dist/resume.html is still built')

let script = null
let stylesheet = null
for (const file of htmlFiles) {
  const html = await readFile(file, 'utf8')
  const label = path.relative(dist, file)
  if (html.includes('href="/resume"')) fail(`${label} links to /resume`)
  const scripts = [...html.matchAll(/src="(\/assets\/[^"]+\.js)"/g)].map((match) => match[1])
  const styles = [...html.matchAll(/href="(\/assets\/[^"]+\.css)"/g)].map((match) => match[1])
  if (scripts.length !== 1) fail(`${label} has ${scripts.length} scripts`)
  if (styles.length !== 1) fail(`${label} has ${styles.length} stylesheets`)
  if (script === null) script = scripts[0]
  else if (scripts[0] !== script) fail(`${label} script ${scripts[0]} is not ${script}`)
  if (stylesheet === null) stylesheet = styles[0]
  else if (styles[0] !== stylesheet) fail(`${label} stylesheet ${styles[0]} is not ${stylesheet}`)
  for (const url of html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) {
    const asset = decodeURIComponent(url[1].slice(1).split('?')[0])
    if (!(await exists(asset))) fail(`${label} points at missing ${url[1]}`)
  }
}

if (htmlFiles.length < 40) fail(`only ${htmlFiles.length} HTML files were built`)
if (script !== null && !(await exists(script.slice(1)))) fail(`missing ${script}`)
if (stylesheet !== null && !(await exists(stylesheet.slice(1)))) fail(`missing ${stylesheet}`)

if (failures.length > 0) {
  for (const failure of failures) console.error(failure)
  process.exit(1)
}

console.log(`${htmlFiles.length} pages share ${script} and ${stylesheet}`)
