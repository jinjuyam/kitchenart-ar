import battery from "@/assets/kitchenart/status-battery.svg"
import signal from "@/assets/kitchenart/status-signal.svg"
import time from "@/assets/kitchenart/status-time.svg"
import wifi from "@/assets/kitchenart/status-wifi.svg"

/**
 * iOS-style mock status bar from the Figma frame.
 * Only shown when the app is displayed inside the desktop phone frame;
 * on a real phone the device's own status bar takes its place.
 */
export function StatusBar() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-10 hidden h-[44px] sm:block" aria-hidden>
      <div className="absolute top-[12px] left-[21px] flex h-[21px] w-[54px] items-center justify-center">
        <img src={time} alt="" width={33} height={15} className="translate-x-[0.5px]" />
      </div>
      <div className="absolute top-[16px] right-[14px] flex items-center gap-[4px]">
        <img src={signal} alt="" width={20} height={14} />
        <img src={wifi} alt="" width={16} height={14} />
        <img src={battery} alt="" width={25} height={14} />
      </div>
    </div>
  )
}
