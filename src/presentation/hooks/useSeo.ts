import { useEffect } from "react"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import {
  DEFAULT_LANGUAGE,
  HREFLANG,
  HTML_LANG,
  type Language,
  LANGUAGES,
  localizedPath,
} from "@/domain/value-objects/Language"
import { getYearsLabel } from "@/domain/value-objects/YearsOfExperience"
import type { Translations } from "@/i18n/pt"
import { SITE } from "@/infrastructure/data/site.data"

type JsonLd = Record<string, unknown>

interface SeoOptions {
  /** Page name; the site owner's name is appended to it. */
  title?: string
  description?: string
  /** Without the language prefix. */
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
  language: Language
  /** The same page in every language, plus the default for all others. */
  alternates: { hrefLang: string; href: string }[]
  image: string
  imageAlt: string
  jsonLd: JsonLd
  noindex: boolean
}

const PERSON_ID = `${SITE.url}/#person`
const WEBSITE_ID = `${SITE.url}/#website`

const person = (role: string, description: string): JsonLd => ({
  "@type": "Person",
  "@id": PERSON_ID,
  name: SITE.name,
  jobTitle: role,
  description,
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
})

const website = (description: string): JsonLd => ({
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: `${SITE.url}/`,
  name: SITE.name,
  description,
  inLanguage: Object.values(HTML_LANG),
  publisher: { "@id": PERSON_ID },
})

/** Reference other nodes use to credit the site owner. */
export const PERSON_REF = { "@id": PERSON_ID }

const pageUrl = (language: Language, path: string) =>
  `${SITE.url}${localizedPath(language, path)}`

export function resolveSeo(
  {
    title,
    description,
    path,
    image = "home",
    imageAlt,
    jsonLd = [],
    noindex = false,
  }: SeoOptions,
  language: Language,
  t: Translations
): ResolvedSeo {
  const role = t.hero.title
  const fullTitle = title ? `${title} · ${SITE.name}` : `${SITE.name} — ${role}`
  const about = t.seo.home.description
    .replace("{role}", role)
    .replace("{years}", getYearsLabel(language))
  const summary = description ?? about
  const canonical = pageUrl(language, path)

  return {
    title: fullTitle,
    description: summary,
    canonical,
    language,
    alternates: noindex
      ? []
      : [
          ...LANGUAGES.map((l) => ({
            hrefLang: HREFLANG[l],
            href: pageUrl(l, path),
          })),
          { hrefLang: "x-default", href: pageUrl(DEFAULT_LANGUAGE, path) },
        ],
    image: `${SITE.url}/og/${image}.png`,
    imageAlt: imageAlt ?? `${fullTitle}. ${SITE.stack.join(", ")}.`,
    noindex,
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [
        person(role, about),
        website(about),
        {
          "@type": path === "/" ? "ProfilePage" : "WebPage",
          "@id": `${canonical}#webpage`,
          url: canonical,
          name: fullTitle,
          description: summary,
          inLanguage: HTML_LANG[language],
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
export let lastRenderedSeo: ResolvedSeo | undefined

/** Declares a page's metadata: static at build time, live on navigation. */
export function useSeo(options: SeoOptions) {
  const { language, t } = useLanguage()
  const seo = resolveSeo(options, language, t)

  // eslint-disable-next-line react-hooks/globals -- read by the prerenderer
  lastRenderedSeo = seo

  const serialized = JSON.stringify(seo)

  useEffect(() => {
    applySeo(JSON.parse(serialized) as ResolvedSeo)
  }, [serialized])
}

function applySeo(seo: ResolvedSeo) {
  document.title = seo.title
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
  for (const { hrefLang, href } of seo.alternates) {
    document
      .querySelector(`link[hreflang="${hrefLang}"]`)
      ?.setAttribute("href", href)
  }

  const script = document.querySelector('script[type="application/ld+json"]')
  if (script) script.textContent = JSON.stringify(seo.jsonLd)
}

function setMeta(attr: "name" | "property", key: string, value: string) {
  document
    .querySelector(`meta[${attr}="${key}"]`)
    ?.setAttribute("content", value)
}
