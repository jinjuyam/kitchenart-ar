import { useEffect, useState } from "react"

import { StatusBar } from "@/components/kitchenart/StatusBar"
import { KitchenartHome } from "@/screens/KitchenartHome"
import { SplashScreen } from "@/screens/SplashScreen"

const SPLASH_MS = 2200

export default function App() {
  const [splash, setSplash] = useState<"show" | "leaving" | "gone">("show")

  useEffect(() => {
    const t = setTimeout(() => setSplash((s) => (s === "show" ? "leaving" : s)), SPLASH_MS)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (splash !== "leaving") return
    const t = setTimeout(() => setSplash("gone"), 500)
    return () => clearTimeout(t)
  }, [splash])

  return (
    // Phone: full screen. Desktop: centered 390×844 device frame.
    <div className="flex min-h-dvh items-center justify-center bg-[#d3d1cc] sm:py-8">
      <div className="relative h-dvh w-full overflow-hidden sm:h-[844px] sm:w-[390px] sm:rounded-[28px] sm:shadow-[0_20px_60px_rgba(0,0,0,0.18)]">
        <KitchenartHome />
        {splash !== "gone" && <SplashScreen leaving={splash === "leaving"} onDone={() => setSplash("leaving")} />}
        <StatusBar />
      </div>
    </div>
  )
}
