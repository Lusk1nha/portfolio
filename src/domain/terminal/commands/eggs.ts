import { accent, type Command, error, print } from "../command"

const KANA = "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホ"

const QUOTES = [
  "Any fool can write code that a computer can understand. Good programmers write code that humans can understand. — Fowler",
  "First, solve the problem. Then, write the code. — Johnson",
  "Code is like humor. When you have to explain it, it's bad. — House",
  "Simplicity is the soul of efficiency. — Freeman",
  "Make it work, make it right, make it fast. — Beck",
]

export const eggs: readonly Command[] = [
  {
    name: "secret",
    run: (_, { copy }) => [
      print(
        accent("[ easter eggs ]"),
        `matrix        — ${copy.eggs.matrix}`,
        `hack          — ${copy.eggs.hack}`,
        `coffee        — ${copy.eggs.coffee}`,
        `fortune       — ${copy.eggs.fortune}`,
        `sudo          — ${copy.eggs.sudo}`,
        `startx        — ${copy.eggs.startx}`,
        `theme --all   — ${copy.help.theme}`
      ),
    ],
  },
  {
    name: "startx",
    aliases: ["./run"],
    run: () => [{ type: "immersive" }],
  },
  {
    name: "sudo",
    run: (_, { copy }) => [
      print(error(`sudo: ${copy.eggs.denied}`), copy.eggs.reported),
    ],
  },
  {
    name: "matrix",
    run: (_, { random }) => {
      const row = () =>
        Array.from(
          { length: 11 },
          () => KANA[Math.floor(random() * KANA.length)]
        ).join(" ")
      return [
        print(
          accent(row()),
          accent(row()),
          accent(row()),
          accent(row()),
          "Wake up, Neo..."
        ),
      ]
    },
  },
  {
    name: "hack",
    run: (_, { copy }) => [
      print(
        accent(copy.eggs.connecting),
        `${copy.eggs.firewall} [##########] 100%`,
        copy.eggs.encryption,
        accent(copy.eggs.granted),
        copy.eggs.kidding
      ),
    ],
  },
  {
    name: "coffee",
    run: (_, { copy }) => [
      print(
        "     ( (",
        "      ) )",
        "   ..........",
        "   |        |]",
        "   \\        /",
        "    `------'",
        accent(copy.eggs.fuel)
      ),
    ],
  },
  {
    name: "fortune",
    run: (_, { random }) => [
      print(`"${QUOTES[Math.floor(random() * QUOTES.length)]}"`),
    ],
  },
]
