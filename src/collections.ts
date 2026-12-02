import { BookOpen, Clapperboard, Headphones, NotebookPen } from 'lucide-react'
import type { ContentKind } from './types'

export const collections = {
  vocabulary: { name: 'Vocabulary', item: 'word or expression', icon: BookOpen },
  listening: { name: 'Listening', item: 'audio lesson', icon: Headphones },
  drama: { name: 'Drama', item: 'video', icon: Clapperboard },
  notes: { name: 'Notes', item: 'note', icon: NotebookPen },
} as const

export const collectionKinds = Object.keys(collections) as ContentKind[]
