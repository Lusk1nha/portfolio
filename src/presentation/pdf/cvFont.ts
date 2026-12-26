import { Font } from "@react-pdf/renderer"
import type { Language } from "@/domain/value-objects/Language"
import regular from "@/assets/fonts/cv-zh-regular.otf?url"
import bold from "@/assets/fonts/cv-zh-bold.otf?url"

/** One character with the punctuation that must not start the next line. */
const CJK_UNIT =
  /[（“]*(?:[\u4e00-\u9fff]|[^\u4e00-\u9fff（“]+)[，。、；：！？）”]*/g

/** Chinese has no spaces to break at. The empty parts suppress the hyphen. */
function breakWord(word: string): string[] {
  if (!/[\u4e00-\u9fff]/.test(word)) return [word]
  return (word.match(CJK_UNIT) ?? [word]).flatMap((unit) => [unit, ""])
}

/** Family for a language; its bold cut is the same name plus "-Bold". */
export function cvFontFamily(language: Language): string {
  // Built into every PDF reader, but without Chinese characters.
  if (language !== "zh") return "Helvetica"

  Font.register({ family: "NotoSansSC", src: regular })
  Font.register({ family: "NotoSansSC-Bold", src: bold })
  Font.registerHyphenationCallback(breakWord)
  return "NotoSansSC"
}
