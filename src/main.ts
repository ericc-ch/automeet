import { defineCommand, runMain } from "citty"
import { Effect, pipe } from "effect"

import { Browser, BrowserLive } from "./lib/browser.js"

const program = (url: string) =>
  Effect.gen(function* () {
    const browser = yield* Browser
    yield* browser.spawn("/usr/bin/chromium", 5000)

    const page = yield* browser.getPage()
    yield* Effect.tryPromise(async () => {
      await page.goto(url)
      await page
        .locator(
          `div[role="button"][data-tooltip="Turn off microphone (ctrl + d)"]`,
        )
        .click()

      await page.getByRole("button").filter({ hasText: "Join" }).first().click()
    })
  })

const main = defineCommand({
  meta: {
    name: "pkg-placeholder",
    description: "_description_",
  },
  args: {
    url: {
      type: "string",
      required: true,
      alias: "u",
      description: "URL to open",
    },
  },
  run: ({ args: { url } }) =>
    pipe(program(url), Effect.provide(BrowserLive), Effect.runPromise).catch(
      console.error,
    ),
})

void runMain(main)
