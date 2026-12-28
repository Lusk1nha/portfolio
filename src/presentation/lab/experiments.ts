import type { ComponentType } from "react"
import type { ExperimentId } from "@/domain/lab/experiments"
import { ParticlesExperiment } from "./ParticlesExperiment"

/** What renders each experiment; the type demands one for every record. */
export const EXPERIMENT_VIEWS: Record<ExperimentId, ComponentType> = {
  particles: ParticlesExperiment,
}
