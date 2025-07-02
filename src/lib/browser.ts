import { Duration, Effect, pipe } from "effect"
import { chromium } from "playwright"
import { x } from "tinyexec"

export const spawnChromium = (executablePath: string, delay: number) =>
  pipe(
    Effect.sync(() => x(executablePath, ["--remote-debugging-port=9222"])),
    Effect.tap(() => Effect.sleep(Duration.millis(delay))),
  )

export const createPage = () =>
  pipe(
    Effect.tryPromise(() => chromium.connectOverCDP("http://localhost:9222")),
    Effect.map((browser) => browser.contexts().at(0)),
    Effect.flatMap((context) =>
      context ?
        Effect.succeed(context)
      : Effect.dieMessage("Default context not found"),
    ),
    Effect.map((context) => context.pages().at(0) ?? context.newPage()),
  )
