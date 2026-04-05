import { create } from "zustand"
import type { Person } from "./types"

export interface ReceiptItem {
  id: number
  name: string
  price: number
}

interface SplitStore {
  people: Person[]
  items: ReceiptItem[]
  setPeople: (p: Person[]) => void
  setItems: (i: ReceiptItem[]) => void
  reset: () => void
}

export const useSplitStore = create<SplitStore>((set) => ({
  people: [],
  items: [],
  setPeople: (people) => set({ people }),
  setItems: (items) => set({ items }),
  reset: () => set({ people: [], items: [] }),
}))
