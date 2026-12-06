// 내 컬렉션 화면 이동 구조 (Screen 02~04는 승인 후 구현)
export const ROUTES = {
  collectionHome: "/collection",
  categoryCollection: "/collection/:category",
  itemDetail: "/collection/items/:itemId",
  itemCreate: "/collection/new",
} as const
