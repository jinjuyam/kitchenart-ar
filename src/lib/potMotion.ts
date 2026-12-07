/**
 * "Turning the pot slowly by hand" motion for a <model-viewer>.
 * Ported from Kitchenart_stage3_logo_fix/index.html. Everything is driven by writing camera-orbit every frame.
 * theta = horizontal camera angle in degrees (0 = front, logo visible).
 */
import type { ModelViewerElement } from "@google/model-viewer"

export const PHI = 78 // camera height: looking slightly down
export const START = -30 // first frame / poster angle
export const RADIUS = "96%" // camera a bit closer than model-viewer's auto framing, so the pot fills the band like the Figma photo

const INTRO_MS = 1200 // -30° → 0°, ease-out
const BASE = 360 / 20 // 18°/s; with the 0.7–1.2 profile one turn ≈ 21.8 s
const SLOW = 0.7 // speed at the front (logo)
const FAST = 1.2 // speed at the back
const A = (SLOW + FAST) / 2
const B = (FAST - SLOW) / 2
const RAMP_S = 1.2 // auto-rotation eases back in over this long
const HOLD_MS = 2000 // pause before auto-rotation resumes
const DRAG_DEG_PER_PX = 0.45
const FRICTION_S = 0.2 // inertia decay (a short, gentle coast)
const MAX_FLING = 300 // deg/s → coast ≤ ~60°
const COLOR_MS = 400

const easeOutCubic = (p: number) => 1 - Math.pow(1 - p, 3)
const easeInOutSine = (p: number) => -(Math.cos(Math.PI * p) - 1) / 2
const smoothstep = (p: number) => p * p * (3 - 2 * p)
const clamp01 = (p: number) => Math.min(1, Math.max(0, p))

export type RGB = [number, number, number]

/** CSS hex (sRGB) → linear RGB, which glTF baseColorFactor expects */
export function hexToLinear(hex: string): RGB {
  const n = parseInt(hex.slice(1), 16)
  const ch = (v: number) => {
    const c = v / 255
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  }
  return [ch((n >> 16) & 255), ch((n >> 8) & 255), ch(n & 255)]
}

type Mode = "wait" | "intro" | "auto" | "drag" | "inertia" | "hold" | "toFront" | "still"

export function attachPotMotion(viewer: ModelViewerElement, opts: { onReveal: () => void }) {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)")
  let theta = reduceMotion.matches ? 0 : START
  let applied: number | null = null
  let mode: Mode = "wait"
  let modeStart = 0
  let ramp = 0
  let velocity = 0
  let holdUntil = 0
  let tween: { from: number; to: number; start: number; dur: number } | null = null
  let colorTween: { from: RGB; to: RGB; start: number } | null = null
  let pendingColor: RGB | null = null
  let rafId = 0
  let last = 0
  let onScreen = true
  let destroyed = false
  let active = false // false while the splash or the detail page covers the home
  let started = false // entrance played
  let posterReady = false

  const setMode = (m: Mode, now = performance.now()) => {
    mode = m
    modeStart = now
  }

  const applyOrbit = () => {
    if (theta === applied) return
    applied = theta
    viewer.cameraOrbit = `${theta}deg ${PHI}deg ${RADIUS}`
    viewer.jumpCameraToGoal() // no built-in smoothing: we already animate every frame
  }

  // ── colour: only materials whose name starts with "Ivory ceramic" (body, lid) ──
  const ceramicMats = () => viewer.model?.materials.filter((m) => m.name.startsWith("Ivory ceramic")) ?? []
  const setCeramic = (rgb: RGB) =>
    ceramicMats().forEach((m) => m.pbrMetallicRoughness.setBaseColorFactor([rgb[0], rgb[1], rgb[2], 1]))

  const stepColor = (now: number) => {
    if (!colorTween) return
    const p = clamp01((now - colorTween.start) / COLOR_MS)
    const k = easeInOutSine(p)
    const { from, to } = colorTween
    setCeramic([from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k, from[2] + (to[2] - from[2]) * k])
    if (p >= 1) colorTween = null
  }

  const frame = (now: number) => {
    rafId = 0
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0
    last = now

    switch (mode) {
      case "intro": {
        const p = clamp01((now - modeStart) / INTRO_MS)
        theta = START + (0 - START) * easeOutCubic(p)
        if (p >= 1) {
          ramp = 0
          setMode("auto", now)
        }
        break
      }
      case "auto": {
        ramp = Math.min(1, ramp + dt / RAMP_S)
        const rad = (theta * Math.PI) / 180
        theta += BASE * (A - B * Math.cos(rad)) * smoothstep(ramp) * dt
        if (Math.abs(theta) > 3600) theta %= 360 // a full turn looks identical
        break
      }
      case "inertia":
        theta += velocity * dt
        velocity *= Math.exp(-dt / FRICTION_S)
        if (Math.abs(velocity) < 1.5) {
          holdUntil = now + HOLD_MS
          setMode("hold", now)
        }
        break
      case "toFront": {
        const t = tween!
        const p = clamp01((now - t.start) / t.dur)
        theta = t.from + (t.to - t.from) * easeInOutSine(p)
        if (p >= 1) {
          holdUntil = now + HOLD_MS
          setMode("hold", now)
        }
        break
      }
      case "hold":
        if (now >= holdUntil && !reduceMotion.matches) {
          ramp = 0
          setMode("auto", now)
        }
        break
    }

    applyOrbit()
    stepColor(now)
    schedule()
  }

  function schedule() {
    if (destroyed) return
    const animating = mode === "intro" || mode === "auto" || mode === "inertia" || mode === "toFront" || mode === "hold"
    const busy = active && onScreen && !document.hidden && (animating || colorTween !== null)
    if (busy && !rafId) rafId = requestAnimationFrame(frame)
    if (!busy) last = 0 // avoid a jump when we come back
  }

  // pause when the pot is scrolled out of view or the tab is hidden (saves battery)
  const io = new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting
    schedule()
  })
  io.observe(viewer)
  document.addEventListener("visibilitychange", schedule)

  // ── first appearance: the poster (same -30° pose) fades in; the 3D model replaces it in place, then turns to the front ──
  const poster = viewer.getAttribute("poster")
  if (poster) {
    const img = new Image()
    img.onload = img.onerror = () =>
      requestAnimationFrame(() => {
        posterReady = true
        if (active && !destroyed) opts.onReveal()
      })
    img.src = poster
  }

  /** Entrance plays once: when the model is loaded AND the home is actually visible. */
  const maybeStart = () => {
    if (!active || !viewer.loaded || started || destroyed) return
    started = true
    opts.onReveal()
    if (reduceMotion.matches) {
      theta = 0
      setMode("still")
      applyOrbit()
      return
    }
    setMode("intro")
    schedule()
  }

  const onLoad = () => {
    if (pendingColor) setCeramic(pendingColor)
    applyOrbit()
    maybeStart()
  }
  viewer.addEventListener("load", onLoad)

  const onReduceChange = () => {
    if (reduceMotion.matches) {
      theta = Math.round(theta / 360) * 360
      setMode("still")
      applyOrbit()
    } else if (viewer.loaded) {
      ramp = 0
      setMode("auto")
      schedule()
    }
  }
  reduceMotion.addEventListener("change", onReduceChange)

  // ── drag to turn (horizontal only; vertical swipes scroll the page via touch-action: pan-y) ──
  let drag: { id: number; x0: number; y0: number; theta0: number; active: boolean; lastT: number; lastTheta: number } | null =
    null

  const onDown = (e: PointerEvent) => {
    if (!viewer.loaded || (e.pointerType === "mouse" && e.button !== 0)) return
    drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, theta0: theta, active: false, lastT: e.timeStamp, lastTheta: theta }
  }
  const onMove = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return
    const dx = e.clientX - drag.x0
    const dy = e.clientY - drag.y0
    if (!drag.active) {
      if (Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) {
        drag.active = true
        drag.x0 = e.clientX // start from here, no jump
        drag.theta0 = theta
        viewer.setPointerCapture(e.pointerId)
        viewer.classList.add("is-dragging")
        velocity = 0
        setMode("drag")
      } else if (Math.abs(dy) > 6) {
        drag = null // vertical: let the page scroll
      }
      return
    }
    theta = drag.theta0 - (e.clientX - drag.x0) * DRAG_DEG_PER_PX
    const dtS = (e.timeStamp - drag.lastT) / 1000
    if (dtS > 0) {
      const v = (theta - drag.lastTheta) / dtS
      velocity = velocity * 0.6 + v * 0.4 // smoothed finger speed
      drag.lastT = e.timeStamp
      drag.lastTheta = theta
    }
    applyOrbit()
  }
  const endDrag = (e: PointerEvent, cancelled: boolean) => {
    if (!drag || e.pointerId !== drag.id) return
    const wasActive = drag.active
    const restMs = e.timeStamp - drag.lastT // time since the finger last moved
    drag = null
    viewer.classList.remove("is-dragging")
    if (!wasActive) return
    if (cancelled || restMs > 80) velocity = 0 // a finger that stopped before lifting should not fling
    velocity = Math.max(-MAX_FLING, Math.min(MAX_FLING, velocity))
    if (reduceMotion.matches) {
      setMode("still")
      return
    }
    setMode("inertia")
    schedule()
  }
  const onUp = (e: PointerEvent) => endDrag(e, false)
  const onCancel = (e: PointerEvent) => endDrag(e, true)
  viewer.addEventListener("pointerdown", onDown)
  viewer.addEventListener("pointermove", onMove)
  viewer.addEventListener("pointerup", onUp)
  viewer.addEventListener("pointercancel", onCancel)

  /** Turn back to the front (logo) slowly, hold 2 s, then resume. */
  const turnToFront = () => {
    if (!viewer.loaded || mode === "drag" || mode === "intro") return
    const to = Math.round(theta / 360) * 360
    if (reduceMotion.matches) {
      theta = to
      applyOrbit()
      return
    }
    const dist = Math.abs(to - theta)
    tween = { from: theta, to, start: performance.now(), dur: Math.min(2200, Math.max(800, (dist / 60) * 1000)) }
    setMode("toFront", tween.start)
    schedule()
  }

  return {
    /** Home visible (true) or covered by the splash / detail page (false: motion pauses). */
    setActive(a: boolean) {
      active = a
      if (a) {
        if (posterReady) opts.onReveal()
        maybeStart()
      }
      schedule()
    },
    /** Cross-fade the ceramic colour over 0.4 s and bring the logo to the front. */
    setColor(rgb: RGB, { turn = true } = {}) {
      pendingColor = rgb
      const mats = ceramicMats()
      if (!mats.length) return // not loaded yet: applied on load
      const f = mats[0].pbrMetallicRoughness.baseColorFactor
      colorTween = { from: [f[0], f[1], f[2]], to: rgb, start: performance.now() }
      if (!onScreen || document.hidden) {
        setCeramic(rgb)
        colorTween = null
      }
      if (turn) turnToFront()
      schedule()
    },
    destroy() {
      destroyed = true
      if (rafId) cancelAnimationFrame(rafId)
      io.disconnect()
      document.removeEventListener("visibilitychange", schedule)
      reduceMotion.removeEventListener("change", onReduceChange)
      viewer.removeEventListener("load", onLoad)
      viewer.removeEventListener("pointerdown", onDown)
      viewer.removeEventListener("pointermove", onMove)
      viewer.removeEventListener("pointerup", onUp)
      viewer.removeEventListener("pointercancel", onCancel)
    },
  }
}
