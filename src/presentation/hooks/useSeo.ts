import { useEffect } from "react"
import {
  SITE,
  SITE_DESCRIPTION,
  SITE_TITLE,
} from "@/infrastructure/data/site.data"

interface SeoOptions {
  title?: string
  description?: string
  path?: string
}


export interface ResolvedSeo {
  title: string
  description: string
  canonical: string
}

// Captured during render so build-time SSG can read the last page's SEO
// values after prerenderToNodeStream resolves (effects never run in SSR).
export let lastRenderedSeo: ResolvedSeo = {
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  canonical: SITE.url,
}

export function useSeo({ title, description, path = "" }: SeoOptions = {}) {
  const resolved: ResolvedSeo = {
    title: title
      ? `${title} · ${SITE.name}`
      : SITE_TITLE,
    description: description ?? SITE_DESCRIPTION,
    canonical: `${SITE.url}${path}`,
  }

  lastRenderedSeo = resolved

  useEffect(() => {
    document.title = resolved.title
    setMeta("name", "description", resolved.description)
    setMeta("property", "og:title", resolved.title)
    setMeta("property", "og:description", resolved.description)
    setMeta("name", "twitter:title", resolved.title)
    setMeta("name", "twitter:description", resolved.description)
    setMeta("property", "og:url", resolved.canonical)
    setLink("canonical", resolved.canonical)

    return () => {
      document.title = SITE_TITLE
    }
  }, [resolved.title, resolved.description, resolved.canonical])
}

function setMeta(attr: "name" | "property", key: string, value: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement("meta")
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute("content", value)
}

function setLink(rel: string, href: string) {
  let el = document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`)
  if (!el) {
    el = document.createElement("link")
    el.setAttribute("rel", rel)
    document.head.appendChild(el)
  }
  el.setAttribute("href", href)
}
