import table from "../public/_redirects?raw"

const destinations = new Map<string, string>()

for (const line of table.split("\n")) {
  const trimmed = line.trim()
  if (trimmed === "" || trimmed.startsWith("#")) continue
  const [from, to] = trimmed.split(/\s+/)
  if (from !== undefined && to !== undefined) destinations.set(from, to)
}

const finalDestination = (from: string): string => {
  const seen = new Set<string>()
  let current = from
  while (destinations.has(current) && !seen.has(current)) {
    seen.add(current)
    current = destinations.get(current) ?? current
  }
  return current
}

/** Old path to the page it should land on, after following chains. */
export const redirects: ReadonlyArray<readonly [string, string]> = [...destinations.keys()].map((from) => [
  from,
  finalDestination(from)
])
