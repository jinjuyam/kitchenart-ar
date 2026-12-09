import { useEffect, useRef } from "react"

import { SETS, type ColorKey } from "@/components/kitchenart/colorSets"

/**
 * 360° turntable of photos, ported as-is from Kitchenart_main_360/index.html.
 * One canvas, only the nearest frame is drawn (no cross-fade, so the logo never doubles).
 * Frames: public/frames/ (Cream) and public/frames_sage/ (Sage), f_000.webp … f_358.webp
 * (2° apart, transparent WebP). Only Cream loads at first; a set loads the first time its chip is picked.
 *
 * `active` is the only addition: the home sits under the splash / detail page, so the
 * entrance and the rotation wait until it is on screen (like the IntersectionObserver pause).
 * `color` replaces the reference's chip click handler (the chips live in KitchenartHome).
 */
const FRAMES = 180 // 2° apart (60 renders + 120 in-between photos)
const STEP = 360 / FRAMES
const SEC_PER_TURN = 20 // about 20 s per turn
const BASE = import.meta.env.BASE_URL

const src = (i: number, dir = "frames") => `${BASE}${dir}/f_${String(i * STEP).padStart(3, "0")}.webp`

// a bit slower at the front, a bit faster at the sides/back (70% – 120%)
const speedAt = (a: number) => {
  const rad = (a * Math.PI) / 180
  return 0.95 - 0.25 * Math.cos(rad)
}

export function SpinViewer({ active, color }: { active: boolean; color: ColorKey }) {
  const spinRef = useRef<HTMLDivElement>(null)
  const posterRef = useRef<HTMLImageElement>(null)
  const cvRef = useRef<HTMLCanvasElement>(null)
  const activeRef = useRef(active)
  const startRef = useRef<() => void>(() => {})
  const pickRef = useRef<(key: ColorKey) => void>(() => {})

  useEffect(() => {
    const spin = spinRef.current!
    const cv = cvRef.current!
    const poster = posterRef.current!
    const ctx = cv.getContext("2d")!
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    // photo sets per color (reference: SETS[key].imgs); only Cream loads at first
    let color: ColorKey = "cream"
    let imgs: HTMLImageElement[] = new Array(FRAMES)
    const setImgs: Partial<Record<ColorKey, HTMLImageElement[]>> = { cream: imgs }
    let prevImgs: HTMLImageElement[] | null = null
    let loaded = 0
    let disposed = false
    let raf = 0
    let posterTimer = 0

    // angle: 0 = front (logo), increases clockwise
    let angle = reduce ? 0 : -30
    let lastDrawn = -1

    function resize() {
      const r = spin.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 3)
      cv.width = Math.round(r.width * dpr)
      cv.height = Math.round(r.height * dpr)
      lastDrawn = -1 // size changed: draw again
      draw(angle)
    }

    // draw only the nearest of the 2°-apart photos (never two on top of each other)
    function draw(a: number) {
      const i0 = ((Math.round(a / STEP) % FRAMES) + FRAMES) % FRAMES
      if (i0 === lastDrawn) return // same photo: don't redraw
      let a0: HTMLImageElement | undefined = imgs[i0]
      // the new color's photo hasn't arrived yet: keep showing the previous color's photo for now
      if (!a0 || !a0.complete || !a0.naturalWidth) a0 = prevImgs?.[i0]
      if (!a0 || !a0.complete || !a0.naturalWidth) return
      const s = Math.min(cv.width / a0.naturalWidth, cv.height / a0.naturalHeight)
      const w = a0.naturalWidth * s
      const h = a0.naturalHeight * s
      ctx.clearRect(0, 0, cv.width, cv.height)
      ctx.drawImage(a0, (cv.width - w) / 2, (cv.height - h) / 2, w, h)
      lastDrawn = i0
    }

    let state: "intro" | "auto" | "drag" | "coast" = "intro"
    let last = 0
    let introStart = 0
    let vel = 0
    let resumeAt = 0
    let visible = true

    function frame(t: number) {
      const dt = last ? Math.min((t - last) / 1000, 0.05) : 0
      last = t
      if (visible && activeRef.current && !reduce) {
        if (state === "intro") {
          if (!introStart) introStart = t
          const p = Math.min((t - introStart) / 1200, 1)
          const e = 1 - Math.pow(1 - p, 3)
          angle = -30 + 30 * e
          if (p >= 1) state = "auto"
        } else if (state === "auto") {
          angle += (360 / SEC_PER_TURN) * speedAt(angle) * dt
        } else if (state === "coast") {
          angle += vel * dt
          vel *= Math.pow(0.04, dt) // inertia slows down
          if (Math.abs(vel) < 4 && t > resumeAt) state = "auto"
        }
        draw(angle)
      } else {
        last = 0 // no jump when it comes back
      }
      raf = requestAnimationFrame(frame)
    }

    // drag (horizontal only; vertical swipes still scroll)
    let dragX: number | null = null
    let lastX = 0
    let lastT = 0
    const onDown = (e: PointerEvent) => {
      if (loaded < FRAMES) return
      dragX = e.clientX
      lastX = e.clientX
      lastT = performance.now()
      state = "drag"
      vel = 0
      spin.classList.add("dragging", "touched")
      spin.setPointerCapture(e.pointerId)
    }
    const onMove = (e: PointerEvent) => {
      if (dragX === null) return
      const now = performance.now()
      const dx = e.clientX - lastX
      const d = -dx * 0.6 // 1px drag = 0.6°
      angle += d
      const dtm = Math.max(now - lastT, 1) / 1000
      vel = d / dtm
      lastX = e.clientX
      lastT = now
      draw(angle)
    }
    const end = (e: PointerEvent) => {
      if (dragX === null) return
      dragX = null
      spin.classList.remove("dragging")
      // pointercancel = the browser took the gesture for a vertical scroll: no fling
      // (otherwise a 2px wobble at the start of the swipe flings the pot at full speed)
      if (e.type === "pointercancel") vel = 0
      vel = Math.max(Math.min(vel, 600), -600)
      resumeAt = performance.now() + 2000
      state = "coast"
    }
    spin.addEventListener("pointerdown", onDown)
    spin.addEventListener("pointermove", onMove)
    spin.addEventListener("pointerup", end)
    spin.addEventListener("pointercancel", end)

    // pause when scrolled off screen
    const io = new IntersectionObserver((es) => {
      visible = es[0].isIntersecting
      last = 0
    })
    io.observe(spin)
    window.addEventListener("resize", resize)

    // the canvas appears once every frame is loaded and the home is on screen
    let started = false
    startRef.current = () => {
      if (started || disposed || loaded < FRAMES || !activeRef.current) return
      started = true
      resize()
      spin.classList.add("ready")
      posterTimer = window.setTimeout(() => {
        poster.style.display = "none"
      }, 700)
      if (reduce) {
        angle = 0
        draw(0)
      } else raf = requestAnimationFrame(frame)
    }

    // preload frames, nearest to the front first
    const order = [...Array(FRAMES).keys()].sort((a, b) => {
      const d = (i: number) => Math.min(i, FRAMES - i)
      return d(a) - d(b)
    })
    order.forEach((i) => {
      const im = new Image()
      im.decoding = "async"
      im.onload = () => {
        if (disposed) return
        loaded++
        if (loaded === FRAMES) startRef.current()
      }
      im.src = src(i)
      imgs[i] = im
    })

    // color sets (reference: loadSet + the chip click handler)
    function loadSet(key: ColorKey) {
      const have = setImgs[key]
      if (have) return have
      const set = new Array<HTMLImageElement>(FRAMES)
      setImgs[key] = set
      order.forEach((i) => {
        const im = new Image()
        im.decoding = "async"
        im.onload = () => {
          if (disposed) return
          if (color === key) {
            lastDrawn = -1
            draw(angle)
          }
        }
        im.src = src(i, SETS[key].dir)
        set[i] = im
      })
      return set
    }
    pickRef.current = (key) => {
      if (key === color) return
      prevImgs = imgs
      color = key
      imgs = loadSet(key)
      lastDrawn = -1
      draw(angle)
    }

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      clearTimeout(posterTimer)
      io.disconnect()
      window.removeEventListener("resize", resize)
      spin.removeEventListener("pointerdown", onDown)
      spin.removeEventListener("pointermove", onMove)
      spin.removeEventListener("pointerup", end)
      spin.removeEventListener("pointercancel", end)
      Object.values(setImgs).forEach((set) => set?.forEach((im) => im && (im.onload = null)))
    }
  }, [])

  useEffect(() => {
    activeRef.current = active
    if (active) startRef.current()
  }, [active])

  useEffect(() => {
    pickRef.current(color)
  }, [color])

  return (
    <div
      ref={spinRef}
      className="spin"
      role="img"
      aria-label="키친아트 세라믹 냄비, 드래그해서 돌려보기"
    >
      <img ref={posterRef} src={src(0)} alt="" />
      <canvas ref={cvRef} />
      <div className="hint">← 드래그해서 돌려보세요 →</div>
    </div>
  )
}
