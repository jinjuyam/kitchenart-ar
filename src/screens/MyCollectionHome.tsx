import { useMemo, useState } from "react"
import { Plus } from "lucide-react"
import { BottomNavigation } from "@/components/bunch/BottomNavigation"
import { BunchHeader } from "@/components/bunch/BunchHeader"
import { CategoryCollection } from "@/components/bunch/CategoryCollection"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  CATEGORIES,
  FILTERS,
  MODELS,
  OWNED_ITEMS,
  type CategoryFilter,
} from "@/data/collection"
import { NAV_ITEMS } from "@/data/navigation"

export function MyCollectionHome() {
  const [filter, setFilter] = useState<CategoryFilter>("all")
  const [nav, setNav] = useState("collection")

  const shelves = useMemo(() => {
    const modelById = new Map(MODELS.map((m) => [m.id, m]))
    return CATEGORIES.filter((c) => filter === "all" || c.id === filter).map((category) => ({
      category,
      items: OWNED_ITEMS.flatMap((item) => {
        const model = modelById.get(item.modelId)
        return model && model.category === category.id ? [{ item, model }] : []
      }),
    }))
  }, [filter])

  return (
    <div className="bunch-dots relative mx-auto h-dvh max-h-[844px] w-full max-w-[390px] overflow-hidden">
      <div className="no-scrollbar h-full overflow-y-auto pb-28">
        <BunchHeader />

        <div className="flex items-center justify-between px-5 pt-4">
          <h2 className="text-[28px] font-bold tracking-tight">내 컬렉션</h2>
          <Button variant="outline" size="lg" className="rounded-lg bg-white">
            <Plus data-icon="inline-start" />
            수집품 등록
          </Button>
        </div>

        <Tabs value={filter} onValueChange={(v) => setFilter(v as CategoryFilter)} className="py-5">
          <TabsList variant="line" className="mx-auto gap-5">
            {FILTERS.map((f) => (
              <TabsTrigger key={f.id} value={f.id} className="px-1 text-[13px] font-semibold">
                {f.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="space-y-6">
          {shelves.map(({ category, items }) => (
            <CategoryCollection
              key={category.id}
              category={category}
              items={items}
              onSelectItem={(item) => console.log("open item detail (Screen 03, 미구현)", item.id)}
            />
          ))}
        </div>
      </div>

      <BottomNavigation items={NAV_ITEMS} activeId={nav} onChange={setNav} />
    </div>
  )
}
