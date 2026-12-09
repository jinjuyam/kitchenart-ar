// Color sets, ported from SETS in Kitchenart_main_360/index.html.
// dir / glb / usdz are file names under public/ (the same layout as the reference folder).
// chip = chip fill from the reference (Cream #EFEBE3, Sage #BCC4AC).
export const SETS = {
  cream: { dir: "frames", name: "Cream", glb: "pot.glb", usdz: "pot.usdz", chip: "#EFEBE3" },
  sage: { dir: "frames_sage", name: "Sage", glb: "pot_sage.glb", usdz: "pot_sage.usdz", chip: "#BCC4AC" },
} as const

export type ColorKey = keyof typeof SETS
