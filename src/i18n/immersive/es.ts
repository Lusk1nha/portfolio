import type { ImmersiveCopy } from "./pt"

export const copy: ImmersiveCopy = {
  label: "El sistema por dentro",
  exit: "salir",
  stations: "Paradas",
  keys: "← → o 1 a 5",
  station: {
    boot: "boot",
    projects: "proyectos",
    stack: "stack",
    experience: "experiencia",
    contact: "contacto",
  },
  about: {
    boot: "Así imagino los sistemas en los que trabajo: una petición entra, espera su turno, se procesa y queda guardada. Es una ilustración, no el mapa de un sistema real.",
    projects:
      "Cada cartucho es un proyecto. El color indica en qué estado está.",
    stack:
      "Los workers hacen el trabajo, la base de datos guarda en capas y la caché responde rápido. Estas son las herramientas con las que construyo cada parte.",
    experience:
      "El muro de logs: cada puesto es un registro, del más nuevo al más antiguo.",
    contact: "Cada mensaje entra por el gateway y espera su turno en la cola.",
  },
  choose: "Elige un proyecto",
  load: "cargar en 3D",
  failed: "el 3D no se abrió: imagen fija",
  gate: {
    "less-motion": "menos movimiento activado: imagen fija",
    "no-webgl2": "sin WebGL2 en este navegador: imagen fija",
  },
}
