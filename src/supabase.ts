import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { ContentKind } from './types'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const supabase = url && key ? createClient(url, key) : null
export const mediaBucket = 'english-nest-media'
export const formats = {
  word: 'Word', phrase: 'Phrase', collection: 'Expression collection', dialogue: 'Dialogue', template: 'Template',
} as const

export type EntryFormat = keyof typeof formats
export type Expression = { english: string; meaning: string; example?: string; translation?: string }
export type EntryDraft = {
  kind: ContentKind
  format: EntryFormat | null
  title: string
  summary: string | null
  body: string
  translation: string | null
  expressions: Expression[]
  details: { category?: string; phonetic?: string; partOfSpeech?: string }
}
export type MediaAsset = {
  id: string
  role: 'audio' | 'video' | 'cover'
  object_path: string
  original_name: string
  mime_type: string
  size_bytes: number
}
export type CloudEntry = EntryDraft & {
  id: string
  revision: number
  created_at: string
  updated_at: string
  media_assets: MediaAsset[]
  entry_tags: { tags: { name: string } | null }[]
}

export async function loadEntries(client: SupabaseClient, ownerId: string, signal: AbortSignal) {
  const entries: CloudEntry[] = []
  const batchSize = 100
  for (let offset = 0; ; offset += batchSize) {
    const { data, error } = await client.from('entries')
      .select('id, kind, format, title, summary, body, translation, expressions, details, revision, created_at, updated_at, media_assets(id, role, object_path, original_name, mime_type, size_bytes), entry_tags(tags(name))')
      .eq('owner_id', ownerId).order('created_at', { ascending: false }).order('id')
      .range(offset, offset + batchSize - 1).abortSignal(signal).returns<CloudEntry[]>()
    if (error) throw new Error(error.message)
    entries.push(...data)
    if (data.length < batchSize) return entries
  }
}

export async function saveEntry(client: SupabaseClient, ownerId: string, id: string, draft: EntryDraft, revision?: number) {
  if (revision !== undefined) {
    const { data, error } = await client.from('entries').update({
      ...draft, revision: revision + 1, updated_at: new Date().toISOString(),
    }).eq('owner_id', ownerId).eq('id', id).eq('revision', revision).select('id').maybeSingle()
    if (error) throw new Error(error.message)
    if (!data) throw new Error('This entry was changed or deleted on another device. Reopen it to get the latest version.')
    return
  }

  const { error } = await client.from('entries').upsert({
    ...draft, owner_id: ownerId, id,
  }, { onConflict: 'owner_id,id', ignoreDuplicates: true })
  if (error) throw new Error(error.message)
}

export async function saveEntryMedia(
  client: SupabaseClient, ownerId: string, entryId: string,
  media: { asset: MediaAsset; file: File }, previous?: MediaAsset,
) {
  const { asset, file } = media
  const bucket = client.storage.from(mediaBucket)
  const { error: uploadError } = await bucket.upload(asset.object_path, file, {
    contentType: asset.mime_type, cacheControl: '60', upsert: false,
  })
  if (uploadError) {
    // A retry after a lost response can find the same immutable object already uploaded.
    const { data: uploaded } = await bucket.info(asset.object_path)
    if (uploaded?.size !== asset.size_bytes) throw new Error(`File upload failed: ${uploadError.message}`)
  }

  const row = { ...asset, owner_id: ownerId, entry_id: entryId }
  const assets = client.from('media_assets')
  const { data, error } = previous
    ? await assets.update(row).eq('owner_id', ownerId).eq('entry_id', entryId)
      .eq('role', asset.role).eq('id', previous.id).eq('object_path', previous.object_path).select('id').maybeSingle()
    : await assets.insert(row).select('id').single()
  if (data && !error) return

  // Check whether the association succeeded before a request failed or was retried.
  const { data: current } = await client.from('media_assets').select('id, object_path')
    .eq('owner_id', ownerId).eq('entry_id', entryId).eq('role', asset.role).maybeSingle()
  if (current?.id === asset.id && current.object_path === asset.object_path) return
  if (!error || error.code === '23505') {
    throw new Error('The attachment has changed. Reopen this entry to try again.')
  }
  throw new Error(`File uploaded, but linking it to this entry failed: ${error.message}`)
}

export async function unlinkEntryMedia(client: SupabaseClient, ownerId: string, entryId: string, asset: MediaAsset) {
  const { data, error } = await client.from('media_assets').delete()
    .eq('owner_id', ownerId).eq('entry_id', entryId).eq('role', asset.role)
    .eq('id', asset.id).eq('object_path', asset.object_path).select('id').maybeSingle()
  if (error) throw new Error(error.message)
  if (!data) {
    const { data: current, error: readError } = await client.from('media_assets').select('id')
      .eq('owner_id', ownerId).eq('entry_id', entryId).eq('role', asset.role).maybeSingle()
    if (readError) throw new Error(readError.message)
    if (current) throw new Error('The attachment has changed. Reopen this entry to try again.')
  }
}

export async function deleteEntry(client: SupabaseClient, ownerId: string, entry: CloudEntry) {
  const { data, error } = await client.from('entries').delete()
    .eq('owner_id', ownerId).eq('id', entry.id).eq('revision', entry.revision).select('id').maybeSingle()
  if (error) throw new Error(error.message)
  if (!data) throw new Error('This entry was changed or deleted on another device. Reopen it to get the latest version.')
}
