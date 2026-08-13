import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { adminApi } from '../../lib/adminApi'
import type { AdminProduct } from '../types'

const EMPTY = {
  name: '',
  price: '',
  category: 'Watches' as 'Watches' | 'Accessories',
  subcategory: '' as '' | 'Bracelets' | 'Chains' | 'Rings',
  description: '',
  details: '',
  stock: '',
  featured: false,
  material: '',
  images: [] as string[],
}

export default function ProductForm() {
  const { id } = useParams<{ id: string }>()
  const editing = Boolean(id)
  const nav = useNavigate()
  const [form, setForm] = useState(EMPTY)
  const [err, setErr] = useState('')
  const [saving, setSaving] = useState(false)
  const [loadingImg, setLoadingImg] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!editing) return
    adminApi
      .get<AdminProduct>(`/products/${id}`)
      .then((p) =>
        setForm({
          name: p.name,
          price: String(p.price),
          category: p.category,
          subcategory: p.subcategory ?? '',
          description: p.description,
          details: (p.details ?? []).join('\n'),
          stock: String(p.stock),
          featured: p.featured,
          material: p.material ?? '',
          images: p.images,
        }),
      )
      .catch((e) => setErr(e.message))
  }, [id, editing])

  const set = (k: keyof typeof form, v: unknown) => setForm((f) => ({ ...f, [k]: v }))

  const onUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    setLoadingImg(true)
    setErr('')
    try {
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) {
          setErr(`${file.name}: not an image`)
          continue
        }
        if (file.size > 6 * 1024 * 1024) {
          setErr(`${file.name}: exceeds 6 MB`)
          continue
        }
        const dataUrl = await readAsDataUrl(file)
        const { url } = await adminApi.post<{ url: string }>('/admin/images', { image: dataUrl })
        setForm((f) => ({ ...f, images: [...f.images, url] }))
      }
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setLoadingImg(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const removeImage = async (url: string) => {
    setForm((f) => ({ ...f, images: f.images.filter((u) => u !== url) }))
    try {
      await adminApi.del('/admin/images', { url })
    } catch {
      /* best-effort */
    }
  }
  const move = (i: number, dir: -1 | 1) => {
    setForm((f) => {
      const arr = [...f.images]
      const j = i + dir
      if (j < 0 || j >= arr.length) return f
      ;[arr[i], arr[j]] = [arr[j], arr[i]]
      return { ...f, images: arr }
    })
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setErr('')
    if (!form.name.trim()) return setErr('Name is required.')
    if (form.description.trim().length < 10)
      return setErr('Description must be at least 10 characters.')
    const price = Number(form.price)
    if (!Number.isFinite(price) || price <= 0) return setErr('Price must be greater than 0.')
    const stock = Math.trunc(Number(form.stock))
    if (!Number.isFinite(stock) || stock < 0) return setErr('Stock must be 0 or more.')
    if (form.category === 'Accessories' && !form.subcategory) return setErr('Subcategory is required for Accessories.')
    if (form.images.length === 0) return setErr('At least one image is required.')

    const payload = {
      name: form.name.trim(),
      price,
      category: form.category,
      subcategory: form.category === 'Accessories' ? (form.subcategory as 'Bracelets' | 'Chains' | 'Rings') : undefined,
      description: form.description.trim(),
      details: form.details.split('\n').map((d) => d.trim()).filter(Boolean),
      stock,
      featured: form.featured,
      material: form.material.trim() || undefined,
      images: form.images,
    }

    setSaving(true)
    try {
      if (editing) await adminApi.put(`/products/${id}`, payload)
      else await adminApi.post('/products', payload)
      nav('/admin/products')
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="ad">
      <div className="ad-topbar">
        <h1 className="ad-page-title">{editing ? 'Edit Product' : 'New Product'}</h1>
      </div>

      <form className="ad-form" onSubmit={submit}>
        <div className="ad-field">
          <label>Name</label>
          <input className="ad-input" value={form.name} onChange={(e) => set('name', e.target.value)} />
        </div>
        <div className="ad-grid-2">
          <div className="ad-field">
            <label>Price (EGP)</label>
            <input className="ad-input" type="number" min="0" value={form.price} onChange={(e) => set('price', e.target.value)} />
          </div>
          <div className="ad-field">
            <label>Stock</label>
            <input className="ad-input" type="number" min="0" value={form.stock} onChange={(e) => set('stock', e.target.value)} />
          </div>
        </div>
        <div className="ad-grid-2">
          <div className="ad-field">
            <label>Category</label>
            <select className="ad-select" value={form.category} onChange={(e) => set('category', e.target.value)}>
              <option>Watches</option>
              <option>Accessories</option>
            </select>
          </div>
          <div className="ad-field">
            <label>Subcategory {form.category === 'Watches' ? '(none for Watches)' : ''}</label>
            <select
              className="ad-select"
              value={form.subcategory}
              onChange={(e) => set('subcategory', e.target.value)}
              disabled={form.category === 'Watches'}
            >
              <option value="">—</option>
              <option>Bracelets</option>
              <option>Chains</option>
              <option>Rings</option>
            </select>
          </div>
        </div>
        <div className="ad-field">
          <label>Description</label>
          <textarea className="ad-textarea" value={form.description} onChange={(e) => set('description', e.target.value)} />
        </div>
        <div className="ad-field">
          <label>Details (one per line)</label>
          <textarea className="ad-textarea" value={form.details} onChange={(e) => set('details', e.target.value)} />
        </div>
        <div className="ad-grid-2">
          <div className="ad-field">
            <label>Material / Finish</label>
            <input className="ad-input" value={form.material} onChange={(e) => set('material', e.target.value)} />
          </div>
          <div className="ad-field">
            <label>Featured</label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textTransform: 'none', letterSpacing: 0 }}>
              <input type="checkbox" checked={form.featured} onChange={(e) => set('featured', e.target.checked)} /> Show on homepage
            </label>
          </div>
        </div>

        <div className="ad-field">
          <label>Images</label>
          <div className="ad-btn-row">
            <input ref={fileRef} type="file" accept="image/*" multiple onChange={(e) => onUpload(e.target.files)} style={{ display: 'none' }} />
            <button type="button" className="ad-btn ghost" onClick={() => fileRef.current?.click()} disabled={loadingImg}>
              {loadingImg ? 'Uploading…' : '+ Upload Images'}
            </button>
            <span className="ad-hint">First image is the primary. JPG/PNG/WebP, max 6 MB.</span>
          </div>
          {form.images.length > 0 ? (
            <div className="ad-img-grid" style={{ marginTop: '0.8rem' }}>
              {form.images.map((url, i) => (
                <div className="ad-img-item" key={url + i}>
                  <img src={url} alt="" />
                  <button type="button" className="ad-img-remove" onClick={() => removeImage(url)}>×</button>
                  <div className="ad-btn-row" style={{ justifyContent: 'center', marginTop: '0.3rem' }}>
                    <button type="button" className="ad-btn ghost" style={{ padding: '0.2rem 0.5rem' }} onClick={() => move(i, -1)}>‹</button>
                    <button type="button" className="ad-btn ghost" style={{ padding: '0.2rem 0.5rem' }} onClick={() => move(i, 1)}>›</button>
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        {err ? <p className="ad-err">{err}</p> : null}
        <div className="ad-btn-row">
          <button className="ad-btn gold" disabled={saving}>{saving ? 'Saving…' : 'Save Product'}</button>
          <button type="button" className="ad-btn ghost" onClick={() => nav('/admin/products')}>Cancel</button>
        </div>
      </form>
    </div>
  )
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(r.result as string)
    r.onerror = () => reject(new Error('Failed to read file.'))
    r.readAsDataURL(file)
  })
}
