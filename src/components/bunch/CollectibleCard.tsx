import { Camera, Disc3, Gamepad2, type LucideIcon } from "lucide-react"
import type { CategoryId, CollectibleModel, OwnedItem } from "@/data/collection"
import { cn } from "@/lib/utils"

const TONE: Record<CategoryId, { bg: string; icon: LucideIcon }> = {
  music: { bg: "from-indigo-100 via-sky-100 to-violet-100", icon: Disc3 },
  camera: { bg: "from-orange-100 via-rose-100 to-amber-100", icon: Camera },
  game: { bg: "from-lime-100 via-emerald-50 to-yellow-100", icon: Gamepad2 },
}

interface Props {
  item: OwnedItem
  model: CollectibleModel
  onSelect?: (item: OwnedItem) => void
  className?: string
}

export function CollectibleCard({ item, model, onSelect, className }: Props) {
  const { bg, icon: Icon } = TONE[model.category]
  return (
    <button
      type="button"
      onClick={() => onSelect?.(item)}
      className={cn(
        "relative flex h-[118px] w-[130px] shrink-0 flex-col rounded-2xl bg-gradient-to-br p-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        bg,
        className,
      )}
    >
      <span className="text-[11px] font-medium text-neutral-600">{model.brand}</span>
      {item.imageUrl ? (
        <img src={item.imageUrl} alt={model.name} className="absolute inset-x-4 bottom-3 top-7 object-contain" />
      ) : (
        <span className="absolute inset-x-4 bottom-3 top-7 flex items-center justify-center rounded-lg bg-white/40">
          <Icon className="size-9 text-neutral-500" strokeWidth={1.25} />
        </span>
      )}
    </button>
  )
}
