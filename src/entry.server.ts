/// <reference types="@effect/ui/html/HtmlServerViteDocument" />
import { layerHttp } from "@effect/ui/html/HtmlServerHttp"
import { document } from "virtual:@effect/ui/document"
import { pageAt, pages } from "./content/pages.ts"
import { App } from "./App.ts"
import { AppRoute, hrefOf } from "./routes.ts"

export default layerHttp(App, {
  routes: AppRoute,
  document,
  // `/*` is the catch-all, which defaults to 404. Known content is still a page.
  status: (route) => (pageAt(hrefOf(route)) === undefined ? 404 : 200)
})

export const prerender = [...pages.map((page) => page.href), "/404"]
