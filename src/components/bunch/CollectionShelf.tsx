import type { CollectibleModel, OwnedItem } from "@/data/collection"
import { CollectibleCard } from "./CollectibleCard"

interface Props {
  items: { item: OwnedItem; model: CollectibleModel }[]
  onSelect?: (item: OwnedItem) => void
}

/** 수집품 카드를 가로로 진열하고 아래에 선반을 깐다. */
export function CollectionShelf({ items, onSelect }: Props) {
  return (
    <div className="relative">
      <div className="no-scrollbar flex gap-2 overflow-x-auto px-5 pb-3">
        {items.map(({ item, model }) => (
          <CollectibleCard key={item.id} item={item} model={model} onSelect={onSelect} />
        ))}
      </div>
      <div className="mx-5 h-1.5 rounded-full bg-gradient-to-b from-neutral-100 to-white shadow-[0_2px_4px_rgba(0,0,0,0.06)]" />
    </div>
  )
}
