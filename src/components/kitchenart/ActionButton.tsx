import arrowDark from "@/assets/kitchenart/arrow-dark.svg"
import arrowLight from "@/assets/kitchenart/arrow-light.svg"
import { cn } from "@/lib/utils"

type ActionButtonProps = {
  variant: "solid" | "outline"
  en: string
  ko: string
  onClick?: () => void
  pulse?: boolean
}

export function ActionButton({ variant, en, ko, onClick, pulse }: ActionButtonProps) {
  const solid = variant === "solid"
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex h-[52px] w-full items-center justify-between rounded-[6px] pr-[16px] pl-[20px] text-[14px] tracking-[-0.28px] transition-opacity active:opacity-80",
        solid ? "bg-[#222] text-[#f5f6ee]" : "border border-[#5c5c5c] text-[#222]",
        pulse && "pulse",
      )}
    >
      <span className="whitespace-nowrap">
        <span className="font-helvetica font-medium">{en}</span>
        <span className="font-helvetica">{" · "}</span>
        <span className="font-sans leading-[16px] font-medium">{ko}</span>
      </span>
      {/* lucide/move-left rotated 180° in the design */}
      <img src={solid ? arrowLight : arrowDark} alt="" width={20} height={21.6667} className="rotate-180" />
    </button>
  )
}
