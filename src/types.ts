export type Vocabulary = { id: string; word: string; phonetic: string; partOfSpeech: string; meaning: string; example: string; translation: string; audio?: string; video?: string; tags: string[] }
export type Listening = { id: string; title: string; audio: string; transcript: string; translation: string; tags: string[] }
export type Drama = { id: string; title: string; cover: string; video: string; description: string; transcript: string; translation: string; tags: string[] }
export type Note = { id: string; title: string; category: string; body: string; tags: string[]; createdAt: string; updatedAt: string }
export type ContentKind = 'vocabulary' | 'listening' | 'drama' | 'notes'
export type AnyEntry = Vocabulary | Listening | Drama | Note
