import { Bell, Search } from "lucide-react"
import { Button } from "@/components/ui/button"

export function BunchHeader() {
  return (
    <header className="flex h-14 items-center justify-between px-5">
      <h1 className="text-[26px] font-black italic tracking-tight">BUNCH</h1>
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon-lg" aria-label="검색">
          <Search className="size-5" />
        </Button>
        <Button variant="ghost" size="icon-lg" aria-label="알림">
          <Bell className="size-5" />
        </Button>
      </div>
    </header>
  )
}
