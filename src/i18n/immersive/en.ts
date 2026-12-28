import type { ImmersiveCopy } from "./pt"

export const copy: ImmersiveCopy = {
  label: "The system from the inside",
  exit: "exit",
  stations: "Stops",
  keys: "← → or 1 to 5",
  station: {
    boot: "boot",
    projects: "projects",
    stack: "stack",
    experience: "experience",
    contact: "contact",
  },
  about: {
    boot: "This is how I picture the systems I work on: a request comes in, waits its turn, is worked on and is stored. It is an illustration, not the map of a real system.",
    projects:
      "Each cartridge is a project. Its colour says what state it is in.",
    stack:
      "Workers do the work, the database keeps it in layers and the cache answers fast. These are the tools I build each part with.",
    experience:
      "The wall of logs: every role is an entry, from the newest to the oldest.",
    contact:
      "Every message comes in through the gateway and waits in the queue.",
  },
  choose: "Choose a project",
  load: "load in 3D",
  failed: "3D did not start: still picture",
  gate: {
    "less-motion": "less motion is on: still picture",
    "no-webgl2": "no WebGL2 in this browser: still picture",
  },
}
