import { forwardRef, useEffect, useImperativeHandle, useRef } from "react"

// model-viewer is loaded by the <script> tag in index.html (same as Kitchenart_main_360/index.html)
type ModelViewer = HTMLElement & { canActivateAR: boolean; activateAR: () => Promise<void> }

const BASE = import.meta.env.BASE_URL

export type ArHandle = {
  /** Opens AR; returns false when this device can't (desktop) so the caller can show a notice. */
  open: () => boolean
}

/**
 * Hidden <model-viewer id="ar"> used only for "Try in AR".
 * Attributes copied as-is from Kitchenart_main_360/index.html; only the file paths point at public/.
 */
export const ArViewer = forwardRef<ArHandle>(function ArViewer(_, ref) {
  const hostRef = useRef<HTMLDivElement>(null)
  const mvRef = useRef<ModelViewer | null>(null)

  useEffect(() => {
    const mv = document.createElement("model-viewer") as ModelViewer
    const attrs: Record<string, string> = {
      id: "ar",
      src: `${BASE}pot.glb`,
      "ios-src": `${BASE}pot.usdz`,
      loading: "eager",
      ar: "",
      "ar-modes": "webxr scene-viewer quick-look",
      "ar-scale": "fixed",
      "ar-placement": "floor",
      "environment-image": `${BASE}studio.hdr`,
      "tone-mapping": "neutral",
      "shadow-intensity": "0.7",
      alt: "키친아트 냄비 AR",
    }
    for (const [k, v] of Object.entries(attrs)) mv.setAttribute(k, v)
    hostRef.current!.appendChild(mv)
    mvRef.current = mv
    return () => {
      mv.remove()
      mvRef.current = null
    }
  }, [])

  useImperativeHandle(ref, () => ({
    open() {
      const ar = mvRef.current
      if (ar?.canActivateAR) {
        ar.activateAR()
        return true
      }
      return false
    },
  }))

  return <div ref={hostRef} />
})
