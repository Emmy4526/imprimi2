'use client'
import { useState } from 'react'
import { Plus } from 'lucide-react'
import type { Filamento } from '@/hooks/useFilamentos'

const TIPOS = ['PLA', 'PETG', 'TPU', 'ABS', 'ASA', 'Nylon', 'Resina']

export default function FilamentoForm({ onAgregar }: { onAgregar: (f: Omit<Filamento, 'id'>) => Promise<void> }) {
  const init = { marca: '', color: '', tipo: 'PLA', costoTotal: 0, pesoInicial: 1000, pesoRestante: 1000 }
  const [form, setForm] = useState(init)
  const [guardando, setGuardando] = useState(false)

  function set(k: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const v = e.target.type === 'number' ? Number(e.target.value) : e.target.value
      setForm(p => ({ ...p, [k]: v, ...(k === 'pesoInicial' ? { pesoRestante: Number(e.target.value) } : {}) }))
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.marca || !form.color) return
    setGuardando(true)
    await onAgregar(form)
    setForm(init)
    setGuardando(false)
  }

  const label: React.CSSProperties = { fontSize: '11px', color: '#9ca3af', display: 'block', marginBottom: '5px', letterSpacing: '0.3px' }
  const field: React.CSSProperties = { marginBottom: '12px' }

  return (
    <form onSubmit={submit} style={{ background: '#0f0f17', border: '0.5px solid #1e2030', borderRadius: '12px', padding: '18px' }}>
      <p style={{ fontSize: '13px', fontWeight: 500, color: '#d1fae5', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
        <Plus size={15} color="#4ade80" /> Nuevo carrete
      </p>

      <div style={field}><label style={label}>Marca</label><input value={form.marca} onChange={set('marca')} placeholder="Bambu Lab" required /></div>
      <div style={field}><label style={label}>Color</label><input value={form.color} onChange={set('color')} placeholder="Rojo Volcán" required /></div>
      <div style={field}>
        <label style={label}>Tipo</label>
        <select value={form.tipo} onChange={set('tipo')}>
          {TIPOS.map(t => <option key={t}>{t}</option>)}
        </select>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
        <div><label style={label}>Peso inicial (g)</label><input type="number" value={form.pesoInicial} onChange={set('pesoInicial')} min="1" /></div>
        <div><label style={label}>Costo ($)</label><input type="number" value={form.costoTotal} onChange={set('costoTotal')} min="0" step="0.01" /></div>
      </div>

      <button type="submit" disabled={guardando} style={{
        width: '100%', background: guardando ? '#1a2e1a' : '#166534',
        border: '0.5px solid #4ade80', color: '#bbf7d0',
        borderRadius: '8px', padding: '9px', fontSize: '13px', fontWeight: 500,
        cursor: 'pointer', transition: 'background 0.15s',
      }}>
        {guardando ? 'Guardando...' : 'Agregar carrete'}
      </button>
    </form>
  )
}