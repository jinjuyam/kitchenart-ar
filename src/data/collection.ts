// 공통 모델 정보(CollectibleModel)와 개인 소장 기록(OwnedItem)을 분리한다.

export type CategoryId = "music" | "camera" | "game"
export type CategoryFilter = "all" | CategoryId

export interface Category {
  id: CategoryId
  label: string
}

/** 모든 사용자가 공유하는 모델 정보 */
export interface CollectibleModel {
  id: string
  category: CategoryId
  brand: string
  name: string
}

/** 사용자가 소장한 개별 수집품 (모델을 참조) */
export interface OwnedItem {
  id: string
  modelId: string
  imageUrl?: string
  condition?: string
  purchasedAt?: string
  purchasePrice?: number
  memo?: string
  visibility: "public" | "private"
}

export const CATEGORIES: Category[] = [
  { id: "music", label: "MUSIC" },
  { id: "camera", label: "CAMERA" },
  { id: "game", label: "GAME" },
]

export const FILTERS: { id: CategoryFilter; label: string }[] = [
  { id: "all", label: "ALL" },
  ...CATEGORIES,
]

export const MODELS: CollectibleModel[] = [
  ...Array.from({ length: 8 }, (_, i) => ({
    id: `m-music-${i + 1}`,
    category: "music" as const,
    brand: "ONDER",
    name: `LP ${i + 1}`,
  })),
  ...Array.from({ length: 6 }, (_, i) => ({
    id: `m-camera-${i + 1}`,
    category: "camera" as const,
    brand: "P300",
    name: `Camera ${i + 1}`,
  })),
  ...Array.from({ length: 6 }, (_, i) => ({
    id: `m-game-${i + 1}`,
    category: "game" as const,
    brand: "NINTENDO",
    name: `Game ${i + 1}`,
  })),
]

export const OWNED_ITEMS: OwnedItem[] = MODELS.map((m) => ({
  id: `o-${m.id}`,
  modelId: m.id,
  visibility: "private",
}))
