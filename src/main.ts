import { defineCommand, runMain } from "citty"

const main = defineCommand({
  meta: {
    name: "pkg-placeholder",
    description: "_description_",
  },
  run: () => {
    console.log("Hello world!")
  },
})

void runMain(main)
