import { Compass, Heart, LayoutGrid, Store, User, type LucideIcon } from "lucide-react"

// 최종 IA가 바뀌면 이 배열만 수정한다.
export interface NavItem {
  id: string
  label: string
  icon: LucideIcon
}

export const NAV_ITEMS: NavItem[] = [
  { id: "explore", label: "탐색", icon: Compass },
  { id: "collection", label: "내 컬렉션", icon: LayoutGrid },
  { id: "interest", label: "내 관심", icon: Heart },
  { id: "market", label: "마켓", icon: Store },
  { id: "my", label: "마이", icon: User },
]
