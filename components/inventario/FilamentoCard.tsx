'use client'
import { Trash2, AlertTriangle } from 'lucide-react'
import type { Filamento } from '@/hooks/useFilamentos'

const BADGES: Record<string, { bg: string; color: string; border: string }> = {
  PLA:   { bg: '#052e16', color: '#4ade80', border: '#166534' },
  PETG:  { bg: '#1e3a5f', color: '#60a5fa', border: '#1d4ed8' },
  TPU:   { bg: '#2d1b69', color: '#a78bfa', border: '#5b21b6' },
  ABS:   { bg: '#431407', color: '#fb923c', border: '#9a3412' },
  ASA:   { bg: '#1e1b4b', color: '#818cf8', border: '#3730a3' },
}

export default function FilamentoCard({
  filamento, onEliminar
}: {
  filamento: Filamento
  onEliminar: (id: string) => void
}) {
  const { id, marca, color, tipo, costoTotal, pesoInicial, pesoRestante } = filamento
  const pct = Math.round((pesoRestante / pesoInicial) * 100)
  const bajo = pesoRestante < 150
  const badge = BADGES[tipo] ?? { bg: '#1e2030', color: '#9ca3af', border: '#2a2d45' }

  const barColor = bajo ? '#f87171' : pct < 40 ? '#fb923c' : '#4ade80'

  return (
    <div style={{
      background: '#0f0f17',
      border: `0.5px solid ${bajo ? '#7f1d1d' : '#1e2030'}`,
      borderRadius: '12px',
      padding: '16px',
      transition: 'border-color 0.2s',
    }}>
      {/* Top row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
        <div>
          <p style={{ fontSize: '14px', fontWeight: 500, color: '#f0fdf4', marginBottom: '2px' }}>{marca}</p>
          <p style={{ fontSize: '12px', color: '#9ca3af' }}>{color}</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{
            fontSize: '10px', fontWeight: 500,
            padding: '3px 8px', borderRadius: '20px',
            background: badge.bg, color: badge.color,
            border: `0.5px solid ${badge.border}`,
          }}>{tipo}</span>
          <button onClick={() => onEliminar(id)} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: '#4b5563', padding: '2px',
          }}
            onMouseEnter={e => (e.currentTarget.style.color = '#f87171')}
            onMouseLeave={e => (e.currentTarget.style.color = '#4b5563')}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Progress */}
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#9ca3af', marginBottom: '5px' }}>
        <span>{pesoRestante}g restantes</span>
        <span>{pct}%</span>
      </div>
      <div style={{ height: '5px', background: '#1e2030', borderRadius: '99px', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: barColor, borderRadius: '99px', transition: 'width 0.4s' }} />
      </div>

      {/* Alert */}
      {bajo && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '10px', fontSize: '11px', color: '#f87171' }}>
          <AlertTriangle size={12} />
          Menos de 150g — considera reordenar
        </div>
      )}

      {/* Footer */}
      <div style={{
        display: 'flex', justifyContent: 'space-between',
        fontSize: '11px', color: '#6b7280',
        marginTop: '12px', paddingTop: '10px',
        borderTop: '0.5px solid #1e2030',
      }}>
        <span>Carrete: <span style={{ color: '#9ca3af' }}>${costoTotal}</span></span>
        <span>${(costoTotal / pesoInicial).toFixed(2)}/g</span>
      </div>
    </div>
  )
}