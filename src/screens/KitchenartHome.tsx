import { useEffect, useRef, useState } from "react"

import line from "@/assets/kitchenart/line.svg"
import logo from "@/assets/kitchenart/logo-small.svg"
import { ActionButton } from "@/components/kitchenart/ActionButton"
import { ArViewer, type ArHandle } from "@/components/kitchenart/ArViewer"
import { SETS, type ColorKey } from "@/components/kitchenart/colorSets"
import { SpinViewer } from "@/components/kitchenart/SpinViewer"
import { cn } from "@/lib/utils"

// chip order + the existing outline on the light Cream chip; fills come from SETS
const COLORS: { key: ColorKey; edge?: string }[] = [
  { key: "cream", edge: "border border-[#d7cebb]" },
  { key: "sage" },
]

export function KitchenartHome({ onViewDetails, active }: { onViewDetails: () => void; active: boolean }) {
  const [color, setColor] = useState<ColorKey>("cream")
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
    <div className="relative flex h-full flex-col overflow-y-auto bg-[#f0f0f0] px-[20px] pt-[24px] pb-[30px] text-[#231815] sm:pt-[52px]">
      {/* phone: logo 24px from the top (no mock status bar); the desktop frame adds 28px for its status bar */}
      <img src={logo} alt="Kitchenart" width={94.3645} height={16} />

      <h1 className="font-helvetica mt-[32px] text-[52px] leading-[1.2] font-medium tracking-[-1.56px] whitespace-nowrap">
        Cooking Pot
      </h1>

      {/* product visual: 390×266 band — 360° photo turntable (180 frames, 2° apart) */}
      <div className="relative -mx-[20px] mt-[27.6px] h-[266px] shrink-0">
        <SpinViewer active={active} color={color} />
      </div>

      <div className="mt-[32px] flex w-[349px] max-w-full flex-col font-sans text-[12px] leading-[18px] tracking-[-0.24px] text-[rgba(58,58,58,0.7)]">
        <p>매일 꺼내 쓰는 세라믹 냄비. 매트한 세라믹에 원목 손잡이를 더했어요.</p>
        <p>Everyday ceramic pot with a beech-wood knob.</p>
      </div>

      <div className="mt-[36px] flex items-center" role="group" aria-label="색상 선택">
        <div className="flex gap-[6px]">
          {COLORS.map((c) => (
            <button
              key={c.key}
              type="button"
              aria-pressed={color === c.key}
              aria-label={SETS[c.key].name}
              onClick={() => setColor(c.key)}
              className={cn(
                "flex size-[28px] items-center justify-center border",
                color === c.key ? "border-[#4e4e4e]" : "border-transparent",
              )}
            >
              <span className={cn("size-[24px]", c.edge)} style={{ background: SETS[c.key].chip }} />
            </button>
          ))}
        </div>
        <span className="font-helvetica ml-[9px] text-[12px] tracking-[-0.24px] text-[rgba(58,58,58,0.8)]">
          {SETS[color].name}
        </span>
      </div>

      <span className="absolute top-[573px] left-[322px] hidden h-[48px] w-0 items-center justify-center sm:flex">
        <img src={line} alt="" width={48} height={0.5} className="max-w-none rotate-90" />
      </span>

      <div className="mt-[40px] flex flex-col gap-[12px]">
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

      {/* 85px on a 844px phone; shrinks in the desktop frame, grows on taller phones */}
      <div className="min-h-[56px] flex-1" />

      <footer className="font-helvetica flex justify-between text-[11px] font-medium text-[rgba(58,58,58,0.6)]">
        <span>Modern basics for everyday cooking</span>
        <span>@2026</span>
      </footer>

      <ArViewer ref={ar} color={color} />
    </div>
  )
}
