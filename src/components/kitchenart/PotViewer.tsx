import { useEffect, useRef } from "react"
import { ModelViewerElement } from "@google/model-viewer"

import potGlb from "@/assets/kitchenart/pot.glb?url"
import potPoster from "@/assets/kitchenart/pot-poster-3d.png"
import { attachPotMotion, hexToLinear, PHI, RADIUS, START, type RGB } from "@/lib/potMotion"

// Draco decoder is served from this site (public/draco) instead of Google's CDN.
ModelViewerElement.dracoDecoderLocation = `${import.meta.env.BASE_URL}draco/`

export type PotColor = "Cream" | "Black" | "Sage"

// Model colours (linear). Cream = the model's own ivory ceramic.
const MODEL_COLORS: Record<PotColor, RGB> = {
  Cream: [0.7775543396410448, 0.7105664902244221, 0.6470718547827092],
  Black: hexToLinear("#2E2D2B"),
  Sage: hexToLinear("#97A88E"),
}

/**
 * 3D cooking pot (model-viewer) with the "turning it slowly by hand" motion.
 * Replaces the static pot photo in the 390×280 product band.
 */
export function PotViewer({ color, active }: { color: PotColor; active: boolean }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const motionRef = useRef<ReturnType<typeof attachPotMotion> | null>(null)
  const firstColor = useRef(true)

  useEffect(() => {
    const host = hostRef.current!
    const mv = document.createElement("model-viewer") as ModelViewerElement
    const attrs: Record<string, string> = {
      src: potGlb,
      poster: potPoster,
      alt: "키친아트 크림 세라믹 냄비 3D 모델",
      "interaction-prompt": "none",
      "disable-zoom": "",
      "disable-pan": "",
      "disable-tap": "",
      "camera-orbit": `${START}deg ${PHI}deg ${RADIUS}`,
      "field-of-view": "26deg",
      "environment-image": "neutral",
      "tone-mapping": "neutral",
      exposure: "1",
      "shadow-intensity": "0.7",
      "shadow-softness": "1",
      ar: "",
      "ar-modes": "webxr scene-viewer quick-look",
      "ar-scale": "fixed",
      "ar-placement": "floor",
    }
    for (const [k, v] of Object.entries(attrs)) mv.setAttribute(k, v)
    mv.className = "pot-viewer"
    mv.id = "pot"
    host.appendChild(mv)

    motionRef.current = attachPotMotion(mv, { onReveal: () => mv.classList.add("is-in") })
    return () => {
      motionRef.current?.destroy()
      motionRef.current = null
      mv.remove()
    }
  }, [])

  useEffect(() => {
    // first render: just remember the colour; later changes fade + turn to the front
    motionRef.current?.setColor(MODEL_COLORS[color], { turn: !firstColor.current })
    firstColor.current = false
  }, [color])

  useEffect(() => {
    // the entrance waits until the home is on screen; motion pauses while it is covered
    motionRef.current?.setActive(active)
  }, [active])

  return <div ref={hostRef} className="absolute inset-0" />
}
