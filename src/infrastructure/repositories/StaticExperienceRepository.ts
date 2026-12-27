import type { IExperienceRepository } from "@/domain/repositories/IExperienceRepository"
import type {
  CareerInterlude,
  Experience,
  ExperienceFacts,
} from "@/domain/entities/Experience"
import type { Content } from "../content/types"
import { CAREER_INTERLUDES, EXPERIENCES } from "../data/experiences.data"

export class StaticExperienceRepository implements IExperienceRepository {
  private readonly content: Content

  constructor(content: Content) {
    this.content = content
  }

  getAll(): Experience[] {
    return EXPERIENCES.map((facts) => localize(facts, this.content))
  }

  getInterludes(): CareerInterlude[] {
    return CAREER_INTERLUDES.map((facts) => ({
      ...facts,
      title: this.content.interludes[facts.id],
    }))
  }
}

function localize(
  { outcome, ...facts }: ExperienceFacts,
  content: Content
): Experience {
  const { outcome: label, ...text } = content.experiences[facts.id]
  return {
    ...facts,
    ...text,
    outcome: outcome ? { value: outcome, label: label! } : undefined,
  }
}
