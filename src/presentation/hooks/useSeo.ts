import { useEffect } from "react"
import { useLanguage } from "@/presentation/contexts/LanguageContext"
import { DEFAULT_LANGUAGE } from "@/domain/value-objects/Language"
import {
  SITE,
  SITE_DESCRIPTION,
  SITE_TITLE,
} from "@/infrastructure/data/site.data"

type JsonLd = Record<string, unknown>

interface SeoOptions {
  /** Page name; the site owner's name is appended to it. */
  title?: string
  /** Tab title for visitors reading in another language. Never indexed. */
  localTitle?: string
  description?: string
  path: string
  /** File under /public/og, without extension. */
  image?: string
  imageAlt?: string
  /** Extra schema.org nodes for this page. */
  jsonLd?: JsonLd[]
  noindex?: boolean
}

export interface ResolvedSeo {
  title: string
  description: string
  canonical: string
  image: string
  imageAlt: string
  jsonLd: JsonLd
  noindex: boolean
}

const PERSON_ID = `${SITE.url}/#person`
const WEBSITE_ID = `${SITE.url}/#website`

const PERSON: JsonLd = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: SITE.name,
  jobTitle: SITE.role,
  description: SITE_DESCRIPTION,
  url: `${SITE.url}/`,
  image: `${SITE.url}/lucas-pedro.jpg`,
  sameAs: [SITE.github, SITE.linkedin],
  address: {
    "@type": "PostalAddress",
    addressLocality: "São Paulo",
    addressRegion: "SP",
    addressCountry: "BR",
  },
  worksFor: {
    "@type": "Organization",
    name: "HUB Brasil",
    url: "https://www.hubbrasil.com.br",
  },
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "FAM — Centro Universitário das Américas",
  },
  knowsAbout: [
    ...SITE.stack,
    "Clean Architecture",
    "Domain-Driven Design",
    "AI automation",
  ],
}

const WEBSITE: JsonLd = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: `${SITE.url}/`,
  name: SITE.name,
  description: SITE_DESCRIPTION,
  inLanguage: "en",
  publisher: { "@id": PERSON_ID },
}

/** Reference other nodes use to credit the site owner. */
export const PERSON_REF = { "@id": PERSON_ID }

export function resolveSeo({
  title,
  description = SITE_DESCRIPTION,
  path,
  image = "home",
  imageAlt,
  jsonLd = [],
  noindex = false,
}: SeoOptions): ResolvedSeo {
  const fullTitle = title ? `${title} · ${SITE.name}` : SITE_TITLE
  const canonical = `${SITE.url}${path}`

  return {
    title: fullTitle,
    description,
    canonical,
    image: `${SITE.url}/og/${image}.png`,
    imageAlt: imageAlt ?? `${fullTitle}. ${SITE.stack.join(", ")}.`,
    noindex,
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [
        PERSON,
        WEBSITE,
        {
          "@type": path === "/" ? "ProfilePage" : "WebPage",
          "@id": `${canonical}#webpage`,
          url: canonical,
          name: fullTitle,
          description,
          isPartOf: { "@id": WEBSITE_ID },
          ...(path === "/" && { mainEntity: PERSON_REF }),
        },
        ...jsonLd,
      ],
    },
  }
}

// Captured during render so the prerenderer can read the page's metadata once
// prerenderToNodeStream resolves (effects never run on the server).
export let lastRenderedSeo = resolveSeo({ path: "/" })

/** Declares a page's metadata: static at build time, live on navigation. */
export function useSeo(options: SeoOptions) {
  const seo = resolveSeo(options)

  // eslint-disable-next-line react-hooks/globals -- read by the prerenderer
  lastRenderedSeo = seo

  const { language } = useLanguage()
  const { localTitle } = options
  const tabTitle =
    language !== DEFAULT_LANGUAGE && localTitle
      ? `${localTitle} · ${SITE.name}`
      : seo.title

  const serialized = JSON.stringify(seo)

  useEffect(() => {
    applySeo(JSON.parse(serialized) as ResolvedSeo)
    document.title = tabTitle
  }, [serialized, tabTitle])
}

function applySeo(seo: ResolvedSeo) {
  setMeta("name", "description", seo.description)
  setMeta("name", "robots", seo.noindex ? "noindex" : "index, follow")
  setMeta("property", "og:title", seo.title)
  setMeta("property", "og:description", seo.description)
  setMeta("property", "og:url", seo.canonical)
  setMeta("property", "og:image", seo.image)
  setMeta("property", "og:image:alt", seo.imageAlt)
  setMeta("name", "twitter:title", seo.title)
  setMeta("name", "twitter:description", seo.description)
  setMeta("name", "twitter:image", seo.image)
  setMeta("name", "twitter:image:alt", seo.imageAlt)

  document
    .querySelector('link[rel="canonical"]')
    ?.setAttribute("href", seo.canonical)

  const script = document.querySelector('script[type="application/ld+json"]')
  if (script) script.textContent = JSON.stringify(seo.jsonLd)
}

function setMeta(attr: "name" | "property", key: string, value: string) {
  document
    .querySelector(`meta[${attr}="${key}"]`)
    ?.setAttribute("content", value)
}
