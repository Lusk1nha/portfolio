import { saveText } from "@/presentation/tool/saveText"

/** Saves the clean text as `name.clean.ext`. */
export const download = (text: string, name: string) =>
  saveText(
    text,
    /\.\w+$/.test(name)
      ? name.replace(/(\.\w+)$/, ".clean$1")
      : `${name}.clean.txt`
  )
