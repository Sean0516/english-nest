import { useState, type FormEvent } from 'react'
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
  const bodyLabel = short ? '中文释义' : kind === 'notes' ? '正文（Markdown）' : collection ? '原始内容或上下文' : '英文原文'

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
          throw new Error('请同时填写重点表达和中文释义，或移除该行。')
        }
        if (!title || (!body && !(collection && selectedExpressions.length))) {
          throw new Error(collection ? '请填写合集标题，并添加正文或重点表达。' : '请填写标题和主要内容。')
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
      if (revision !== undefined && (selectedAudio || removeAudio)) {
        setRevision(revision + 1)
        setBodyStatus('正文已保存。音频更改等待单独保存。')
      } else {
        onSaved(draft.kind, id)
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '保存失败，请重试。')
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
      setAudioError('请选择非空且不超过 50 MB 的 MP3、AAC、M4A、WAV、OGG、Opus、FLAC 或 WebM 音频。')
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
        setAudioStatus('音频已保存。')
      } else if (currentAudio) {
        await unlinkEntryAudio(client, ownerId, id, currentAudio)
        setCurrentAudio(undefined)
        onAudioSaved(id)
        setAudioStatus('已解除音频关联。')
      }
      setSelectedAudio(undefined)
      setRemoveAudio(false)
    } catch (cause) {
      setAudioError(cause instanceof Error ? cause.message : '音频保存失败，请重试。')
    } finally {
      setBusy(null)
    }
  }

  return <div className="modal-backdrop cloud-editor-backdrop">
    <form className="edit-modal cloud-editor" role="dialog" aria-modal="true" aria-labelledby="cloud-editor-title" onSubmit={submit}>
      <div className="edit-head">
        <h2 id="cloud-editor-title">{existing ? '编辑资料' : '新增资料'}</h2>
        <button type="button" className="icon-button" aria-label="关闭" onClick={close} disabled={!!busy}><X size={19}/></button>
      </div>
      <fieldset className="form-fields cloud-fields" disabled={!!pending || !!busy}>
        <div className="cloud-form-pair">
          <label>栏目<select value={kind} onChange={event => setKind(event.target.value as ContentKind)}>
            {Object.entries(kinds).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select></label>
          {kind === 'vocabulary' && <label>资料格式<select value={format} onChange={event => setFormat(event.target.value as EntryFormat | '')}>
            {existing && !existing.format && <option value="">未分类</option>}
            {Object.entries(formats).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select></label>}
        </div>
        <label>{short ? '英文表达' : '标题'}<input name="title" defaultValue={existing?.title} placeholder={short ? '例如 keep me posted' : '例如 回应同事的进度跟进'} required /></label>
        <label>{bodyLabel}<textarea name="body" rows={5} defaultValue={existing?.body} required={!collection} /></label>
        {kind === 'notes' && <label>分类<input name="category" defaultValue={existing?.details.category} /></label>}
        <details className="cloud-form-section"><summary>摘要与译文 <small>选填</small></summary>
          <div className="cloud-form-inner">
            <label>摘要<input name="summary" defaultValue={existing?.summary ?? ''} /></label>
            <label>{short ? '补充翻译' : '中文译文'}<textarea name="translation" rows={3} defaultValue={existing?.translation ?? ''} /></label>
          </div>
        </details>
        {short && <details className="cloud-form-section"><summary>发音与词性 <small>选填</small></summary>
          <div className="cloud-form-inner cloud-form-pair">
            <label>音标<input name="phonetic" defaultValue={existing?.details.phonetic} /></label><label>词性<input name="partOfSpeech" defaultValue={existing?.details.partOfSpeech} /></label>
          </div>
        </details>}
        <details className="cloud-form-section" open={collection || undefined}><summary>重点表达 <small>{expressions.length ? `${expressions.length} 条` : '选填'}</small></summary>
          <div className="cloud-form-inner">
            {expressions.map((expression, index) => <div className="cloud-expression" key={index}>
              <label>英文表达<input value={expression.english} onChange={event => setExpressions(items => items.map((item, at) => at === index ? { ...item, english: event.target.value } : item))} /></label>
              <label>中文说明<input value={expression.meaning} onChange={event => setExpressions(items => items.map((item, at) => at === index ? { ...item, meaning: event.target.value } : item))} /></label>
              <button type="button" className="secondary-button" onClick={() => setExpressions(items => items.filter((_, at) => at !== index))}>移除</button>
            </div>)}
            <button type="button" className="secondary-button" onClick={() => setExpressions(items => [...items, { english: '', meaning: '' }])}>添加表达</button>
          </div>
        </details>
        <section className="cloud-audio-field" aria-label="音频">
          <div><strong>音频</strong><small>{existing ? (
            selectedAudio ? `待上传：${selectedAudio.file.name}。请单独保存音频。` :
              removeAudio ? '保存音频操作后解除关联' : currentAudio?.original_name ?? '选填 · 最大 50 MB'
          ) : '先保存正文，再添加音频。'}</small></div>
          {existing && <div className="cloud-audio-actions">
            <label className="upload-button cloud-file">
              <Upload size={15}/>{currentAudio ? '选择新音频' : '选择音频'}
              <input type="file" accept="audio/*,.m4a,.aac,.webm" aria-label="选择音频" onClick={event => { event.currentTarget.value = '' }} onChange={event => {
                const file = event.currentTarget.files?.[0]
                if (file) chooseAudio(file)
              }} />
            </label>
            {(selectedAudio || currentAudio) && <button type="button" className="secondary-button" onClick={() => {
              setAudioError('')
              setAudioStatus('')
              if (selectedAudio) setSelectedAudio(undefined)
              else setRemoveAudio(!removeAudio)
            }}>{selectedAudio || removeAudio ? '撤销' : '移除音频'}</button>}
            {(selectedAudio || removeAudio) && <button type="button" className="primary-button" onClick={submitAudio}>
              {busy === 'audio' ? '处理中…' : removeAudio ? '确认解除关联' : '上传并保存音频'}
            </button>}
          </div>}
          {audioError && <p className="notice warning cloud-audio-feedback" role="alert">{audioError}</p>}
          {audioStatus && <p className="notice success cloud-audio-feedback" role="status">{audioStatus}</p>}
        </section>
        {error && <p className="notice warning" role="alert">{error}</p>}
        {bodyStatus && <p className="notice success" role="status">{bodyStatus}</p>}
      </fieldset>
      <div className="form-actions">
        <button type="button" className="secondary-button" onClick={close} disabled={!!busy}>关闭</button>
        <button type="submit" className="primary-button" disabled={!!busy}><Save size={16}/>{busy === 'body' ? '正在保存…' : pending ? '重试保存' : '保存正文'}</button>
      </div>
    </form>
  </div>
}
