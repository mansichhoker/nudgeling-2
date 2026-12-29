/** Things for Biscuit to wear. They come with the bones, and are never taken away. */
export const GIFTS = [
  { id: 'bandana', name: 'Bandana', at: 3 },
  { id: 'glasses', name: 'Reading glasses', at: 8 },
  { id: 'beanie', name: 'Beanie', at: 15 },
  { id: 'flower', name: 'Flower crown', at: 24 },
  { id: 'cap', name: 'Graduation cap', at: 40 },
] as const

export type Gift = (typeof GIFTS)[number]['id']

export const isGift = (id: unknown): id is Gift => GIFTS.some((g) => g.id === id)
export const earned = (bones: number) => GIFTS.filter((g) => bones >= g.at)
export const nextGift = (bones: number) => GIFTS.find((g) => bones < g.at) ?? null
