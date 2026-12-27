import type { IClientRepository } from "@/domain/repositories/IClientRepository"
import type { Client } from "@/domain/entities/Client"
import type { Content } from "../content/types"
import { CLIENTS } from "../data/clients.data"

export class StaticClientRepository implements IClientRepository {
  private readonly content: Content

  constructor(content: Content) {
    this.content = content
  }

  getAll(): Client[] {
    return CLIENTS.map((facts) => ({
      ...facts,
      project: this.content.clients[facts.id],
    }))
  }
}
