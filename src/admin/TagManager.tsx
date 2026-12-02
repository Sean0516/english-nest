import { useEffect, useState, type FormEvent } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import Pagination from '../components/Pagination'

type Tag = { id: string; name: string }

export default function TagManager({ client, ownerId, onChanged }: {
  client: SupabaseClient; ownerId: string; onChanged: () => void
}) {
  const [tags, setTags] = useState<Tag[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [name, setName] = useState('')
  const [editing, setEditing] = useState<Tag>()
  const [deleting, setDeleting] = useState<Tag>()
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')
    async function load() {
      try {
        const all: Tag[] = []
        for (let offset = 0; ; offset += 100) {
          const { data, error } = await client.from('tags').select('id, name')
            .eq('owner_id', ownerId).order('name').range(offset, offset + 99).abortSignal(controller.signal)
          if (error) throw new Error(error.message)
          all.push(...data)
          if (data.length < 100) break
        }
        if (!controller.signal.aborted) setTags(all)
      } catch (cause) {
        if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : 'Could not load tags.')
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    void load()
    return () => controller.abort()
  }, [client, ownerId, reload])

  function changed() {
    setReload(value => value + 1)
    onChanged()
  }

  async function save(event: FormEvent) {
    event.preventDefault()
    const value = name.trim()
    if (busy || !value) return
    if (tags.some(tag => tag.name === value && tag.id !== editing?.id)) {
      setError('This tag already exists.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const result = editing
        ? await client.from('tags').update({ name: value }).eq('owner_id', ownerId).eq('id', editing.id).eq('name', editing.name).select('id').maybeSingle()
        : await client.from('tags').insert({ owner_id: ownerId, name: value }).select('id').single()
      if (result.error) throw new Error(result.error.code === '23505' ? 'This tag already exists.' : result.error.message)
      if (!result.data) throw new Error('This tag has changed or was deleted. Refresh and try again.')
      setName('')
      setEditing(undefined)
      changed()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    if (!deleting || busy) return
    setBusy(true)
    setError('')
    try {
      const { error, data } = await client.from('tags').delete().eq('owner_id', ownerId)
        .eq('id', deleting.id).eq('name', deleting.name).select('id').maybeSingle()
      if (error) throw new Error(error.message)
      if (!data) throw new Error('This tag has changed or was deleted. Refresh and try again.')
      if (editing?.id === deleting.id) { setEditing(undefined); setName('') }
      setDeleting(undefined)
      changed()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not delete. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const pageCount = Math.ceil(tags.length / pageSize)
  const currentPage = Math.min(page, Math.max(1, pageCount))
  return <section className="manager-panel tags-panel">
    <div className="manager-list-head"><h2>Manage tags</h2><span>{tags.length} {tags.length === 1 ? 'tag' : 'tags'}</span></div>
    <form className="add-tag-form" onSubmit={save}>
      <input aria-label="Tag name" placeholder="Enter a tag name" value={name} required disabled={busy} onChange={event => setName(event.target.value)} />
      <button className="primary-button" disabled={busy || loading}><Plus size={16}/>{busy ? 'Working…' : editing ? 'Save changes' : 'Add tag'}</button>
      {editing && <button type="button" className="secondary-button" disabled={busy} onClick={() => { setEditing(undefined); setName('') }}>Cancel</button>}
    </form>
    {error && !deleting && <p role="alert" className="notice warning">{error} <button className="secondary-button" onClick={() => setReload(value => value + 1)}>Refresh tags</button></p>}
    {loading ? <p role="status">Loading tags…</p> : <>
      {tags.length === 0 ? <p className="empty-state">Add a tag to use it in your entries.</p> : <div className="tag-manage-list">
        {tags.slice((currentPage - 1) * pageSize, currentPage * pageSize).map(tag => <div className="tag-manage-row" key={tag.id}>
          <span className="tag-chip">{tag.name}</span>
          <button className="tag-action" disabled={busy} onClick={() => { setEditing(tag); setName(tag.name); setError('') }}><Pencil size={15}/>Rename</button>
          <button className="tag-action danger" disabled={busy} onClick={() => { setDeleting(tag); setError('') }}><Trash2 size={15}/>Delete</button>
        </div>)}
      </div>}
      <Pagination page={currentPage} pageCount={pageCount} pageSize={pageSize} onChange={setPage} onPageSizeChange={size => { setPageSize(size); setPage(1) }}/>
    </>}
    {deleting && <div className="modal-backdrop"><section className="confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="delete-tag-title">
      <h2 id="delete-tag-title">Delete tag</h2><p>Delete “{deleting.name}” from all entries? Your entries will be kept.</p>
      {error && <p className="notice warning" role="alert">{error}</p>}
      <div className="confirm-actions"><button className="secondary-button" disabled={busy} onClick={() => setDeleting(undefined)}>Cancel</button><button className="delete-button" disabled={busy} onClick={remove}>{busy ? 'Deleting…' : 'Confirm deletion'}</button></div>
    </section></div>}
  </section>
}
