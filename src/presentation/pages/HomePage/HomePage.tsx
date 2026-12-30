import type { ReactNode } from "react"
import { Hero } from "@/presentation/sections/Hero/Hero"
import { About } from "@/presentation/sections/About/About"
import { FeaturedProjects } from "@/presentation/sections/FeaturedProjects/FeaturedProjects"
import { ExperienceTimeline } from "@/presentation/sections/ExperienceTimeline/ExperienceTimeline"
import { StackGrid } from "@/presentation/sections/StackGrid/StackGrid"
import { ToolSpotlight } from "@/presentation/sections/ToolSpotlight/ToolSpotlight"
import { LabSpotlight } from "@/presentation/sections/LabSpotlight/LabSpotlight"
import { ContactSection } from "@/presentation/sections/ContactSection/ContactSection"
import { useSeo } from "@/presentation/hooks/useSeo"

/** The id doubles as the anchor and as the header item to highlight. */
function HomeSection({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div id={id} data-nav-section className="border-t border-(--border)">
      {children}
    </div>
  )
}

export function HomePage() {
  useSeo({ path: "/" })

  return (
    <>
      <Hero />
      <div id="about" className="border-t border-(--border)">
        <About />
      </div>
      <HomeSection id="projects">
        <FeaturedProjects />
      </HomeSection>
      <HomeSection id="tools">
        <ToolSpotlight tool="limpaLog" />
      </HomeSection>
      <HomeSection id="lab">
        <LabSpotlight />
      </HomeSection>
      <HomeSection id="experience">
        <ExperienceTimeline compact />
      </HomeSection>
      <HomeSection id="stack">
        <StackGrid compact />
      </HomeSection>
      <HomeSection id="contact">
        <ContactSection />
      </HomeSection>
    </>
  )
}
