/**
 * What the page is allowed to do, added to its HTML by the build. It holds on
 * top of the site's headers: nothing may open a connection. The hash is the
 * theme script's; the prerenderer fails when it goes stale. `'self'` among the
 * workers is for the one that keeps the tool's files for offline use.
 */
export const POLICY =
  "default-src 'none'; script-src 'self' 'wasm-unsafe-eval' 'sha256-Y2Nx+2lOMsXKeYAUOzMgYRXmjaNsyoZ6lUW1aG2QShA='; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; manifest-src 'self'; connect-src 'none'; form-action 'none'; base-uri 'none'"
