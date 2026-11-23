import { useEffect, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { BookOpen, Headphones, Clapperboard, NotebookPen, House, Search, Settings2, Feather, ArrowUpRight, X, Menu, Sparkles, Tags } from 'lucide-react'
import vocabSeed from './content/vocabulary.json'
import listeningSeed from './content/listening.json'
import dramaSeed from './content/drama.json'
import notesSeed from './content/notes.json'
import tagsSeed from './content/tags.json'
import type { AnyEntry, ContentKind, Drama, Listening, Note, Vocabulary } from './types'
import LocalContentManager from './admin/LocalContentManager'
import Pagination from './components/Pagination'

const sections: {id:string;label:string;sub:string;icon:typeof House}[] = [
 {id:'home',label:'首页',sub:'Home',icon:House},{id:'vocabulary',label:'词汇与表达',sub:'Vocabulary & Phrases',icon:BookOpen},{id:'listening',label:'听力',sub:'Listening',icon:Headphones},{id:'drama',label:'短剧',sub:'Drama',icon:Clapperboard},{id:'notes',label:'笔记',sub:'Notes',icon:NotebookPen}
]
const names: Record<ContentKind,string> = { vocabulary:'Vocabulary & Phrases', listening:'Listening', drama:'Drama', notes:'Notes' }
const badgeColors = ['sage','peach','blue']
const base = import.meta.env.BASE_URL
const media = (path:string) => path ? (path.startsWith('/') ? `${base}${path.slice(1)}` : `${base}${path}`) : ''
const localDevelopment = ['localhost','127.0.0.1'].includes(location.hostname)

export default function App(){
 const [route,setRoute]=useState(location.hash.replace('#/','')||'home')
 const [query,setQuery]=useState(''); const [selectedTag,setSelectedTag]=useState(''); const [listPage,setListPage]=useState(1); const [pageSize,setPageSize]=useState(5); const [detail,setDetail]=useState<{kind:ContentKind;entry:AnyEntry}|null>(null); const [mobileOpen,setMobileOpen]=useState(false)
 const data:Record<ContentKind,AnyEntry[]> = {vocabulary:vocabSeed as Vocabulary[],listening:listeningSeed as Listening[],drama:dramaSeed as Drama[],notes:notesSeed as Note[]}
 useEffect(()=>{const read=()=>setRoute(location.hash.replace('#/','')||'home');window.addEventListener('hashchange',read);return()=>window.removeEventListener('hashchange',read)},[])
 useEffect(()=>{setListPage(1)},[route,query,selectedTag])
 const navigate=(id:string)=>{location.hash=`/${id}`;setRoute(id);setQuery('');setSelectedTag('');setListPage(1);setMobileOpen(false);setDetail(null)}
 const all = Object.entries(data).flatMap(([kind,items])=>items.map(entry=>({kind:kind as ContentKind,entry}))).sort((a,b)=>('updatedAt' in a.entry?a.entry.updatedAt:'').localeCompare('updatedAt' in b.entry?b.entry.updatedAt:''))
 const recent=[...all].reverse().slice(0,4)
 if(route==='manage'&&localDevelopment)return <LocalContentManager onClose={()=>navigate('home')} />
 const kind=route as ContentKind
 const listing=route!=='home'&&kind in data
 const filtered=listing ? data[kind].filter(item=>JSON.stringify(item).toLowerCase().includes(query.toLowerCase())&&(kind!=='vocabulary'||!selectedTag||item.tags.includes(selectedTag))) : []
 const pageCount=Math.ceil(filtered.length/pageSize)
 const visible=filtered.slice((listPage-1)*pageSize,listPage*pageSize)
 return <div className="app-shell">
  <aside className={`sidebar ${mobileOpen?'open':''}`}>
   <button className="brand" onClick={()=>navigate('home')}><span className="brand-mark"><Feather size={20}/></span><span><b>English Nest</b><small>Learn a little. Grow every day.</small></span></button>
   <div className="nav-label">学习空间</div><nav>{sections.map(({id,label,sub,icon:Icon})=><button key={id} className={`nav-item ${route===id?'active':''}`} onClick={()=>navigate(id)}><Icon size={18}/><span>{label}</span><small>{sub}</small></button>)}</nav>
   <div className="sidebar-bottom"><div className="quote"><Sparkles size={16}/><p>Small steps every day<br/>make a big difference.</p></div>{localDevelopment&&<><button className="manage-link" onClick={()=>navigate('manage')}><Settings2 size={17}/>本地资料管理<ArrowUpRight size={14}/></button><div className="local-note">管理功能仅在本地开发环境可用</div></>}</div>
  </aside>
  {mobileOpen&&<button className="scrim" aria-label="关闭菜单" onClick={()=>setMobileOpen(false)}/>}
  <main className="main-area"><header className="topbar"><button className="icon-button mobile-menu" onClick={()=>setMobileOpen(!mobileOpen)}><Menu size={20}/></button><div className="breadcrumb">{sections.find(s=>s.id===route)?.label||'学习空间'} <span>/</span> <b>{sections.find(s=>s.id===route)?.sub||'Manage'}</b></div><div className="top-actions"><span className="online-dot"/>我的学习空间</div></header>
  <div className="content-wrap">
   {route==='home' ? <>
    <section className="welcome"><div className="welcome-copy"><span className="eyebrow">A LITTLE ENGLISH, EVERY DAY</span><h1>Welcome to your<br/><em>English Nest.</em></h1><p>一个安静的小角落，收集词汇、聆听故事，<br className="desktop-only"/>让英语在日常里慢慢生长。</p><button className="primary-button" onClick={()=>navigate('vocabulary')}>开始学习 <ArrowUpRight size={16}/></button></div><div className="welcome-art"><div className="sun"/><div className="book-stack"><div className="book book-a"/><div className="book book-b"/><div className="book book-c"/><div className="plant">✳</div></div><span className="art-caption">a place to grow</span></div></section>
    <section className="section-block"><div className="section-heading"><div><span className="eyebrow">YOUR COLLECTION</span><h2>学习空间</h2></div><span className="quiet-note">挑一个今天想探索的主题</span></div><div className="module-grid">{sections.slice(1).map(({id,label,sub,icon:Icon},i)=><button className="module-card" key={id} onClick={()=>navigate(id)}><span className={`module-icon ${badgeColors[i%3]}`}><Icon size={20}/></span><span className="module-text"><b>{label}</b><small>{sub}</small></span><span className="module-count">{data[id as ContentKind].length.toString().padStart(2,'0')} <small>items</small></span><ArrowUpRight className="module-arrow" size={16}/></button>)}</div></section>
    <section className="section-block recent-block"><div className="section-heading"><div><span className="eyebrow">FRESHLY GATHERED</span><h2>最近添加</h2></div><button className="text-link" onClick={()=>navigate('notes')}>浏览全部 <ArrowUpRight size={15}/></button></div><div className="recent-list">{recent.map(({kind,entry})=><button className="recent-row" key={`${kind}-${entry.id}`} onClick={()=>setDetail({kind,entry})}><span className={`recent-icon ${kind}`}>{kind==='vocabulary'?<BookOpen size={17}/>:kind==='listening'?<Headphones size={17}/>:kind==='drama'?<Clapperboard size={17}/>:<NotebookPen size={17}/>}</span><span className="recent-title"><b>{'word' in entry?entry.word:entry.title}</b><small>{names[kind]}{ 'category' in entry?` · ${entry.category}`:''}</small></span><ArrowUpRight size={16}/></button>)}</div></section>
   </> : listing ? <>
    <div className="page-intro"><span className="eyebrow">YOUR COLLECTION / {kind.toUpperCase()}</span><h1>{names[kind]}<span className="period">.</span></h1><p>{({vocabulary:'收藏并回顾那些值得记住的词。',listening:'听一段英语，让耳朵慢慢熟悉它。',drama:'在小故事里听见真实的表达。',notes:'把灵感和语言知识留在这里。'} as Record<ContentKind,string>)[kind]}</p></div>
    <div className={`collection-toolbar ${kind==='vocabulary'?'vocab-toolbar':''}`}><span>{filtered.length} / {data[kind].length} 条学习资料</span><div className="toolbar-controls"><label className="search-box"><Search size={17}/><input placeholder={`搜索${names[kind]}...`} value={query} onChange={e=>setQuery(e.target.value)}/>{query&&<button onClick={()=>setQuery('')}><X size={15}/></button>}</label>{kind==='vocabulary'&&<label className="tag-filter"><Tags size={15}/><select value={selectedTag} onChange={e=>setSelectedTag(e.target.value)}><option value="">所有标签</option>{(tagsSeed as string[]).map(tag=><option key={tag} value={tag}>{tag}</option>)}</select></label>}</div></div>
    {filtered.length===0?<div className="empty-state">没有找到相关内容，再换个关键词试试。</div>:kind==='vocabulary'?<div className="vocabulary-list">{(visible as Vocabulary[]).map(entry=><VocabularyRow key={entry.id} entry={entry} open={()=>setDetail({kind,entry})}/>)}</div>:<div className={`entry-grid ${kind}`}>{visible.map((entry,i)=><article key={entry.id} className="entry-card" style={{animationDelay:`${i*45}ms`}}>
     {kind==='vocabulary'&&<><div className="word-top"><span className="word-pos">{(entry as Vocabulary).partOfSpeech}</span><span className="word-phonetic">{(entry as Vocabulary).phonetic}</span></div><h2>{(entry as Vocabulary).word}</h2>{(entry as Vocabulary).audio&&<audio className="phrase-audio" controls preload="none" src={media((entry as Vocabulary).audio!)}/>} {(entry as Vocabulary).video&&<video className="phrase-video" controls preload="none" src={media((entry as Vocabulary).video!)}/>}<p className="meaning">{(entry as Vocabulary).meaning}</p>{(entry as Vocabulary).example&&<blockquote>{(entry as Vocabulary).example}{(entry as Vocabulary).translation&&<small>{(entry as Vocabulary).translation}</small>}</blockquote>}</>}
     {kind==='listening'&&<><div className="card-top"><span className="round-icon sage"><Headphones size={18}/></span><span className="word-pos">LISTENING</span></div><h2>{(entry as Listening).title}</h2>{(entry as Listening).audio?<audio controls preload="none" src={media((entry as Listening).audio)}/>:<div className="audio-placeholder">音频文件尚未添加</div>}<div className="card-excerpt">{(entry as Listening).transcript}</div></>}
     {kind==='drama'&&<><div className="drama-cover">{(entry as Drama).cover?<img src={media((entry as Drama).cover)}/>:<span>✳</span>}</div><div className="drama-body"><span className="word-pos">SHORT DRAMA</span><h2>{(entry as Drama).title}</h2><p className="meaning">{(entry as Drama).description}</p></div></>}
     {kind==='notes'&&<><span className="category-label">{(entry as Note).category}</span><h2>{(entry as Note).title}</h2><p className="note-excerpt">{(entry as Note).body.replace(/[#>*_`]/g,' ').slice(0,150)}…</p><div className="note-date">更新于 {(entry as Note).updatedAt}</div></>}
     <div className="tag-row">{entry.tags.map((tag,j)=><span className="tag" key={tag}>{tag}</span>)}</div><button className="card-open" aria-label="查看详情" onClick={()=>setDetail({kind,entry})}><ArrowUpRight size={17}/></button>
    </article>)}</div>}
    <Pagination page={listPage} pageCount={pageCount} pageSize={pageSize} onChange={setListPage} onPageSizeChange={size=>{setPageSize(size);setListPage(1)}}/>
   </>:<div className="empty-state">页面不存在。<button onClick={()=>navigate('home')}>返回首页</button></div>}
   <footer>Made for your everyday English <span>✳</span></footer>
  </div></main>
  {detail&&<DetailModal kind={detail.kind} entry={detail.entry} close={()=>setDetail(null)}/>}
 </div>
}
function DetailModal({kind,entry,close}:{kind:ContentKind;entry:AnyEntry;close:()=>void}){return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)close()}}><section className={`detail-modal ${kind==='vocabulary'?'vocabulary-detail':''}`}><button className="modal-close" onClick={close}><X size={19}/></button><span className="eyebrow">{names[kind].toUpperCase()} / STUDY NOTE</span><h2>{'word'in entry?entry.word:entry.title}</h2><div className="detail-content">{kind==='vocabulary'&&<><p className="word-phonetic">{(entry as Vocabulary).phonetic} · {(entry as Vocabulary).partOfSpeech}</p>{(entry as Vocabulary).audio&&<audio controls preload="none" src={media((entry as Vocabulary).audio!)}/>} {(entry as Vocabulary).video&&<video controls preload="none" className="detail-video" src={media((entry as Vocabulary).video!)}/>}<h3>释义</h3><p>{(entry as Vocabulary).meaning}</p>{(entry as Vocabulary).example&&<><h3>Example</h3><p className="english-text">{(entry as Vocabulary).example}</p><p>{(entry as Vocabulary).translation}</p></>}</>}{kind==='listening'&&<><audio controls src={media((entry as Listening).audio)}/><h3>原文</h3><p className="english-text">{(entry as Listening).transcript}</p><h3>中文翻译</h3><p>{(entry as Listening).translation}</p></>}{kind==='drama'&&<><p>{(entry as Drama).description}</p>{(entry as Drama).video&&<video controls className="detail-video" src={media((entry as Drama).video)}/>}<h3>台词</h3><p className="english-text preline">{(entry as Drama).transcript}</p><h3>中文翻译</h3><p className="preline">{(entry as Drama).translation}</p></>}{kind==='notes'&&<><p className="category-label">{(entry as Note).category}</p><article className="markdown"><ReactMarkdown>{(entry as Note).body}</ReactMarkdown></article></>}<div className="tag-row">{entry.tags.map(t=><span className="tag" key={t}>{t}</span>)}</div></div></section></div>}

function VocabularyRow({entry,open}:{entry:Vocabulary;open:()=>void}){
 const [audioError,setAudioError]=useState(false)
 const audioType=entry.audio?.toLowerCase().endsWith('.mp3')?'audio/mpeg':entry.audio?.toLowerCase().endsWith('.aac')?'audio/aac':undefined
 return <article className={`vocabulary-row ${entry.audio?'has-audio':''} ${entry.video?'has-video':''}`}><button className="vocabulary-row-main" onClick={open}><span className="vocabulary-row-top"><strong>{entry.word}</strong><span className="word-pos">{entry.partOfSpeech||'expression'}</span>{entry.phonetic&&<span className="word-phonetic">{entry.phonetic}</span>}</span><span className="vocabulary-row-meaning">{entry.meaning}</span><span className="vocabulary-row-tags">{entry.tags.map(tag=><span className="tag" key={tag}>{tag}</span>)}</span></button>{entry.audio&&<div className="vocabulary-audio-wrap"><audio className="vocabulary-audio" controls preload="metadata" onError={()=>setAudioError(true)} onCanPlay={()=>setAudioError(false)}><source src={media(entry.audio)} type={audioType}/></audio>{audioError&&<small className="audio-error">音频加载失败，请检查文件格式和路径</small>}</div>}{entry.video&&<span className="video-available" title="详情中可播放视频">VIDEO</span>}</article>
}
