import battery from "@/assets/kitchenart/status-battery.svg"
import batteryDark from "@/assets/kitchenart/status-battery-dark.svg"
import signal from "@/assets/kitchenart/status-signal.svg"
import signalDark from "@/assets/kitchenart/status-signal-dark.svg"
import time from "@/assets/kitchenart/status-time.svg"
import timeDark from "@/assets/kitchenart/status-time-dark.svg"
import wifi from "@/assets/kitchenart/status-wifi.svg"
import wifiDark from "@/assets/kitchenart/status-wifi-dark.svg"

/**
 * iOS-style mock status bar from the Figma frames.
 * `dark` = Figma "Dark Mode: YES" variant (light glyphs, used on the green detail page).
 * Only shown inside the desktop phone frame; on a real phone the device's own status bar takes its place.
 */
export function StatusBar({ dark = false }: { dark?: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-30 hidden h-[44px] sm:block" aria-hidden>
      <div className="absolute top-[12px] left-[21px] flex h-[21px] w-[54px] items-center justify-center">
        <img src={dark ? timeDark : time} alt="" width={33} height={15} className="translate-x-[0.5px]" />
      </div>
      <div className="absolute top-[16px] right-[14px] flex items-center gap-[4px]">
        <img src={dark ? signalDark : signal} alt="" width={20} height={14} />
        <img src={dark ? wifiDark : wifi} alt="" width={16} height={14} />
        {dark ? (
          <img src={batteryDark} alt="" width={25} height={12} />
        ) : (
          <img src={battery} alt="" width={25} height={14} />
        )}
      </div>
    </div>
  )
}
