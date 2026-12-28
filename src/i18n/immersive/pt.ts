import type { StationId } from "@/domain/immersive/stations"
import type { Gate } from "@/domain/immersive/tiers"

/** Words only the immersive mode says; downloaded with it, one language. */
export interface ImmersiveCopy {
  label: string
  exit: string
  stations: string
  keys: string
  station: Record<StationId, string>
  about: Record<StationId, string>
  choose: string
  /** Asked first, with the size, of who is saving data. */
  load: string
  failed: string
  gate: Record<Gate, string>
}

export const copy: ImmersiveCopy = {
  label: "O sistema por dentro",
  exit: "sair",
  stations: "Paradas",
  keys: "← → ou 1 a 5",
  station: {
    boot: "boot",
    projects: "projetos",
    stack: "stack",
    experience: "experiência",
    contact: "contato",
  },
  about: {
    boot: "É assim que eu imagino os sistemas em que trabalho: um pedido entra, espera a vez, é processado e fica guardado. É uma ilustração, não o mapa de um sistema real.",
    projects: "Cada cartucho é um projeto. A cor diz em que estado ele está.",
    stack:
      "Os workers fazem o trabalho, o banco guarda em camadas e o cache responde rápido. Estas são as ferramentas com que eu construo cada parte.",
    experience:
      "O mural de logs: cada cargo é um registro, do mais novo para o mais antigo.",
    contact: "Toda mensagem entra pelo gateway e espera a vez na fila.",
  },
  choose: "Escolha um projeto",
  load: "carregar em 3D",
  failed: "o 3D não abriu: imagem parada",
  gate: {
    "less-motion": "menos movimento ativo: imagem parada",
    "no-webgl2": "sem WebGL2 neste navegador: imagem parada",
  },
}
