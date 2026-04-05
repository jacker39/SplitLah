export interface Bill {
  id: string
  createdAt: string
  payerName: string
  billDate?: string
  acctName: string
  acctNumber: string
  qrImage: string | null
  results: Person[]
}

export interface Person {
  name: string
  color: string
  isMe: boolean
  amount: number
  items: AssignedItem[]
}

export interface AssignedItem {
  id: number
  name: string
  originalPrice: number
  shared: number
  price: number
}

export interface HistoryEntry {
  id?: string
  results: Person[]
  date: string
}
