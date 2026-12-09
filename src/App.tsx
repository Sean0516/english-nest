import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { Session, SupabaseClient } from '@supabase/supabase-js'
import ReactMarkdown from 'react-markdown'
import { ArrowUpRight, Download, Eye, EyeOff, Feather, Headphones, House, Menu, NotebookPen, Pencil, Play, Plus, Search, Tags, Trash2, Volume2, Square, X } from 'lucide-react'
import CloudEntryForm from './admin/CloudEntryForm'
import TagManager from './admin/TagManager'
import Pagination from './components/Pagination'
import { deleteEntry, formats, loadEntries, mediaBucket, supabase, type CloudEntry, type MediaAsset } from './supabase'
import { collections, collectionKinds } from './collections'

const tagNames = (entry: CloudEntry) => entry.entry_tags.flatMap(link => link.tags ? [link.tags.name] : [])
const playbackRates = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2]
const readRoute = () => window.location.hash.replace(/^#\//, '') || 'home'

function downloadVocabulary(entries: CloudEntry[]) {
  const records = entries.map(entry => ({
    id: entry.id,
    kind: entry.kind,
    format: entry.format,
    title: entry.title,
    summary: entry.summary,
    body: entry.body,
    translation: entry.translation,
    expressions: entry.expressions,
    details: entry.details,
    tags: tagNames(entry),
    media_assets: entry.media_assets,
    revision: entry.revision,
    created_at: entry.created_at,
    updated_at: entry.updated_at,
  }))
  const file = new Blob([JSON.stringify(records, null, 2), '\n'], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = 'english-nest-vocabulary.json'
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function App() {
  const [session, setSession] = useState<Session | null>()
  useEffect(() => {
    if (!supabase) return
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, next) => setSession(next))
    return () => subscription.unsubscribe()
  }, [])
  if (!supabase) return <main className="cloud-login"><h1>English Nest</h1><p>请在项目的 .env.local 配置 Supabase 项目地址和 Publishable Key。</p></main>
  if (session === undefined) return <main className="cloud-login"><p role="status">正在恢复登录…</p></main>
  return session ? <Library key={session.user.id} client={supabase} ownerId={session.user.id} /> : <Login client={supabase} />
}

function Login({ client }: { client: SupabaseClient }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      const { error } = await client.auth.signInWithPassword({
        email: String(values.get('email')).trim(), password: String(values.get('password')),
      })
      if (error) throw error
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '暂时无法登录，请Retry。')
    } finally {
      setBusy(false)
    }
  }
  return <main className="cloud-login">
    <form className="manager-panel form-fields" onSubmit={login}>
      <div className="brand-mark"><Feather size={20}/></div>
      <h1>English Nest</h1>
      <label>邮箱<input name="email" type="email" autoComplete="username" required /></label>
      <label>密码<input name="password" type="password" autoComplete="current-password" required /></label>
      {error && <p className="notice warning" role="alert">{error}</p>}
      <button type="submit" className="primary-button" disabled={busy}>{busy ? '登录中…' : '登录'}</button>
    </form>
  </main>
}

type PlaybackLink = { url: string; expiresAt: number }
type GetLink = (path: string, refresh?: boolean) => Promise<PlaybackLink>

function Library({ client, ownerId }: { client: SupabaseClient; ownerId: string }) {
  const [route, setRoute] = useState(readRoute)
  const [entries, setEntries] = useState<CloudEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [authError, setAuthError] = useState('')
  const [refresh, setRefresh] = useState(0)
  const [query, setQuery] = useState('')
  const [tag, setTag] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const [speechRate, setSpeechRate] = useState(1)
  const preferenceKey = `english-nest.hide-chinese.${ownerId}`
  const [hideChinese, setHideChinese] = useState(() => {
    try { return localStorage.getItem(preferenceKey) === 'true' }
    catch { return false }
  })

  function toggleChinese() {
    const next = !hideChinese
    setHideChinese(next)
    try { localStorage.setItem(preferenceKey, String(next)) }
    catch { /* The setting still applies for this session if storage is unavailable. */ }
  }
  const [detailId, setDetailId] = useState<string>()
  const [editor, setEditor] = useState<CloudEntry | 'new' | null>(null)
  const [deleting, setDeleting] = useState<CloudEntry>()
  const [deleteBusy, setDeleteBusy] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [feedback, setFeedback] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const links = useRef(new Map<string, PlaybackLink>())

  useEffect(() => {
    const changed = () => {
      setEditor(null)
      setDeleting(undefined)
      setFeedback('')
      setRoute(readRoute())
      setQuery('')
      setTag('')
      setPage(1)
      setMobileOpen(false)
      setDetailId(undefined)
    }
    window.addEventListener('hashchange', changed)
    return () => window.removeEventListener('hashchange', changed)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setLoadError('')
    loadEntries(client, ownerId, controller.signal).then(result => {
      if (!controller.signal.aborted) setEntries(result)
    }).catch((cause: Error) => {
      if (!controller.signal.aborted) setLoadError(cause.message)
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false)
    })
    return () => controller.abort()
  }, [client, ownerId, refresh])

  function navigate(next: string) {
    setEditor(null)
    setDeleting(undefined)
    setFeedback('')
    setRoute(next)
    setQuery('')
    setTag('')
    setPage(1)
    setDetailId(undefined)
    setMobileOpen(false)
    const hash = `#/${next}`
    if (window.location.hash !== hash) window.history.pushState(null, '', hash)
  }

  async function signOut() {
    const { error } = await client.auth.signOut({ scope: 'local' })
    if (error) setAuthError(error.message)
    else links.current.clear()
  }

  async function getLink(path: string, force = false) {
    const cached = links.current.get(path)
    if (!force && cached && cached.expiresAt > Date.now() + 15_000) return cached
    const ttl = 600
    const expiresAt = Date.now() + ttl * 1000
    const { data, error } = await client.storage.from(mediaBucket).createSignedUrl(path, ttl)
    if (error) throw new Error(error.message)
    const link = { url: data.signedUrl, expiresAt }
    links.current.set(path, link)
    return link
  }

  function edit(entry: CloudEntry) {
    setFeedback('')
    setDetailId(undefined)
    setEditor(entry)
  }

  function askDelete(entry: CloudEntry) {
    setFeedback('')
    setDeleteError('')
    setDeleting(entry)
  }

  async function confirmDelete(entry: CloudEntry) {
    if (deleteBusy) return
    setDeleteBusy(true)
    setDeleteError('')
    try {
      await deleteEntry(client, ownerId, entry)
      for (const asset of entry.media_assets) links.current.delete(asset.object_path)
      setEntries(items => items.filter(item => item.id !== entry.id))
      setDetailId(undefined)
      setDeleting(undefined)
      setFeedback('Entry deleted.')
      setRefresh(value => value + 1)
    } catch (cause) {
      setDeleteError(cause instanceof Error ? cause.message : 'Could not delete. Please try again.')
      setRefresh(value => value + 1)
    } finally {
      setDeleteBusy(false)
    }
  }

  const kind = collectionKinds.find(item => route === item || route === `manage/${item}`)
  const managing = !!kind && route === `manage/${kind}`
  const section = kind && collections[kind]
  const scopedEntries = kind ? entries.filter(entry => entry.kind === kind) : entries
  const tags = [...new Set(scopedEntries.flatMap(tagNames))].sort()
  const needle = query.trim().toLowerCase()
  const filtered = scopedEntries.filter(entry => (!tag || tagNames(entry).includes(tag)) &&
    [entry.title, entry.summary, entry.body, entry.translation, ...entry.expressions.flatMap(item => [item.english, item.meaning, item.example, item.translation])]
      .some(value => value?.toLowerCase().includes(needle)))
  const pageCount = Math.ceil(filtered.length / pageSize)
  const currentPage = Math.min(page, Math.max(1, pageCount))
  const detailIndex = filtered.findIndex(entry => entry.id === detailId)
  const detail = filtered[detailIndex]

  function showDetailAt(index: number) {
    const entry = filtered[index]
    if (!entry) return
    setDetailId(entry.id)
    setPage(Math.floor(index / pageSize) + 1)
  }

  return <div className="app-shell">
    <aside id="library-menu" className={`sidebar ${mobileOpen ? 'open' : ''}`}>
      <button className="brand" onClick={() => navigate('home')}><span className="brand-mark"><Feather size={20}/></span><b>English Nest</b></button>
      <nav aria-label="Library">
        <button className={`nav-item ${route === 'home' ? 'active' : ''}`} onClick={() => navigate('home')}><House size={18}/>Home</button>
        {collectionKinds.map(item => {
          const Icon = collections[item].icon
          return <button key={item} className={`nav-item ${kind === item ? 'active' : ''}`} onClick={() => navigate(item)}><Icon size={18}/>{collections[item].name}</button>
        })}
        <button className={`nav-item ${route === 'tags' ? 'active' : ''}`} onClick={() => navigate('tags')}><Tags size={18}/>Manage tags</button>
      </nav>
      <div className="sidebar-bottom"><button className="manage-link" onClick={() => navigate('manage')}><NotebookPen size={17}/>Manage entries<ArrowUpRight size={14}/></button></div>
    </aside>
    {mobileOpen && <button className="scrim" aria-label="Close menu" onClick={() => setMobileOpen(false)} />}
    <main className="main-area">
      <header className="topbar">
        <button className="icon-button mobile-menu" aria-label="Open menu" aria-controls="library-menu" aria-expanded={mobileOpen} onClick={() => setMobileOpen(!mobileOpen)}><Menu size={20}/></button>
        <span className="breadcrumb">My library</span>
        <button className="secondary-button" onClick={signOut}>Sign out</button>
      </header>
      <div className={`content-wrap theme-${kind ?? 'home'}`}>
        {authError && <p role="alert" className="notice warning">{authError}</p>}
        {route === 'tags' ? <TagManager client={client} ownerId={ownerId} onChanged={() => setRefresh(value => value + 1)} /> : route === 'manage' ? <>
          <div className="page-intro"><h1>Manage entries</h1></div>
          <nav className="manager-collections" aria-label="Manage collections">
            {collectionKinds.map(item => {
              const { icon: Icon, name } = collections[item]
              return <a key={item} className={`manager-collection theme-${item}`} href={`#/manage/${item}`}>
                <Icon size={23}/><strong>{name}</strong><ArrowUpRight size={16}/>
              </a>
            })}
          </nav>
        </> : <>
        {managing && <a className="collection-back" href="#/manage">← Manage entries</a>}
        <div className="page-intro collection-heading">
          <h1>{section ? <><section.icon size={24}/>{section.name}</> : '学习资料'}</h1>
          {kind && <a className="collection-switch" href={managing ? `#/${kind}` : `#/manage/${kind}`}>
            {managing ? 'Study' : 'Manage'} {section?.name}<ArrowUpRight size={14}/>
          </a>}
        </div>
        <div className="collection-toolbar">
          <div className="toolbar-controls">
            <label className="search-box"><Search size={17}/><input aria-label="Search entries" placeholder="Search English, Chinese, or key expressions" value={query} onChange={event => { setQuery(event.target.value); setPage(1) }} /></label>
            {tags.length > 0 && <label className="tag-filter"><Tags size={15}/><select aria-label="Filter by tag" value={tag} onChange={event => { setTag(event.target.value); setPage(1) }}><option value="">All tags</option>{tags.map(name => <option key={name}>{name}</option>)}</select></label>}
          </div>
          {!managing && <button type="button" className="secondary-button language-toggle" onClick={toggleChinese}>
            {hideChinese ? <Eye size={16} aria-hidden="true"/> : <EyeOff size={16} aria-hidden="true"/>}
            {hideChinese ? 'Show Chinese' : 'Hide Chinese'}
          </button>}
          {managing && <div className="collection-actions">
            {kind === 'vocabulary' && <button type="button" className="secondary-button" title="Export all vocabulary as JSON"
              disabled={loading || !!loadError || scopedEntries.length === 0} onClick={() => downloadVocabulary(scopedEntries)}>
              <Download size={16} aria-hidden="true"/>Export
            </button>}
            <button className="primary-button" onClick={() => { setFeedback(''); setEditor('new') }}><Plus size={17}/>Add</button>
          </div>}
        </div>
        {feedback && <p role="status" className="notice">{feedback}</p>}
        {loadError ? <div role="alert" className="notice warning">Could not load entries: {loadError} <button className="secondary-button" onClick={() => setRefresh(value => value + 1)}>Retry</button></div> :
          loading ? <p className="empty-state" role="status">Loading entries…</p> :
          filtered.length === 0 ? <p className="empty-state">{query || tag ? 'No matching entries.' : (managing ? 'Add your first entry to get started.' : 'No entries yet.')}</p> :
          <div className={`collection-results ${managing ? 'cloud-management-list' : 'vocabulary-list'}`}>
            {filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize).map(entry => {
              const card = <CollectionCard key={entry.id} entry={entry} hideChinese={!managing && hideChinese} open={() => setDetailId(entry.id)}/>
              return managing ? <div key={entry.id} className="cloud-managed-row">
                {card}
                <div className="cloud-entry-actions">
                  <button type="button" className="secondary-button" aria-label={`Edit ${collections[entry.kind].item}: ${entry.title}`} onClick={() => edit(entry)}><Pencil size={15}/>Edit</button>
                  <button type="button" className="secondary-button cloud-danger" aria-label={`Delete ${entry.title}`} onClick={() => askDelete(entry)}><Trash2 size={15}/>Delete</button>
                </div>
              </div> : card
            })}
          </div>}
        {!loading && !loadError && <Pagination page={currentPage} pageCount={pageCount} pageSize={pageSize} onChange={setPage} onPageSizeChange={size => { setPageSize(size); setPage(1) }} />}
        </>}
      </div>
    </main>
    <nav className="mobile-tabs" aria-label="Study sections">
      <a href="#/home" aria-current={route === 'home' ? 'page' : undefined}><House size={19}/>Home</a>
      {collectionKinds.map(item => {
        const { icon: Icon, name } = collections[item]
        return <a key={item} href={`#/${item}`} aria-current={route === item ? 'page' : undefined}><Icon size={19}/>{name}</a>
      })}
    </nav>
    {editor && managing && kind && <CloudEntryForm key={editor === 'new' ? 'new' : editor.id} client={client} ownerId={ownerId} kind={kind}
      existing={editor === 'new' ? undefined : editor} close={() => {
        setEditor(null)
        setRefresh(value => value + 1)
      }} onSaved={() => {
      setEditor(null)
      setFeedback(`${section?.name} saved.`)
      setQuery('')
      setTag('')
      setPage(1)
      setRefresh(value => value + 1)
    }} />}
    {detail && !deleting && <EntryDetail key={detail.id} index={detailIndex} total={filtered.length} showDetailAt={showDetailAt}
      speechRate={speechRate} setSpeechRate={setSpeechRate} hideChinese={hideChinese} toggleChinese={toggleChinese} entry={detail} getLink={getLink} close={() => setDetailId(undefined)} />}
    {deleting && <div className="modal-backdrop">
      <section className="confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="cloud-delete-title">
        <span className="confirm-icon"><Trash2 size={19}/></span>
        <h2 id="cloud-delete-title">Delete entry</h2>
        <p>Permanently delete “{deleting.title}”?</p>
        {deleteError && <p role="alert" className="notice warning">{deleteError}</p>}
        <div className="confirm-actions">
          <button type="button" className="secondary-button" disabled={deleteBusy} onClick={() => setDeleting(undefined)}>Cancel</button>
          <button type="button" className="delete-button" disabled={deleteBusy} onClick={() => confirmDelete(deleting)}>{deleteBusy ? 'Deleting…' : 'Confirm deletion'}</button>
        </div>
      </section>
    </div>}
  </div>
}

function englishPreview(text: string | null) {
  return text?.split(/\r?\n/).filter(line => !/\p{Script=Han}/u.test(line)).join('\n').trim() ?? ''
}

function CollectionCard({ entry, hideChinese, open }: { entry: CloudEntry; hideChinese: boolean; open: () => void }) {
  const { kind, details } = entry
  const Icon = collections[kind].icon
  const names = tagNames(entry)
  const short = entry.format === 'word' || entry.format === 'phrase'
  const excerpt = hideChinese
    ? englishPreview(entry.summary) || (!short && englishPreview(entry.body))
    : entry.summary || entry.body || entry.expressions[0]?.meaning
  const audio = entry.media_assets.find(asset => asset.role === 'audio')
  const video = entry.media_assets.find(asset => asset.role === 'video')
  return <article className={`vocabulary-row collection-card card-${kind} theme-${kind}`}>
    <button className="vocabulary-row-main" onClick={open}>
      {kind === 'drama' && <span className="film-band"><Icon size={22}/>{video?.original_name || 'Drama'}</span>}
      {kind === 'listening' && <span className="track-icon"><Headphones size={20}/></span>}
      <span className="card-copy">
        {kind === 'notes' && <span className="note-byline">{details.category || 'Note'} · <time dateTime={entry.updated_at}>{new Date(entry.updated_at).toLocaleDateString()}</time></span>}
        <span className="vocabulary-row-top"><strong>{entry.title}</strong>
          {kind === 'vocabulary' && <span className="word-pos">{entry.format ? formats[entry.format] : 'Vocabulary'}</span>}
          {kind === 'vocabulary' && audio && <Headphones size={15} aria-label="Audio available"/>}
        </span>
        {kind === 'vocabulary' && (details.phonetic || details.partOfSpeech) && <span className="card-meta">{[details.phonetic, details.partOfSpeech].filter(Boolean).join(' · ')}</span>}
        {kind === 'listening' && audio && <span className="card-meta">{audio.original_name}</span>}
        {excerpt && <span className="vocabulary-row-meaning">{excerpt}</span>}
        {names.length > 0 && <span className="vocabulary-row-tags">{names.map(name => <span className="tag" key={name}>{name}</span>)}</span>}
      </span>
    </button>
  </article>
}

function EntryDetail({ entry, index, total, showDetailAt, getLink, close, hideChinese, toggleChinese, speechRate, setSpeechRate }: {
  index: number; total: number; showDetailAt: (index: number) => void
  speechRate: number; setSpeechRate: (rate: number) => void
  hideChinese: boolean; toggleChinese: () => void
  entry: CloudEntry; getLink: GetLink; close: () => void
}) {
  const short = entry.format === 'word' || entry.format === 'phrase'
  const studyBody = hideChinese && !short ? englishPreview(entry.body) : entry.body
  const pronunciation = [entry.details.phonetic, entry.details.partOfSpeech].filter(Boolean).join(' · ')
  const extraLines = short ? (entry.translation ?? '').trim().split(/\r?\n/).filter(line => line.trim()) : []
  const englishLine = (line: string) => /[a-z]/i.test(line) && !/\p{Script=Han}/u.test(line)
  const bilingualExample = extraLines.length === 2 && englishLine(extraLines[0]) && /\p{Script=Han}/u.test(extraLines[1])
  const activeSpeech = useRef<SpeechSynthesisUtterance | null>(null)
  const [speaking, setSpeaking] = useState('')
  const [speechError, setSpeechError] = useState('')
  const hasAudio = entry.media_assets.some(asset => asset.role === 'audio')

  useEffect(() => {
    window.speechSynthesis?.getVoices()
    return () => {
      if (activeSpeech.current) {
        activeSpeech.current = null
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  function stopSpeech() {
    if (!activeSpeech.current) return
    activeSpeech.current = null
    window.speechSynthesis.cancel()
    setSpeaking('')
  }

  function speak(text: string, key: string, rate = speechRate) {
    setSpeechError('')
    const synth = window.speechSynthesis
    if (!synth || !window.SpeechSynthesisUtterance) {
      setSpeechError('当前浏览器不支持朗读。')
      return
    }
    stopSpeech()
    const voices = synth.getVoices()
    const english = voices.filter(voice => /^en(?:[-_]|$)/i.test(voice.lang))
    const voice = english.find(candidate => candidate.localService) ?? english[0]
    if (voices.length && !voice) {
      setSpeechError('当前没有可用的英语声音，请在系统语音设置中添加后重试。')
      return
    }
    const utterance = new SpeechSynthesisUtterance(text.trim())
    utterance.rate = rate
    utterance.lang = voice?.lang ?? 'en-US'
    if (voice) utterance.voice = voice
    function finish() {
      if (activeSpeech.current !== utterance) return false
      activeSpeech.current = null
      setSpeaking('')
      return true
    }
    utterance.onend = finish
    utterance.onerror = event => {
      if (finish() && !['canceled', 'interrupted'].includes(event.error)) {
        setSpeechError('朗读失败，请确认设备有可用的英语声音后重试。')
      }
    }
    document.querySelectorAll<HTMLMediaElement>('.cloud-detail-shell audio, .cloud-detail-shell video').forEach(media => media.pause())
    activeSpeech.current = utterance
    setSpeaking(key)
    synth.speak(utterance)
  }

  function speechButton(text: string, key: string) {
    if (!/[a-z]/i.test(text)) return null
    const active = speaking === key
    const label = active ? 'Stop reading' : 'Read aloud'
    return <button type="button" className="speech-button" title={label} aria-label={label} aria-pressed={active}
      onClick={() => active ? stopSpeech() : speak(text, key)}>{active ? <Square size={14}/> : <Volume2 size={16}/>}</button>
  }
  return <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) close() }}>
    <div className={`cloud-detail-shell theme-${entry.kind} ${short ? 'word-sheet' : ''}`} role="dialog" aria-modal="true" aria-label={entry.title}>
      <section className="detail-modal" onPlayCapture={stopSpeech}>
        <button className="modal-close" aria-label="Close details" onClick={close}><X size={19}/></button>
        <div className="detail-reading-area">
        <header className="detail-heading">
        <span className="eyebrow">{entry.format ? formats[entry.format] : collections[entry.kind].name}</span>
        <h2>{entry.title}{short && !hasAudio && speechButton(entry.title, 'title')}</h2>
        {short && pronunciation && <p className="word-pronunciation">{pronunciation}</p>}
        {short && entry.body && !hideChinese && <p className="word-definition preline">{entry.body}</p>}
        </header>
        <div className="study-controls">
          <button type="button" className="secondary-button" onClick={toggleChinese}>
            {hideChinese ? 'Show Chinese' : 'Hide Chinese'}
          </button>
          {((!hasAudio && entry.kind === 'vocabulary' && /[a-z]/i.test(short ? entry.title : entry.body)) ||
            bilingualExample || entry.expressions.some(item => /[a-z]/i.test(item.english + (item.example ?? '')))) &&
            <label className="study-audio-speed">
              <select aria-label="Reading speed" title="Reading speed" value={speechRate} onChange={event => {
                const rate = Number(event.target.value)
                setSpeechRate(rate)
                if (activeSpeech.current) speak(activeSpeech.current.text, speaking, rate)
              }}>
                {playbackRates.map(rate => <option key={rate} value={rate}>{rate}×</option>)}
              </select>
            </label>}
        </div>
        <div className="detail-content">
          {speechError && <p role="alert" className="notice warning">{speechError}</p>}
          {entry.summary && (!hideChinese || !/\p{Script=Han}/u.test(entry.summary)) && <p>{entry.summary}</p>}
          {entry.media_assets.map(asset => <PrivateMedia key={asset.id} asset={asset} getLink={getLink} />)}
          {studyBody && !short && <><h3>{entry.kind === 'listening' ? '英文听力原文' : entry.kind === 'drama' ? '英文台词' : '英文原文'}{!short && entry.kind === 'vocabulary' && !hasAudio && speechButton(studyBody, 'body')}</h3>
            {entry.kind === 'notes' ? <article className="markdown"><ReactMarkdown>{studyBody}</ReactMarkdown></article> : <p className="preline">{studyBody}</p>}</>}
          {bilingualExample && <section className="word-example">
            <h3>例句</h3>
            <div className="spoken-line"><p lang="en">{extraLines[0]}</p>{speechButton(extraLines[0], 'bilingual-example')}</div>
            {!hideChinese && <p className="example-meaning" lang="zh">{extraLines[1]}</p>}
          </section>}
          {!hideChinese && !bilingualExample && entry.translation && <section className="cloud-translation"><h3>{short ? '补充说明' : '中文译文'}</h3>{entry.kind === 'notes' ? <article className="markdown"><ReactMarkdown>{entry.translation}</ReactMarkdown></article> : <p className="preline">{entry.translation}</p>}</section>}
          {entry.expressions.length > 0 && <><h3>重点表达</h3><dl className="cloud-expressions">
            {entry.expressions.map((item, index) => <div key={index}>
              <dt><span lang="en">{item.english}</span>{speechButton(item.english, `expression-${index}`)}</dt>
              <dd>
                {!hideChinese && item.meaning}
                {item.example && <p>{item.example}{speechButton(item.example, `example-${index}`)}</p>}
                {!hideChinese && item.translation && <p>{item.translation}</p>}
                {hideChinese && (item.meaning || item.translation) && <details className="study-reveal">
                  <summary>Reveal meaning</summary>
                  {item.meaning && <p>{item.meaning}</p>}
                  {item.translation && <p>{item.translation}</p>}
                </details>}
              </dd>
            </div>)}
          </dl></>}
        </div>
        </div>
        <nav className="study-navigation" aria-label="Study navigation">
          <button className="secondary-button" disabled={index === 0} onClick={() => showDetailAt(index - 1)}>Previous</button>
          <span aria-label="Study position">{index + 1} / {total}</span>
          <button className="secondary-button" disabled={index + 1 === total} onClick={() => showDetailAt(index + 1)}>Next</button>
        </nav>
      </section>
    </div>
  </div>
}

function PrivateMedia({ asset, getLink }: { asset: MediaAsset; getLink: GetLink }) {
  const [link, setLink] = useState<PlaybackLink>()
  const [busy, setBusy] = useState(false)
  const [playbackRate, setPlaybackRate] = useState(1)
  const [error, setError] = useState('')
  const player = useRef<HTMLMediaElement | null>(null)
  const position = useRef(0)

  async function open(force = false) {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      setLink(await getLink(asset.object_path, force))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '无法打开媒体。')
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    const media = player.current
    if (!link || !media) return
    const savedPosition = position.current
    function restorePosition() {
      if (media && savedPosition && Number.isFinite(media.duration)) media.currentTime = Math.min(savedPosition, media.duration)
    }
    if (media.readyState > 0) restorePosition()
    else media.addEventListener('loadedmetadata', restorePosition, { once: true })
    void media.play().catch(() => {})
    return () => {
      media.removeEventListener('loadedmetadata', restorePosition)
      media.pause()
    }
  }, [link])

  useEffect(() => {
    if (player.current) player.current.playbackRate = playbackRate
  }, [playbackRate, link])

  function playbackError() {
    if (link && link.expiresAt <= Date.now() + 15_000) void open(true)
    else setError('无法播放，请检查网络或文件格式。')
  }

  return <div className={`cloud-media ${asset.role === 'audio' ? 'study-audio' : ''}`}>
    {asset.role === 'audio' && <div className="study-audio-header">
      <label className="study-audio-speed">
        <select aria-label="Playback speed" value={playbackRate} onChange={event => setPlaybackRate(Number(event.target.value))}>
          {playbackRates.map(rate => <option key={rate} value={rate}>{rate}×</option>)}
        </select>
      </label>
    </div>}
    {!link && <button type="button" className={asset.role === 'audio' ? 'secondary-button audio-play-icon' : 'secondary-button'} aria-label={busy ? 'Loading…' : asset.role === 'cover' ? 'View cover' : asset.role === 'video' ? 'Play video' : 'Play audio'} title={busy ? 'Loading…' : asset.role === 'audio' ? 'Play audio' : undefined} aria-busy={busy} onClick={() => open()} disabled={busy}><Play size={16}/>{asset.role !== 'audio' && (busy ? 'Loading…' : asset.role === 'cover' ? 'View cover' : 'Play video')}</button>}
    {link && (asset.role === 'audio' ? <audio ref={element => { player.current = element }} controls preload="metadata" src={link.url} onRateChange={event => setPlaybackRate(event.currentTarget.playbackRate)} onLoadedMetadata={event => { event.currentTarget.playbackRate = playbackRate }} onError={playbackError} onTimeUpdate={event => { position.current = event.currentTarget.currentTime }} /> :
      asset.role === 'video' ? <video ref={element => { player.current = element }} className="detail-video" controls preload="none" src={link.url} onError={playbackError} onTimeUpdate={event => { position.current = event.currentTarget.currentTime }} /> :
      <img className="detail-video" alt={asset.original_name} src={link.url} onError={playbackError} />)}
    {error && <div className="notice warning" role="alert">{error} <button className="secondary-button" disabled={busy} onClick={() => open(true)}>Retry</button></div>}
  </div>
}
