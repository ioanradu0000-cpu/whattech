export type ChipCategory = 'choice' | 'budget' | 'worst' | 'deal' | 'advice'

export type ChipEntry = {
  id: string
  category: ChipCategory
  deviceId?: string
  title: string
  explanation: string
  evidenceUrl: string
  reviewedAt: string
  published: boolean
  featured: boolean
  approved: boolean
  order: number
  image?: string
  imageAlt?: string
  price?: { amount: number; currency: string; url: string; verifiedAt: string; expiresAt: string }
}

export type ChipContent = {
  version: 1
  visibility: Record<ChipCategory, boolean>
  entries: ChipEntry[]
}
