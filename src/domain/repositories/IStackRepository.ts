import type { StackItem } from "../entities/StackItem"

export interface IStackRepository {
  getAll(): StackItem[]
}
