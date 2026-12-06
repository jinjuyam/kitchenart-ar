import line from "@/assets/kitchenart/line.svg"
import logo from "@/assets/kitchenart/logo-splash.svg"

type SplashScreenProps = {
  onDone: () => void
  leaving: boolean
}

export function SplashScreen({ onDone, leaving }: SplashScreenProps) {
  return (
    <button
      type="button"
      onClick={onDone}
      aria-label="Kitchenart — 시작하기"
      className={`absolute inset-0 z-20 cursor-pointer bg-[#e3e1dc] transition-opacity duration-500 ${
        leaving ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <img
        src={logo}
        alt="Kitchenart"
        width={188.732}
        height={32.0007}
        className="absolute top-1/2 left-[calc(50%+0.37px)] -translate-x-1/2 -translate-y-1/2"
      />
      <span className="absolute top-[573px] left-[322px] flex h-[48px] w-0 items-center justify-center">
        <img src={line} alt="" width={48} height={0.5} className="max-w-none rotate-90" />
      </span>
    </button>
  )
}
