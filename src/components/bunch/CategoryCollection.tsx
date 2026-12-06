import type { Category, CollectibleModel, OwnedItem } from "@/data/collection"
import { CollectionShelf } from "./CollectionShelf"

interface Props {
  category: Category
  items: { item: OwnedItem; model: CollectibleModel }[]
  onSelectItem?: (item: OwnedItem) => void
}

export function CategoryCollection({ category, items, onSelectItem }: Props) {
  return (
    <section className="space-y-3">
      <div className="flex items-baseline justify-between px-5">
        <h2 className="text-[13px] font-bold">{category.label}</h2>
        <span className="text-[13px] text-neutral-400">{String(items.length).padStart(2, "0")}</span>
      </div>
      <CollectionShelf items={items} onSelect={onSelectItem} />
    </section>
  )
}
