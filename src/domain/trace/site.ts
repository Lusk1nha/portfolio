/** Second levels under which names are registered: `loja.com.br`. */
const SHARED_SECOND = /^(com?|org|net|gov|gob|gouv|edu|ac|mil)$/
/** Those of one country only: elsewhere `app.co` is somebody's own name. */
const SHARED_IN: Record<string, RegExp> = {
  br: /^(ind|art|blog|eco|adv|app|med|tur|tv|log|wiki|emp|srv|dev|tec|jus|leg)$/,
  jp: /^(or|ne|go)$/,
  kr: /^(or|ne|go)$/,
  in: /^(firm|gen|ind)$/,
  mx: /^nom$/,
  es: /^nom$/,
}

/** Hosts that rent their subdomains: each one has its own owner. */
const RENTED = [
  "azureedge.net",
  "azurewebsites.net",
  "blogspot.com",
  "cloudfront.net",
  "cloudfunctions.net",
  "firebaseapp.com",
  "github.io",
  "herokuapp.com",
  "myshopify.com",
  "netlify.app",
  "pages.dev",
  "run.app",
  "vercel.app",
  "web.app",
  "workers.dev",
]

/**
 * The name somebody registered, which tells whose a host is: `api.loja.com.br`
 * and `www.loja.com.br` are both `loja.com.br`. A short list, not the whole
 * public one: where it is wrong, the visitor can say that a host is the site's.
 */
export function siteOf(host: string): string {
  // An address in numbers has no name; a storage bucket is somebody's whole.
  if (/^[\d.]+$|:|\.amazonaws\.com$/.test(host)) return host
  const labels = host.toLowerCase().split(".")
  const [second = "", last = ""] = labels.slice(-2)
  const rented = RENTED.some((name) => host.endsWith(`.${name}`))
  const shared =
    (last.length === 2 && SHARED_SECOND.test(second)) ||
    !!SHARED_IN[last]?.test(second)
  return labels.slice(rented || shared ? -3 : -2).join(".")
}
