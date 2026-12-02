import { useEffect, useState, type FormEvent } from 'react'
import { Save, Upload, X } from 'lucide-react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { collections } from '../collections'
import type { ContentKind } from '../types'
import { formats, saveEntry, saveEntryMedia, unlinkEntryMedia, type CloudEntry, type EntryDraft, type EntryFormat, type Expression, type MediaAsset } from '../supabase'

const audioTypes: Record<string, string> = {
  mp3: 'audio/mpeg', aac: 'audio/aac', m4a: 'audio/mp4',
  wav: 'audio/wav', ogg: 'audio/ogg', opus: 'audio/ogg', flac: 'audio/flac', webm: 'audio/webm',
}

type Role = MediaAsset['role']
type Selection = { file: File; asset: MediaAsset }
const mediaTypes: Record<Role, Record<string, string>> = {
  audio: audioTypes,
  video: { mp4: 'video/mp4', webm: 'video/webm', m4v: 'video/mp4', mov: 'video/quicktime' },
  cover: { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' },
}
const roleLabels = { audio: 'Audio', video: 'Video', cover: 'Cover image' }

export default function CloudEntryForm({ client, ownerId, kind, existing, close, onSaved, onMediaSaved }: {
  client: SupabaseClient
  ownerId: string
  kind: ContentKind
  existing?: CloudEntry
  close: () => void
  onSaved: () => void
  onMediaSaved: (id: string, role: Role, asset?: MediaAsset) => void
}) {
  const [tags, setTags] = useState<{ id: string; name: string }[]>([])
  const [selectedTags, setSelectedTags] = useState<string[]>(existing?.entry_tags.flatMap(link => link.tags ? [link.tags.name] : []) ?? [])
  const [tagsLoading, setTagsLoading] = useState(true)
  const [tagsError, setTagsError] = useState('')
  useEffect(() => {
    let active = true
    async function loadTags() {
      try {
        const all: { id: string; name: string }[] = []
        for (let offset = 0; ; offset += 100) {
          const { data, error } = await client.from('tags').select('id, name').eq('owner_id', ownerId).order('name').range(offset, offset + 99)
          if (error) throw error
          all.push(...data)
          if (data.length < 100) break
        }
        if (active) setTags(all)
      } catch (cause) {
        if (active) setTagsError(cause instanceof Error ? cause.message : 'Could not load tags. Reopen the form to try again.')
      } finally {
        if (active) setTagsLoading(false)
      }
    }
    void loadTags()
    return () => { active = false }
  }, [client, ownerId])
  const section = collections[kind]
  const roles: Role[] = kind === 'drama' ? ['video', 'cover', 'audio'] : ['audio']
  const [format, setFormat] = useState<EntryFormat | ''>(existing ? existing.format ?? '' : 'word')
  const [expressions, setExpressions] = useState<Expression[]>(existing?.expressions ?? [])
  const [id] = useState(() => existing?.id ?? crypto.randomUUID())
  const [revision, setRevision] = useState(existing?.revision)
  const [pending, setPending] = useState<EntryDraft>()
  const [busy, setBusy] = useState<'body' | Role | null>(null)
  const [error, setError] = useState('')
  const [bodyStatus, setBodyStatus] = useState('')
  const [assets, setAssets] = useState(existing?.media_assets ?? [])
  // Undefined means unchanged; null is an explicit request to unlink a file.
  const [changes, setChanges] = useState<Partial<Record<Role, Selection | null>>>({})
  const [mediaError, setMediaError] = useState('')
  const [mediaStatus, setMediaStatus] = useState('')
  const short = kind === 'vocabulary' && (format === 'word' || format === 'phrase')
  const collection = kind === 'vocabulary' && format === 'collection'
  const bodyLabel = short ? 'Chinese meaning' : kind === 'notes' ? 'Note body (Markdown)' : kind === 'listening' ? 'English transcript' : kind === 'drama' ? 'English dialogue or subtitles' : 'English text'

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setError('')
    setBodyStatus('')
    setBusy('body')
    try {
      let draft = pending
      if (!draft) {
        const values = new FormData(event.currentTarget)
        const read = (name: string) => String(values.get(name) ?? '').trim()
        const title = read('title')
        const body = read('body')
        const selectedExpressions = expressions
          .map(item => ({ ...item, english: item.english.trim(), meaning: item.meaning.trim() }))
          .filter(item => item.english || item.meaning)
        if (selectedExpressions.some(item => !item.english || !item.meaning)) {
          throw new Error('Enter an expression and its Chinese meaning, or remove the row.')
        }
        if (!title || (!body && !(collection && selectedExpressions.length))) {
          throw new Error(collection ? 'Enter a collection title and add some text or a key expression.' : 'Enter a title and some text.')
        }
        draft = {
          kind, format: kind === 'vocabulary' ? format || null : null,
          title, body, summary: read('summary') || null, translation: read('translation') || null,
          expressions: selectedExpressions,
          details: {
            ...existing?.details,
            ...(kind === 'notes' ? { category: read('category') || undefined } : {}),
            ...(short ? { phonetic: read('phonetic') || undefined, partOfSpeech: read('partOfSpeech') || undefined } : {}),
          },
        }
        if (!existing) setPending(draft)
      }

      await saveEntry(client, ownerId, id, draft, revision)
      setRevision(revision === undefined ? 1 : revision + 1)
      if (!tagsLoading && !tagsError) {
        // Add selected links before removing deselected ones; retries are idempotent.
        const selectedIds = tags.filter(tag => selectedTags.includes(tag.name)).map(tag => tag.id)
        if (selectedIds.length) {
          const { error } = await client.from('entry_tags').upsert(selectedIds.map(tag_id => ({ owner_id: ownerId, entry_id: id, tag_id })), { onConflict: 'owner_id,entry_id,tag_id', ignoreDuplicates: true })
          if (error) throw new Error(`Text saved. Could not save tags: ${error.message}. Please try again.`)
        }
        const removedIds = tags.filter(tag => !selectedTags.includes(tag.name)).map(tag => tag.id)
        if (removedIds.length) {
          const { error } = await client.from('entry_tags').delete().eq('owner_id', ownerId).eq('entry_id', id).in('tag_id', removedIds)
          if (error) throw new Error(`Text saved. Could not save tags: ${error.message}. Please try again.`)
        }
      }
      if (!existing) {
        for (const role of roles) {
          const selected = changes[role]
          if (!selected) continue
          try {
            await saveEntryMedia(client, ownerId, id, selected)
            setChanges(previous => ({ ...previous, [role]: undefined }))
          } catch (cause) {
            throw new Error(`Text saved. Could not save ${role}: ${cause instanceof Error ? cause.message : 'Please try again.'}`)
          }
        }
      }
      if (existing && roles.some(role => changes[role] !== undefined)) {
        setBodyStatus('Text saved. Save your attachment changes separately.')
      } else {
        onSaved()
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save. Please try again.')
    } finally {
      setBusy(null)
    }
  }

  function chooseFile(role: Role, file: File) {
    setMediaError('')
    setMediaStatus('')
    const ext = file.name.toLowerCase().split('.').pop() ?? ''
    const mimeType = mediaTypes[role][ext]
    if (!mimeType || file.size <= 0 || file.size > 50_000_000) {
      setChanges(previous => ({ ...previous, [role]: undefined }))
      setMediaError(`Choose a nonempty ${role} file up to 50 MB (${Object.keys(mediaTypes[role]).join(', ')}).`)
      return
    }
    const assetId = crypto.randomUUID()
    const asset = {
      id: assetId, role, object_path: `${ownerId}/${assetId}.${ext}`,
      original_name: file.name, mime_type: mimeType, size_bytes: file.size,
    }
    setChanges(previous => ({ ...previous, [role]: { file, asset } }))
  }

  async function submitMedia(role: Role) {
    const change = changes[role]
    if (!existing || busy || change === undefined) return
    const current = assets.find(asset => asset.role === role)
    setBusy(role)
    setMediaError('')
    setMediaStatus('')
    try {
      if (change) await saveEntryMedia(client, ownerId, id, change, current)
      else if (current) await unlinkEntryMedia(client, ownerId, id, current)
      setAssets(previous => [...previous.filter(asset => asset.role !== role), ...(change ? [change.asset] : [])])
      onMediaSaved(id, role, change?.asset)
      setMediaStatus(`${roleLabels[role]} ${change ? 'saved' : 'removed'}.`)
      setChanges(previous => ({ ...previous, [role]: undefined }))
    } catch (cause) {
      setMediaError(cause instanceof Error ? cause.message : 'Could not save the attachment. Please try again.')
    } finally {
      setBusy(null)
    }
  }

  const attachments = <div className="attachment-fields">
    {roles.map(role => {
      const current = assets.find(asset => asset.role === role)
      const change = changes[role]
      return <section className="cloud-audio-field" key={role} aria-label={roleLabels[role]}>
        <div><strong>{roleLabels[role]}</strong><small>{change?.file.name ?? (change === null ? 'Ready to remove' : current?.original_name ?? 'Optional · Up to 50 MB')}</small></div>
        <div className="cloud-audio-actions">
          <label className="upload-button cloud-file"><Upload size={15}/>Choose {role}
            <input type="file" aria-label={`Choose ${role}`} accept={Object.keys(mediaTypes[role]).map(ext => `.${ext}`).join(',')}
              onChange={event => {
                const file = event.target.files?.[0]
                if (file) chooseFile(role, file)
                event.target.value = ''
              }}/>
          </label>
          {(current || change) && <button type="button" className="secondary-button" onClick={() => {
            setMediaError('')
            setMediaStatus('')
            setChanges(previous => ({ ...previous, [role]: change === undefined ? null : undefined }))
          }}>{change === undefined ? `Remove ${role}` : 'Undo'}</button>}
          {existing && change !== undefined && <button type="button" className="primary-button" onClick={() => submitMedia(role)}>
            {change ? `Save ${role}` : 'Confirm removal'}
          </button>}
        </div>
      </section>
    })}
    {mediaError && <p className="notice warning" role="alert">{mediaError}</p>}
    {mediaStatus && <p className="notice success" role="status">{mediaStatus}</p>}
  </div>

  return <div className="modal-backdrop cloud-editor-backdrop">
    <form className={`edit-modal cloud-editor theme-${kind}`} role="dialog" aria-modal="true" aria-labelledby="cloud-editor-title" onSubmit={submit}>
      <div className="edit-head">
        <h2 id="cloud-editor-title"><section.icon size={21}/>{existing ? 'Edit' : 'Add'} {section.item}</h2>
        <button type="button" className="icon-button" aria-label="Close" onClick={close} disabled={!!busy}><X size={19}/></button>
      </div>
      <div className="cloud-editor-scroll">
      <fieldset className="form-fields cloud-fields" disabled={!!pending || !!busy}>
        {kind === 'vocabulary' && <label>Format<select value={format} onChange={event => setFormat(event.target.value as EntryFormat | '')}>
          {existing && !existing.format && <option value="">Uncategorized</option>}
          {Object.entries(formats).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select></label>}
        <label>{short ? 'English expression' : 'Title'}{kind === 'vocabulary'
          ? <textarea name="title" rows={2} defaultValue={existing?.title} placeholder={short ? 'e.g. keep me posted' : undefined} required/>
          : <input name="title" defaultValue={existing?.title} required/>}</label>
        {kind === 'notes' && <label>Category<input name="category" defaultValue={existing?.details.category} /></label>}
        {(kind === 'listening' || kind === 'drama') && attachments}
        <fieldset className="tag-picker">
          <legend>Tags</legend>
          {tagsLoading ? <p role="status">Loading tags…</p> : tagsError ? <p className="notice warning" role="alert">{tagsError}</p> : tags.length ? <div className="tag-checkboxes">
            {tags.map(tag => <label key={tag.id}><input type="checkbox" checked={selectedTags.includes(tag.name)} onChange={event => setSelectedTags(items => event.target.checked ? [...items, tag.name] : items.filter(name => name !== tag.name))}/><span>{tag.name}</span></label>)}
          </div> : <p>Create a tag in Manage tags first.</p>}
        </fieldset>
        <div className="cloud-language-fields">
          <label>{bodyLabel}<textarea name="body" rows={6} defaultValue={existing?.body} placeholder={short ? 'Enter the Chinese meaning' : 'Enter the English text'} required={!collection} /></label>
          <label>{short ? 'Additional translation (optional)' : 'Chinese translation'}<textarea name="translation" rows={6} defaultValue={existing?.translation ?? ''} placeholder="Enter the Chinese translation" /></label>
        </div>
        {(kind === 'vocabulary' || kind === 'notes') && attachments}
        <details className="cloud-form-section"><summary>Summary <small>Optional</small></summary>
          <div className="cloud-form-inner">
            <label>Summary<input name="summary" defaultValue={existing?.summary ?? ''} /></label>
          </div>
        </details>
        {short && <details className="cloud-form-section"><summary>Pronunciation and part of speech <small>Optional</small></summary>
          <div className="cloud-form-inner cloud-form-pair">
            <label>Phonetic transcription<input name="phonetic" defaultValue={existing?.details.phonetic} /></label><label>Part of speech<input name="partOfSpeech" defaultValue={existing?.details.partOfSpeech} /></label>
          </div>
        </details>}
        <details className="cloud-form-section" open={collection || undefined}><summary>Key expressions <small>{expressions.length ? `${expressions.length}` : 'Optional'}</small></summary>
          <div className="cloud-form-inner">
            {expressions.map((expression, index) => <div className="cloud-expression" key={index}>
              <label>English expression<input value={expression.english} onChange={event => setExpressions(items => items.map((item, at) => at === index ? { ...item, english: event.target.value } : item))} /></label>
              <label>Chinese meaning<input value={expression.meaning} onChange={event => setExpressions(items => items.map((item, at) => at === index ? { ...item, meaning: event.target.value } : item))} /></label>
              <button type="button" className="secondary-button" onClick={() => setExpressions(items => items.filter((_, at) => at !== index))}>Remove</button>
            </div>)}
            <button type="button" className="secondary-button" onClick={() => setExpressions(items => [...items, { english: '', meaning: '' }])}>Add expression</button>
          </div>
        </details>
        {error && <p className="notice warning" role="alert">{error}</p>}
        {bodyStatus && <p className="notice success" role="status">{bodyStatus}</p>}
      </fieldset>
      </div>
      <div className="form-actions">
        <button type="button" className="secondary-button" onClick={close} disabled={!!busy}>Close</button>
        <button type="submit" className="primary-button" disabled={!!busy}><Save size={16}/>{busy === 'body' ? 'Saving…' : pending ? 'Retry save' : existing ? 'Save text' : `Save ${section.item}`}</button>
      </div>
    </form>
  </div>
}
