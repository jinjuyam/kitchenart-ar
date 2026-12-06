import type { NavItem } from "@/data/navigation"
import { cn } from "@/lib/utils"

interface Props {
  items: NavItem[]
  activeId: string
  onChange?: (id: string) => void
}

export function BottomNavigation({ items, activeId, onChange }: Props) {
  return (
    <nav className="pointer-events-none absolute inset-x-5 bottom-3 z-10">
      <ul className="pointer-events-auto flex h-[72px] items-center justify-around rounded-full border border-neutral-200 bg-white/90 px-2 shadow-[0_4px_20px_rgba(0,0,0,0.08)] backdrop-blur">
        {items.map(({ id, label, icon: Icon }) => {
          const active = id === activeId
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => onChange?.(id)}
                aria-current={active ? "page" : undefined}
                className="flex w-14 flex-col items-center gap-1 outline-none"
              >
                <span
                  className={cn(
                    "flex size-9 items-center justify-center rounded-lg",
                    active ? "bg-neutral-900 text-white" : "text-neutral-700",
                  )}
                >
                  <Icon className="size-5" strokeWidth={1.5} />
                </span>
                <span className={cn("text-[11px] leading-none", active ? "font-bold" : "text-neutral-600")}>{label}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
