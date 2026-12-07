import { useEffect, useRef, useState } from "react"

import { StatusBar } from "@/components/kitchenart/StatusBar"
import { KitchenartDetail } from "@/screens/KitchenartDetail"
import { KitchenartHome } from "@/screens/KitchenartHome"
import { SplashScreen } from "@/screens/SplashScreen"

const SPLASH_MS = 2200

// "#detail" in the URL = detail page, so the phone's back gesture closes it.
const isDetailHash = () => window.location.hash === "#detail"

export default function App() {
  const [splash, setSplash] = useState<"show" | "leaving" | "gone">("show")
  const [detail, setDetail] = useState(isDetailHash)
  const pushedDetail = useRef(false)

  useEffect(() => {
    const t = setTimeout(() => setSplash((s) => (s === "show" ? "leaving" : s)), SPLASH_MS)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (splash !== "leaving") return
    const t = setTimeout(() => setSplash("gone"), 500)
    return () => clearTimeout(t)
  }, [splash])

  useEffect(() => {
    const onHash = () => setDetail(isDetailHash())
    window.addEventListener("hashchange", onHash)
    return () => window.removeEventListener("hashchange", onHash)
  }, [])

  const openDetail = () => {
    pushedDetail.current = true
    window.location.hash = "detail"
  }
  const closeDetail = () => {
    // Opened from home → step back in history; opened from a shared #detail link → just drop the hash.
    if (pushedDetail.current && isDetailHash()) history.back()
    else history.replaceState(null, "", window.location.pathname)
    pushedDetail.current = false
    setDetail(false)
  }

  return (
    // Phone: full screen. Desktop: centered 390×844 device frame.
    <div className="flex min-h-dvh items-center justify-center bg-[#d3d1cc] sm:py-8">
      <div className="relative h-dvh w-full overflow-hidden sm:h-[844px] sm:w-[390px] sm:rounded-[28px] sm:shadow-[0_20px_60px_rgba(0,0,0,0.18)]">
        {/* 3D entrance starts as the splash fades; rotation pauses while the detail page covers the home */}
        <KitchenartHome onViewDetails={openDetail} active={splash !== "show" && !detail} />
        {detail && <KitchenartDetail onClose={closeDetail} />}
        {splash !== "gone" && <SplashScreen leaving={splash === "leaving"} onDone={() => setSplash("leaving")} />}
        <StatusBar dark={detail && splash === "gone"} />
      </div>
    </div>
  )
}
