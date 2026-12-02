import { useEffect, useState, type FormEvent } from 'react'
import { Save, Upload, X } from 'lucide-react'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { ContentKind } from '../types'
import { formats, saveEntry, saveEntryAudio, unlinkEntryAudio, type CloudEntry, type EntryDraft, type EntryFormat, type Expression, type MediaAsset } from '../supabase'

const audioTypes: Record<string, string> = {
  mp3: 'audio/mpeg', aac: 'audio/aac', m4a: 'audio/mp4',
  wav: 'audio/wav', ogg: 'audio/ogg', opus: 'audio/ogg', flac: 'audio/flac', webm: 'audio/webm',
}

export default function CloudEntryForm({ client, ownerId, kinds, initialKind, existing, close, onSaved, onAudioSaved }: {
  client: SupabaseClient
  ownerId: string
  kinds: Record<ContentKind, string>
  initialKind: ContentKind
  existing?: CloudEntry
  close: () => void
  onSaved: (kind: ContentKind, id: string) => void
  onAudioSaved: (id: string, audio?: MediaAsset) => void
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
  const [kind, setKind] = useState(existing?.kind ?? initialKind)
  const [format, setFormat] = useState<EntryFormat | ''>(existing ? existing.format ?? '' : 'dialogue')
  const [expressions, setExpressions] = useState<Expression[]>(existing?.expressions ?? [])
  const [id] = useState(() => existing?.id ?? crypto.randomUUID())
  const [revision, setRevision] = useState(existing?.revision)
  const [pending, setPending] = useState<EntryDraft>()
  const [busy, setBusy] = useState<'body' | 'audio' | null>(null)
  const [error, setError] = useState('')
  const [bodyStatus, setBodyStatus] = useState('')
  const [currentAudio, setCurrentAudio] = useState(() => existing?.media_assets.find(asset => asset.role === 'audio'))
  const [selectedAudio, setSelectedAudio] = useState<{ asset: MediaAsset; file: File }>()
  const [removeAudio, setRemoveAudio] = useState(false)
  const [audioError, setAudioError] = useState('')
  const [audioStatus, setAudioStatus] = useState('')
  const short = kind === 'vocabulary' && (format === 'word' || format === 'phrase')
  const collection = kind === 'vocabulary' && format === 'collection'
  const bodyLabel = short ? 'Chinese meaning' : kind === 'notes' ? 'English text (Markdown)' : 'English text'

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
      if (!existing && selectedAudio) {
        try {
          await saveEntryAudio(client, ownerId, id, selectedAudio)
          setCurrentAudio(selectedAudio.asset)
          setSelectedAudio(undefined)
        } catch (cause) {
          throw new Error(`Text saved. Audio upload incomplete: ${cause instanceof Error ? cause.message : 'Please try saving again.'}`)
        }
      }
      if (existing && revision !== undefined && (selectedAudio || removeAudio)) {
        setBodyStatus('Text saved. Save your audio changes separately.')
      } else {
        onSaved(draft.kind, id)
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save. Please try again.')
    } finally {
      setBusy(null)
    }
  }

  function chooseAudio(file: File) {
    setAudioError('')
    setAudioStatus('')
    const ext = file.name.toLowerCase().split('.').pop() ?? ''
    const mimeType = audioTypes[ext]
    if (!mimeType || file.size <= 0 || file.size > 50_000_000) {
      setSelectedAudio(undefined)
      setRemoveAudio(false)
      setAudioError('Choose a nonempty MP3, AAC, M4A, WAV, OGG, Opus, FLAC, or WebM file up to 50 MB.')
      return
    }
    const assetId = crypto.randomUUID()
    setSelectedAudio({ file, asset: {
      id: assetId, role: 'audio', object_path: `${ownerId}/${assetId}.${ext}`,
      original_name: file.name, mime_type: mimeType, size_bytes: file.size,
    } })
    setRemoveAudio(false)
  }

  async function submitAudio() {
    if (!existing || busy || (!selectedAudio && !(removeAudio && currentAudio))) return
    setBusy('audio')
    setAudioError('')
    setAudioStatus('')
    try {
      if (selectedAudio) {
        await saveEntryAudio(client, ownerId, id, selectedAudio, currentAudio)
        setCurrentAudio(selectedAudio.asset)
        onAudioSaved(id, selectedAudio.asset)
        setAudioStatus('Audio saved.')
      } else if (currentAudio) {
        await unlinkEntryAudio(client, ownerId, id, currentAudio)
        setCurrentAudio(undefined)
        onAudioSaved(id)
        setAudioStatus('Audio removed from this entry.')
      }
      setSelectedAudio(undefined)
      setRemoveAudio(false)
    } catch (cause) {
      setAudioError(cause instanceof Error ? cause.message : 'Could not save audio. Please try again.')
    } finally {
      setBusy(null)
    }
  }

  return <div className="modal-backdrop cloud-editor-backdrop">
    <form className="edit-modal cloud-editor" role="dialog" aria-modal="true" aria-labelledby="cloud-editor-title" onSubmit={submit}>
      <div className="edit-head">
        <h2 id="cloud-editor-title">{existing ? 'Edit entry' : 'Add entry'}</h2>
        <button type="button" className="icon-button" aria-label="Close" onClick={close} disabled={!!busy}><X size={19}/></button>
      </div>
      <div className="cloud-editor-scroll">
      <fieldset className="form-fields cloud-fields" disabled={!!pending || !!busy}>
        <div className="cloud-form-pair">
          <label>Section<select value={kind} onChange={event => setKind(event.target.value as ContentKind)}>
            {Object.entries(kinds).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select></label>
          {kind === 'vocabulary' && <label>Format<select value={format} onChange={event => setFormat(event.target.value as EntryFormat | '')}>
            {existing && !existing.format && <option value="">Uncategorized</option>}
            {Object.entries(formats).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select></label>}
        </div>
        <label>{short ? 'English expression' : 'Title'}<input name="title" defaultValue={existing?.title} placeholder={short ? 'e.g. keep me posted' : 'e.g. Responding to a progress update'} required /></label>
        <fieldset className="tag-picker">
          <legend>Tags</legend>
          {tagsLoading ? <p role="status">Loading tags…</p> : tagsError ? <p className="notice warning" role="alert">{tagsError}</p> : tags.length ? <div className="tag-checkboxes">
            {tags.map(tag => <label key={tag.id}><input type="checkbox" checked={selectedTags.includes(tag.name)} onChange={event => setSelectedTags(items => event.target.checked ? [...items, tag.name] : items.filter(name => name !== tag.name))}/><span>{tag.name}</span></label>)}
          </div> : <p>Create a tag in Manage tags first.</p>}
        </fieldset>
        <section className="cloud-audio-field" aria-label="Audio">
          <div><strong>Audio</strong><small>{existing ? (
            selectedAudio ? `Ready to upload: ${selectedAudio.file.name}. Save audio separately.` :
              removeAudio ? 'Save to remove the audio from this entry' : currentAudio?.original_name ?? 'Optional · Up to 50 MB'
          ) : selectedAudio ? `Ready to upload: ${selectedAudio.file.name}. Uploads when you save the entry.` : 'Optional · Up to 50 MB. Uploads when you save the entry.'}</small></div>
          <div className="cloud-audio-actions">
            <label className="upload-button cloud-file">
              <Upload size={15}/>{currentAudio ? 'Choose replacement audio' : 'Choose audio'}
              <input type="file" accept="audio/*,.m4a,.aac,.webm" aria-label="Choose audio" onClick={event => { event.currentTarget.value = '' }} onChange={event => {
                const file = event.currentTarget.files?.[0]
                if (file) chooseAudio(file)
              }} />
            </label>
            {(selectedAudio || currentAudio) && <button type="button" className="secondary-button" onClick={() => {
              setAudioError('')
              setAudioStatus('')
              if (selectedAudio) setSelectedAudio(undefined)
              else setRemoveAudio(!removeAudio)
            }}>{selectedAudio || removeAudio ? 'Undo' : 'Remove audio'}</button>}
            {existing && (selectedAudio || removeAudio) && <button type="button" className="primary-button" onClick={submitAudio}>
              {busy === 'audio' ? 'Working…' : removeAudio ? 'Confirm removal' : 'Upload and save audio'}
            </button>}
          </div>
          {audioError && <p className="notice warning cloud-audio-feedback" role="alert">{audioError}</p>}
          {audioStatus && <p className="notice success cloud-audio-feedback" role="status">{audioStatus}</p>}
        </section>
        <div className="cloud-language-fields">
          <label>{bodyLabel}<textarea name="body" rows={6} defaultValue={existing?.body} placeholder={short ? 'Enter the Chinese meaning' : 'Enter the English text'} required={!collection} /></label>
          <label>{short ? 'Additional translation (optional)' : 'Chinese translation'}<textarea name="translation" rows={6} defaultValue={existing?.translation ?? ''} placeholder="Enter the Chinese translation" /></label>
        </div>
        {kind === 'notes' && <label>Category<input name="category" defaultValue={existing?.details.category} /></label>}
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
        <button type="submit" className="primary-button" disabled={!!busy}><Save size={16}/>{busy === 'body' ? 'Saving…' : pending ? 'Retry save' : existing ? 'Save text' : 'Save entry'}</button>
      </div>
    </form>
  </div>
}
