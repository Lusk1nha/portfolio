/**
 * The "lp" mark. Paths share one coordinate space; `pnpm images` writes the
 * SVG and PNG icons from here and the Logo component draws the same shapes.
 */
export const BRAND = {
  colors: { background: "#0b0e14", letters: "#efe6da", accent: "#ff9f38" },
  letters: [
    // l
    "M491 451H638V863H684V947H491V863H538V538H491Z",
    // p, with its counter cut out
    "M720 599H821V631C838 608 860 596 888 596H930C1012 596 1060 644 1060 726V817C1060 899 1012 947 930 947H870C850 947 833 938 821 920V1058H720ZM863 681C837 681 821 697 821 723V821C821 847 837 863 863 863H917C943 863 959 847 959 821V723C959 697 943 681 917 681Z",
  ],
  /** Cursor block under the p. */
  cursor: "M631 1075H821V1158H631Z",
  /** "da hora": a clock at large sizes, a dot where it would blur. */
  clock: {
    cx: 1068,
    cy: 519,
    r: 64,
    strokeWidth: 10,
    hands: "M1068 481V520L1095 541",
  },
  dot: { cx: 1068, cy: 522, r: 60 },
  viewBox: "488 448 652 713",
} as const
