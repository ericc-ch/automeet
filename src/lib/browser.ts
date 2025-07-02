import { Context, Duration, Effect, Layer, pipe } from "effect"
import { chromium } from "playwright"
import { x } from "tinyexec"

export const spawnChromium = (executablePath: string, delay: number) =>
  pipe(
    Effect.sync(() => x(executablePath, ["--remote-debugging-port=9222"])),
    Effect.tap(() => Effect.sleep(Duration.millis(delay))),
  )

export const getPage = () =>
  pipe(
    Effect.tryPromise(() => chromium.connectOverCDP("http://localhost:9222")),
    Effect.map((browser) => browser.contexts().at(0)),
    Effect.flatMap((context) =>
      context ?
        Effect.succeed(context)
      : Effect.dieMessage("Default context not found"),
    ),
    Effect.andThen((context) => {
      const defaultPage = context.pages().at(0)

      if (defaultPage) return Effect.succeed(defaultPage)
      return Effect.tryPromise(() => context.newPage())
    }),
  )

export class Browser extends Context.Tag("BrowserService")<
  Browser,
  {
    readonly spawn: typeof spawnChromium
    readonly getPage: typeof getPage
  }
>() {}

export const BrowserLive = Layer.succeed(Browser, {
  spawn: spawnChromium,
  getPage,
})
