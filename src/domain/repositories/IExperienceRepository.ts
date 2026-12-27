import type { CareerInterlude, Experience } from "../entities/Experience"

export interface IExperienceRepository {
  getAll(): Experience[]
  getInterludes(): CareerInterlude[]
}
