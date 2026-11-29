import { Route } from "@effect/ui"
import { redirects } from "./redirects.ts"

const routeFor = (href: string) =>
  href === "/"
    ? { _tag: "Home" as const }
    : { _tag: "Page" as const, params: { "*": href.slice(1) }, search: {} }

export const AppRoute = Route.union(
  {
    Home: Route.make("/"),
    Page: Route.make("/*")
  },
  ...redirects.map(([from, to]) => Route.redirect(from, () => routeFor(to)))
)
export type AppRoute = typeof AppRoute.Type

export const hrefOf = (route: AppRoute): string =>
  route._tag === "Home" ? "/" : `/${route.params["*"]}`
