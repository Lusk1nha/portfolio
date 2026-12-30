/** Saves the clean text as `name.clean.ext`, without leaving the browser. */
export function download(text: string, name: string) {
  const link = document.createElement("a")
  link.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }))
  link.download = /\.\w+$/.test(name)
    ? name.replace(/(\.\w+)$/, ".clean$1")
    : `${name}.clean.txt`
  link.click()
  URL.revokeObjectURL(link.href)
}
