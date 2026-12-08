import { useEffect, useRef, useState } from "react"

import line from "@/assets/kitchenart/line.svg"
import logo from "@/assets/kitchenart/logo-small.svg"
import { ActionButton } from "@/components/kitchenart/ActionButton"
import { ArViewer, type ArHandle } from "@/components/kitchenart/ArViewer"
import { SpinViewer } from "@/components/kitchenart/SpinViewer"
import { cn } from "@/lib/utils"

const COLORS = [
  { name: "Cream", fill: "bg-[#fbf4e3] border border-[#d7cebb]" },
  { name: "Black", fill: "bg-[#252525]" },
  { name: "Sage", fill: "bg-[#9ebc9b]" },
] as const

export function KitchenartHome({ onViewDetails, active }: { onViewDetails: () => void; active: boolean }) {
  const [color, setColor] = useState<(typeof COLORS)[number]["name"]>("Cream")
  const ar = useRef<ArHandle>(null)
  const [arNotice, setArNotice] = useState(false)
  const [arPulse, setArPulse] = useState(false)

  // poster QR (?ar=1): pulse the AR button twice, 1.6 s after the home appears (after the splash)
  useEffect(() => {
    if (!active || new URLSearchParams(location.search).get("ar") !== "1") return
    const t = setTimeout(() => setArPulse(true), 1600)
    return () => clearTimeout(t)
  }, [active])

  return (
    <div className="relative flex h-full flex-col overflow-y-auto bg-[#eae8e3] px-[20px] pt-[44px] pb-[30px] text-[#231815]">
      <img src={logo} alt="Kitchenart" width={94.3645} height={16} className="mt-[8px]" />

      <h1 className="font-helvetica mt-[36px] text-[52px] leading-[1.2] font-medium tracking-[-1.56px] whitespace-nowrap">
        Cooking Pot
      </h1>

      {/* product visual: 390×280 band — 360° photo turntable (180 frames, 2° apart) */}
      <div className="relative -mx-[20px] mt-[20px] h-[280px] shrink-0">
        <SpinViewer active={active} />
      </div>

      <div className="mt-[20px] flex w-[349px] max-w-full flex-col gap-[2px] tracking-[-0.24px] text-[rgba(58,58,58,0.7)]">
        <p className="font-sans text-[12px] leading-[16px]">
          매일 꺼내 쓰는 세라믹 냄비. 매트한 크림 컬러에 원목 손잡이를 더했어요.
        </p>
        <p className="font-helvetica text-[12px]">Everyday ceramic pot with a beech-wood knob.</p>
      </div>

      <div className="mt-[25px] flex items-center" role="radiogroup" aria-label="Color">
        <div className="flex gap-[5px]">
          {COLORS.map((c) => (
            <button
              key={c.name}
              type="button"
              role="radio"
              aria-checked={color === c.name}
              aria-label={c.name}
              onClick={() => setColor(c.name)}
              className={cn(
                "flex size-[28px] items-center justify-center border",
                color === c.name ? "border-[#4e4e4e]" : "border-transparent",
              )}
            >
              <span className={cn("size-[24px]", c.fill)} />
            </button>
          ))}
        </div>
        <span className="font-helvetica ml-[9px] text-[12px] tracking-[-0.24px] text-[rgba(58,58,58,0.8)]">
          {color}
        </span>
      </div>

      <span className="absolute top-[573px] left-[322px] hidden h-[48px] w-0 items-center justify-center sm:flex">
        <img src={line} alt="" width={48} height={0.5} className="max-w-none rotate-90" />
      </span>

      <div className="min-h-[24px] flex-1" />

      <div className="flex flex-col gap-[12px]">
        <ActionButton
          variant="solid"
          en="Try in AR"
          ko="내 주방에 놓아보기"
          onClick={() => setArNotice(!ar.current?.open())}
          pulse={arPulse}
        />
        {arNotice && (
          <p className="text-center font-sans text-[12px] leading-[16px] text-[rgba(58,58,58,0.7)]">
            AR은 휴대폰에서 열어주세요. (안드로이드 크롬 · 아이폰 사파리)
          </p>
        )}
        <ActionButton variant="outline" en="View details" ko="상세보기" onClick={onViewDetails} />
      </div>

      <footer className="font-helvetica mt-[56px] flex justify-between text-[11px] font-medium text-[rgba(58,58,58,0.8)]">
        <span>Modern basics for everyday cooking</span>
        <span>@2026</span>
      </footer>

      <ArViewer ref={ar} />
    </div>
  )
}
