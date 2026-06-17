'use client'
import { Plus, X } from 'lucide-react'
import type { Trabajador } from '@/hooks/useCotizacion'

type Props = {
  tarifaHora: number
  minutosPostProcesado: number
  minutosEmpaque: number
  minutosAtencion: number
  trabajadoresExtra: Trabajador[]
  onChange: (k: string, v: number | Trabajador[]) => void
}

export default function ManoObraCard({ tarifaHora, minutosPostProcesado, minutosEmpaque, minutosAtencion, trabajadoresExtra, onChange }: Props) {
  const s = {
    card: { background: '#0f0f17', border: '0.5px solid #1e2030', borderRadius: '12px', padding: '18px', marginBottom: '12px' } as React.CSSProperties,
    label: { fontSize: '11px', color: '#9ca3af', display: 'block', marginBottom: '4px' } as React.CSSProperties,
    grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' } as React.CSSProperties,
  }

  function agregarTrabajador() {
    onChange('trabajadoresExtra', [...trabajadoresExtra, { id: Date.now().toString(), tarifa: 100, minutos: 30 }])
  }

  function actualizarTrabajador(id: string, campo: keyof Trabajador, valor: number) {
    onChange('trabajadoresExtra', trabajadoresExtra.map(t => t.id === id ? { ...t, [campo]: valor } : t))
  }

  function quitarTrabajador(id: string) {
    onChange('trabajadoresExtra', trabajadoresExtra.filter(t => t.id !== id))
  }

  return (
    <div style={s.card}>
      <p style={{ fontSize: '13px', fontWeight: 500, color: '#d1fae5', marginBottom: '14px' }}>🛠 Mano de obra</p>
      <div style={s.grid2}>
        <div>
          <label style={s.label}>Tarifa por hora ($)</label>
          <input type="number" value={tarifaHora} onChange={e => onChange('tarifaHora', Number(e.target.value))} />
        </div>
        <div>
          <label style={s.label}>Post-procesado (min)</label>
          <input type="number" value={minutosPostProcesado} onChange={e => onChange('minutosPostProcesado', Number(e.target.value))} />
        </div>
        <div>
          <label style={s.label}>Empaque (min)</label>
          <input type="number" value={minutosEmpaque} onChange={e => onChange('minutosEmpaque', Number(e.target.value))} />
        </div>
        <div>
          <label style={s.label}>Atención al cliente (min)</label>
          <input type="number" value={minutosAtencion} onChange={e => onChange('minutosAtencion', Number(e.target.value))} />
        </div>
      </div>

      {trabajadoresExtra.map(t => (
        <div key={t.id} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 28px', gap: '8px', alignItems: 'end', marginBottom: '8px' }}>
          <div>
            <label style={s.label}>Tarifa extra ($/hr)</label>
            <input type="number" value={t.tarifa} onChange={e => actualizarTrabajador(t.id, 'tarifa', Number(e.target.value))} />
          </div>
          <div>
            <label style={s.label}>Minutos</label>
            <input type="number" value={t.minutos} onChange={e => actualizarTrabajador(t.id, 'minutos', Number(e.target.value))} />
          </div>
          <button onClick={() => quitarTrabajador(t.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4b5563', paddingTop: '18px' }}>
            <X size={16} />
          </button>
        </div>
      ))}

      <button onClick={agregarTrabajador} style={{
        display: 'flex', alignItems: 'center', gap: '5px',
        fontSize: '12px', color: '#60a5fa', background: 'none',
        border: '0.5px dashed #1d4ed8', borderRadius: '7px',
        padding: '6px 12px', cursor: 'pointer', marginTop: '4px',
      }}>
        <Plus size={13} /> Agregar trabajador extra
      </button>
    </div>
  )
}