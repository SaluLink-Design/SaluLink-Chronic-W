export type SavedCase = {
  id: string
  createdAt: string
  condition: string
  icdCodes: string[]
  diagnostic: string[]
  ongoing: string[]
  evidenceNotes: string
  medicines: any[]
}

const KEY = 'salulink_cases'

export function loadCases(): SavedCase[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    return JSON.parse(raw)
  } catch {
    return []
  }
}

export function saveCase(c: SavedCase) {
  const all = loadCases()
  const next = [c, ...all]
  localStorage.setItem(KEY, JSON.stringify(next))
}


