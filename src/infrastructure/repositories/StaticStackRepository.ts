import type { IStackRepository } from "@/domain/repositories/IStackRepository"
import type { StackItem } from "@/domain/entities/StackItem"
import { STACK_ITEMS } from "../data/stack.data"

export class StaticStackRepository implements IStackRepository {
  getAll(): StackItem[] {
    return STACK_ITEMS
  }
}
