/** Invented values: each line shows one of them turning into what it is. */
export const DEMOS = {
  limpaLog: {
    name: "limpa-log",
    file: "app.log",
    lines: [
      ["user=", "ana@exemplo.com", "[EMAIL_1]"],
      ["password=", "S3nh4!Forte", "[SECRET_1]"],
      ["cpf=", "529.982.247-25", "[CPF_1]"],
      ["token=", "ghp_9fK2mQ7xLp", "[GITHUB_TOKEN_1]"],
    ],
  },
  rastro: {
    name: "rastro",
    file: "loja.example.har",
    lines: [
      ["ads.example ", "3Vd7CybZJ-EH9P", "ana@example.com"],
      ["pixel.example ", "dd577b0b26d927", "ana@example.com"],
      ["news.example ", "ana%40example", "ana@example.com"],
    ],
  },
} as const

export type Tool = keyof typeof DEMOS
