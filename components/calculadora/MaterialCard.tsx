'use client'
import { Plus, X } from 'lucide-react'
import type { Filamento } from '@/hooks/useFilamentos'
import type { FilamentoUsado } from '@/hooks/useCotizacion'

type Props = {
  filamentosDisponibles: Filamento[]
  filamentosUsados: FilamentoUsado[]
  onChange: (v: FilamentoUsado[]) => void
}

export default function MaterialCard({ filamentosDisponibles, filamentosUsados, onChange }: Props) {
  function agregar() {
    const primero = filamentosDisponibles[0]
    if (!primero) return
    onChange([...filamentosUsados, {
      filamentoId: primero.id,
      nombre: `${primero.marca} ${primero.color} (${primero.tipo})`,
      gramos: 50,
      costoPorGramo: primero.costoTotal / primero.pesoInicial,
    }])
  }

  function actualizar(i: number, campo: keyof FilamentoUsado, valor: string | number) {
    const copia = [...filamentosUsados]
    if (campo === 'filamentoId') {
      const fil = filamentosDisponibles.find(f => f.id === valor)
      if (fil) {
        copia[i] = {
          ...copia[i],
          filamentoId: fil.id,
          nombre: `${fil.marca} ${fil.color} (${fil.tipo})`,
          costoPorGramo: fil.costoTotal / fil.pesoInicial,
        }
      }
    } else {
      copia[i] = { ...copia[i], [campo]: valor }
    }
    onChange(copia)
  }

  function quitar(i: number) {
    onChange(filamentosUsados.filter((_, idx) => idx !== i))
  }

  const s = {
    card: { background: '#0f0f17', border: '0.5px solid #1e2030', borderRadius: '12px', padding: '18px', marginBottom: '12px' } as React.CSSProperties,
    title: { fontSize: '13px', fontWeight: 500, color: '#d1fae5', marginBottom: '14px' } as React.CSSProperties,
    label: { fontSize: '11px', color: '#9ca3af', display: 'block', marginBottom: '4px' } as React.CSSProperties,
    row: { display: 'grid', gridTemplateColumns: '1fr 100px 28px', gap: '8px', alignItems: 'end', marginBottom: '8px' } as React.CSSProperties,
  }

  return (
    <div style={s.card}>
      <p style={s.title}>🎨 Material</p>
      {filamentosDisponibles.length === 0 && (
        <p style={{ fontSize: '12px', color: '#6b7280', marginBottom: '10px' }}>
          Agrega filamentos en Inventario primero.
        </p>
      )}
      {filamentosUsados.map((fu, i) => (
        <div key={i} style={s.row}>
          <div>
            <label style={s.label}>Filamento</label>
            <select value={fu.filamentoId} onChange={e => actualizar(i, 'filamentoId', e.target.value)}>
              {filamentosDisponibles.map(f => (
                <option key={f.id} value={f.id}>{f.marca} {f.color} ({f.tipo})</option>
              ))}
            </select>
          </div>
          <div>
            <label style={s.label}>Gramos</label>
            <input type="number" min="0" value={fu.gramos}
              onChange={e => actualizar(i, 'gramos', Number(e.target.value))} />
          </div>
          <button onClick={() => quitar(i)} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: '#4b5563', paddingTop: '18px',
          }}>
            <X size={16} />
          </button>
        </div>
      ))}
      <button onClick={agregar} style={{
        display: 'flex', alignItems: 'center', gap: '5px',
        fontSize: '12px', color: '#4ade80', background: 'none',
        border: '0.5px dashed #166534', borderRadius: '7px',
        padding: '6px 12px', cursor: 'pointer', marginTop: '4px',
      }}>
        <Plus size={13} /> Agregar filamento
      </button>
    </div>
  )
}