import { Router } from "@effect/ui"
import { BrowserRouter, HtmlHydrate } from "@effect/ui/html"
import { Effect, Layer } from "effect"
import { App } from "./App.ts"
import { AppRoute } from "./routes.ts"

const Main = Layer.effectDiscard(
  Effect.gen(function* () {
    const root = yield* HtmlHydrate.hydrateEffect(
      App,
      Router.props(AppRoute),
      document.getElementById("app")!,
      JSON.parse(document.getElementById("state")!.textContent!)
    )
    yield* root.adopted
  })
).pipe(Layer.provide(BrowserRouter.layer({ routes: AppRoute })))

Layer.launch(Main).pipe(Effect.runFork)
