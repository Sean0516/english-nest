import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { Session, SupabaseClient } from '@supabase/supabase-js'
import ReactMarkdown from 'react-markdown'
import { ArrowUpRight, BookOpen, Clapperboard, Feather, Headphones, House, Menu, NotebookPen, Pencil, Play, Plus, Search, Tags, Trash2, X } from 'lucide-react'
import CloudEntryForm from './admin/CloudEntryForm'
import TagManager from './admin/TagManager'
import Pagination from './components/Pagination'
import { deleteEntry, formats, loadEntries, mediaBucket, supabase, type CloudEntry, type MediaAsset } from './supabase'
import type { ContentKind } from './types'

const kinds: Record<ContentKind, string> = {
  vocabulary: '词汇与表达', listening: '听力', drama: '短剧', notes: '笔记',
}
const icons = { vocabulary: BookOpen, listening: Headphones, drama: Clapperboard, notes: NotebookPen }
const collectionKinds = Object.keys(kinds) as ContentKind[]
const tagNames = (entry: CloudEntry) => entry.entry_tags.flatMap(link => link.tags ? [link.tags.name] : [])
const readRoute = () => window.location.hash.replace(/^#\//, '') || 'home'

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
      setError(cause instanceof Error ? cause.message : '暂时无法登录，请重试。')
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
  const [hideChinese, setHideChinese] = useState(false)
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
      setFeedback('资料已删除。')
      setRefresh(value => value + 1)
    } catch (cause) {
      setDeleteError(cause instanceof Error ? cause.message : '删除失败，请重试。')
      setRefresh(value => value + 1)
    } finally {
      setDeleteBusy(false)
    }
  }

  const kind = collectionKinds.find(item => item === route)
  const managing = route === 'manage'
  const tags = [...new Set(entries.flatMap(tagNames))].sort()
  const needle = query.trim().toLowerCase()
  const filtered = entries.filter(entry => (!kind || entry.kind === kind) && (!tag || tagNames(entry).includes(tag)) &&
    [entry.title, entry.summary, entry.body, entry.translation, ...entry.expressions.flatMap(item => [item.english, item.meaning, item.example, item.translation])]
      .some(value => value?.toLowerCase().includes(needle)))
  const pageCount = Math.ceil(filtered.length / pageSize)
  const currentPage = Math.min(page, Math.max(1, pageCount))
  const detail = entries.find(entry => entry.id === detailId)

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
      <button className="brand" onClick={() => navigate('home')}><span className="brand-mark"><Feather size={20}/></span><b>English Nest</b></button>
      <nav aria-label="学习空间">
        <button className={`nav-item ${route === 'home' ? 'active' : ''}`} onClick={() => navigate('home')}><House size={18}/>首页</button>
        {collectionKinds.map(item => {
          const Icon = icons[item]
          return <button key={item} className={`nav-item ${route === item ? 'active' : ''}`} onClick={() => navigate(item)}><Icon size={18}/>{kinds[item]}</button>
        })}
        <button className={`nav-item ${route === 'tags' ? 'active' : ''}`} onClick={() => navigate('tags')}><Tags size={18}/>标签管理</button>
      </nav>
      <div className="sidebar-bottom"><button className="manage-link" onClick={() => navigate('manage')}><NotebookPen size={17}/>资料管理<ArrowUpRight size={14}/></button></div>
    </aside>
    {mobileOpen && <button className="scrim" aria-label="关闭菜单" onClick={() => setMobileOpen(false)} />}
    <main className="main-area">
      <header className="topbar">
        <button className="icon-button mobile-menu" aria-label="打开菜单" onClick={() => setMobileOpen(!mobileOpen)}><Menu size={20}/></button>
        <span className="breadcrumb">我的学习空间</span>
        <button className="secondary-button" onClick={signOut}>退出登录</button>
      </header>
      <div className="content-wrap">
        {route === 'tags' ? <TagManager client={client} ownerId={ownerId} onChanged={() => setRefresh(value => value + 1)} /> : <>
        <div className="page-intro">
          <h1>{kind ? kinds[kind] : managing ? '资料管理' : '学习资料'}</h1>
        </div>
        <div className="collection-toolbar">
          <div className="toolbar-controls">
            <label className="search-box"><Search size={17}/><input aria-label="搜索资料" placeholder="搜索英文、中文或重点表达" value={query} onChange={event => { setQuery(event.target.value); setPage(1) }} /></label>
            {tags.length > 0 && <label className="tag-filter"><Tags size={15}/><select aria-label="按标签筛选" value={tag} onChange={event => { setTag(event.target.value); setPage(1) }}><option value="">所有标签</option>{tags.map(name => <option key={name}>{name}</option>)}</select></label>}
          </div>
          <button className="primary-button" onClick={() => { setFeedback(''); setEditor('new') }}><Plus size={17}/>新增资料</button>
        </div>
        {authError && <p role="alert" className="notice warning">{authError}</p>}
        {feedback && <p role="status" className="notice">{feedback}</p>}
        {loadError ? <div role="alert" className="notice warning">加载失败：{loadError} <button className="secondary-button" onClick={() => setRefresh(value => value + 1)}>重试</button></div> :
          loading ? <p className="empty-state" role="status">正在加载资料…</p> :
          filtered.length === 0 ? <p className="empty-state">{query || tag ? '没有找到匹配的资料。' : '暂无资料，可以添加一条开始。'}</p> :
          <div className={managing ? 'cloud-management-list' : 'vocabulary-list'}>
            {filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize).map(entry => {
              const card = <article key={entry.id} className="vocabulary-row">
                <button className="vocabulary-row-main" onClick={() => setDetailId(entry.id)}>
                  <span className="vocabulary-row-top"><strong>{entry.title}</strong><span className="word-pos">{entry.format ? formats[entry.format] : kinds[entry.kind]}</span>{entry.media_assets.some(asset => asset.role === 'audio') && <Headphones size={16} aria-label="有音频"/>}</span>
                  <span className="vocabulary-row-meaning">{entry.summary || entry.body.trim().slice(0, 100) || entry.expressions[0]?.meaning}</span>
                  <span className="vocabulary-row-tags">{tagNames(entry).map(name => <span className="tag" key={name}>{name}</span>)}</span>
                </button>
              </article>
              return managing ? <div key={entry.id} className="cloud-managed-row">
                {card}
                <div className="cloud-entry-actions">
                  <button type="button" className="secondary-button" aria-label={`编辑 ${entry.title}`} onClick={() => edit(entry)}><Pencil size={15}/>编辑</button>
                  <button type="button" className="secondary-button cloud-danger" aria-label={`删除 ${entry.title}`} onClick={() => askDelete(entry)}><Trash2 size={15}/>删除</button>
                </div>
              </div> : card
            })}
          </div>}
        {!loading && !loadError && <Pagination page={currentPage} pageCount={pageCount} pageSize={pageSize} onChange={setPage} onPageSizeChange={size => { setPageSize(size); setPage(1) }} />}
        </>}
      </div>
    </main>
    {editor && <CloudEntryForm key={editor === 'new' ? 'new' : editor.id} client={client} ownerId={ownerId} kinds={kinds}
      initialKind={kind ?? 'vocabulary'} existing={editor === 'new' ? undefined : editor} close={() => {
        setEditor(null)
        setRefresh(value => value + 1)
      }} onAudioSaved={(id, audio) => {
        if (editor !== 'new') {
          for (const asset of editor.media_assets) {
            if (asset.role === 'audio') links.current.delete(asset.object_path)
          }
        }
        setEntries(items => items.map(item => item.id === id
          ? { ...item, media_assets: [...item.media_assets.filter(asset => asset.role !== 'audio'), ...(audio ? [audio] : [])] }
          : item))
      }} onSaved={(savedKind, id) => {
      setEditor(null)
      setFeedback('正文已保存。')
      setQuery('')
      setTag('')
      setPage(1)
      if (kind && kind !== savedKind) navigate(savedKind)
      setDetailId(id)
      setRefresh(value => value + 1)
    }} />}
    {detail && !deleting && <EntryDetail key={detail.id} hideChinese={hideChinese} toggleChinese={() => setHideChinese(value => !value)} entry={detail} getLink={getLink} close={() => setDetailId(undefined)} />}
    {deleting && <div className="modal-backdrop">
      <section className="confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="cloud-delete-title">
        <span className="confirm-icon"><Trash2 size={19}/></span>
        <h2 id="cloud-delete-title">删除资料</h2>
        <p>永久删除「{deleting.title}」？</p>
        {deleteError && <p role="alert" className="notice warning">{deleteError}</p>}
        <div className="confirm-actions">
          <button type="button" className="secondary-button" disabled={deleteBusy} onClick={() => setDeleting(undefined)}>取消</button>
          <button type="button" className="delete-button" disabled={deleteBusy} onClick={() => confirmDelete(deleting)}>{deleteBusy ? '正在删除…' : '确认删除'}</button>
        </div>
      </section>
    </div>}
  </div>
}

function EntryDetail({ entry, getLink, close, hideChinese, toggleChinese }: {
  hideChinese: boolean; toggleChinese: () => void
  entry: CloudEntry; getLink: GetLink; close: () => void
}) {
  const short = entry.format === 'word' || entry.format === 'phrase'
  return <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) close() }}>
    <div className="cloud-detail-shell" role="dialog" aria-modal="true" aria-label={entry.title}>
      <section className="detail-modal">
        <button className="modal-close" aria-label="关闭详情" onClick={close}><X size={19}/></button>
        <span className="eyebrow">{entry.format ? formats[entry.format] : kinds[entry.kind]}</span>
        <h2>{entry.title}</h2>
        <button type="button" className="secondary-button study-language-toggle" onClick={toggleChinese}>
          {hideChinese ? '显示中文' : '隐藏中文'}
        </button>
        <div className="detail-content">
          {entry.summary && (!hideChinese || !/\p{Script=Han}/u.test(entry.summary)) && <p>{entry.summary}</p>}
          {short && <p>{[entry.details.phonetic, entry.details.partOfSpeech].filter(Boolean).join(' · ')}</p>}
          {entry.media_assets.map(asset => <PrivateMedia key={asset.id} asset={asset} getLink={getLink} />)}
          {entry.body && (!short || !hideChinese) && <><h3>{short ? '中文释义' : '英文原文'}</h3>
            {entry.kind === 'notes' ? <article className="markdown"><ReactMarkdown>{entry.body}</ReactMarkdown></article> : <p className="preline">{entry.body}</p>}</>}
          {!hideChinese && entry.translation && <section className="cloud-translation"><h3>中文译文</h3>{entry.kind === 'notes' ? <article className="markdown"><ReactMarkdown>{entry.translation}</ReactMarkdown></article> : <p className="preline">{entry.translation}</p>}</section>}
          {entry.expressions.length > 0 && <><h3>重点表达</h3><dl className="cloud-expressions">
            {entry.expressions.map((item, index) => <div key={index}>
              <dt>{item.english}</dt>
              <dd>
                {!hideChinese && item.meaning}
                {item.example && <p>{item.example}</p>}
                {!hideChinese && item.translation && <p>{item.translation}</p>}
                {hideChinese && (item.meaning || item.translation) && <details className="study-reveal">
                  <summary>查看释义</summary>
                  {item.meaning && <p>{item.meaning}</p>}
                  {item.translation && <p>{item.translation}</p>}
                </details>}
              </dd>
            </div>)}
          </dl></>}
        </div>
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
    return () => media.removeEventListener('loadedmetadata', restorePosition)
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
        <select aria-label="音频播放速度" value={playbackRate} onChange={event => setPlaybackRate(Number(event.target.value))}>
          {[0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map(rate => <option key={rate} value={rate}>{rate}×</option>)}
        </select>
      </label>
    </div>}
    {!link && <button type="button" className={asset.role === 'audio' ? 'secondary-button audio-play-icon' : 'secondary-button'} aria-label={busy ? '正在加载…' : asset.role === 'cover' ? '查看封面' : asset.role === 'video' ? '播放视频' : '播放音频'} title={busy ? '正在加载…' : asset.role === 'audio' ? '播放音频' : undefined} aria-busy={busy} onClick={() => open()} disabled={busy}><Play size={16}/>{asset.role !== 'audio' && (busy ? '正在加载…' : asset.role === 'cover' ? '查看封面' : '播放视频')}</button>}
    {link && (asset.role === 'audio' ? <audio ref={element => { player.current = element }} controls preload="metadata" src={link.url} onRateChange={event => setPlaybackRate(event.currentTarget.playbackRate)} onLoadedMetadata={event => { event.currentTarget.playbackRate = playbackRate }} onError={playbackError} onTimeUpdate={event => { position.current = event.currentTarget.currentTime }} /> :
      asset.role === 'video' ? <video ref={element => { player.current = element }} className="detail-video" controls preload="none" src={link.url} onError={playbackError} onTimeUpdate={event => { position.current = event.currentTarget.currentTime }} /> :
      <img className="detail-video" alt={asset.original_name} src={link.url} onError={playbackError} />)}
    {error && <div className="notice warning" role="alert">{error} <button className="secondary-button" disabled={busy} onClick={() => open(true)}>重新加载</button></div>}
  </div>
}
