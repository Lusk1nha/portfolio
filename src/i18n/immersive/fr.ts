import type { ImmersiveCopy } from "./pt"

export const copy: ImmersiveCopy = {
  label: "Le système vu de l’intérieur",
  exit: "quitter",
  stations: "Étapes",
  keys: "← → ou 1 à 5",
  station: {
    boot: "boot",
    projects: "projets",
    stack: "stack",
    experience: "expérience",
    contact: "contact",
  },
  about: {
    boot: "C’est ainsi que j’imagine les systèmes sur lesquels je travaille : une requête entre, attend son tour, est traitée puis conservée. C’est une illustration, pas le plan d’un système réel.",
    projects: "Chaque cartouche est un projet. Sa couleur indique son état.",
    stack:
      "Les workers font le travail, la base de données conserve en couches et le cache répond vite. Voici les outils avec lesquels je construis chaque partie.",
    experience:
      "Le mur de logs : chaque poste est une entrée, du plus récent au plus ancien.",
    contact:
      "Chaque message entre par la gateway et attend son tour dans la file.",
  },
  choose: "Choisissez un projet",
  load: "charger en 3D",
  failed: "la 3D n’a pas démarré : image fixe",
  gate: {
    "less-motion": "moins d’animations activé : image fixe",
    "no-webgl2": "pas de WebGL2 dans ce navigateur : image fixe",
  },
}
