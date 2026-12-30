import { StrictMode } from "react"
import { createRoot, hydrateRoot } from "react-dom/client"
import "./tracer.css"
import { languageFromPath } from "@/domain/value-objects/Language"
import { TracerApp } from "./TracerApp"

// No analytics, no session recording: nothing of the site's entry is imported.
const container = document.getElementById("root")!
const app = (
  <StrictMode>
    <TracerApp initialLanguage={languageFromPath(window.location.pathname)} />
  </StrictMode>
)
if (container.hasChildNodes()) hydrateRoot(container, app)
else createRoot(container).render(app)
