'use client'
import GraficaDona from './GraficaDona'

type Props = {
  desglose: { label: string; valor: number; color: string }[]
  margenGanancia: number
  cantidadPiezas: number
  totalCliente: number
  gananciaNeta: number
  subtotalBase: number
  ganancia: number
  nombreProyecto: string
  cliente: string
  onChangeMargen: (v: number) => void
  onChangeCantidad: (v: number) => void
  onChangeNombre: (v: string) => void
  onChangeCliente: (v: string) => void
  onAprobar: () => void
}

export default function ResumenPanel(p: Props) {
  const fmt = (n: number) => `$${n.toFixed(2)}`
  const costoPorPieza = p.subtotalBase
  const precioVentaPieza = p.cantidadPiezas > 0 ? p.totalCliente / p.cantidadPiezas : 0

  return (
    <div style={{
      background: '#0f0f17', border: '0.5px solid #1e2030',
      borderRadius: '12px', padding: '20px',
      position: 'sticky', top: '68px',
    }}>
      <p style={{ fontSize: '13px', fontWeight: 500, color: '#d1fae5', marginBottom: '16px' }}>📊 Resumen</p>

      {/* Info proyecto */}
      <div style={{ marginBottom: '14px' }}>
        <label style={{ fontSize: '11px', color: '#9ca3af', display: 'block', marginBottom: '4px' }}>Proyecto</label>
        <input value={p.nombreProyecto} onChange={e => p.onChangeNombre(e.target.value)}
          placeholder="Nombre del proyecto" style={{ marginBottom: '6px' }} />
        <input value={p.cliente} onChange={e => p.onChangeCliente(e.target.value)} placeholder="Cliente" />
      </div>

      {/* Margen */}
      <div style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
          <label style={{ fontSize: '11px', color: '#9ca3af' }}>Margen de ganancia</label>
          <span style={{ fontSize: '12px', color: '#4ade80', fontWeight: 500 }}>{p.margenGanancia}%</span>
        </div>
        <input type="range" min="0" max="500" value={p.margenGanancia}
          onChange={e => p.onChangeMargen(Number(e.target.value))}
          style={{ width: '100%', accentColor: '#4ade80', background: 'none', border: 'none', padding: 0 }} />
      </div>

      {/* Cantidad */}
      <div style={{ marginBottom: '16px' }}>
        <label style={{ fontSize: '11px', color: '#9ca3af', display: 'block', marginBottom: '4px' }}>Cantidad de piezas</label>
        <input type="number" min="1" value={p.cantidadPiezas}
          onChange={e => p.onChangeCantidad(Number(e.target.value))} />
      </div>

      {/* Desglose de costos */}
      <div style={{ background: '#0a0a0f', borderRadius: '9px', padding: '12px', marginBottom: '12px' }}>
        <p style={{ fontSize: '11px', color: '#6b7280', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Desglose por pieza</p>
        {p.desglose.map((d, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '7px', height: '7px', borderRadius: '2px', background: d.color, flexShrink: 0 }} />
              <span style={{ fontSize: '12px', color: '#9ca3af' }}>{d.label}</span>
            </div>
            <span style={{ fontSize: '12px', color: '#d1d5db' }}>{fmt(d.valor)}</span>
          </div>
        ))}
        <div style={{ borderTop: '0.5px solid #1e2030', marginTop: '8px', paddingTop: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span style={{ fontSize: '12px', color: '#9ca3af' }}>Subtotal costos</span>
            <span style={{ fontSize: '12px', color: '#d1d5db' }}>{fmt(p.subtotalBase)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '12px', color: '#4ade80' }}>+ Ganancia ({p.margenGanancia}%)</span>
            <span style={{ fontSize: '12px', color: '#4ade80' }}>{fmt(p.ganancia)}</span>
          </div>
        </div>
      </div>

      {/* Gráfica */}
      <GraficaDona desglose={p.desglose} />

      {/* Leyenda */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', margin: '8px 0 16px' }}>
        {p.desglose.map((d, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
            <div style={{ width: '6px', height: '6px', borderRadius: '2px', background: d.color }} />
            <span style={{ fontSize: '10px', color: '#6b7280' }}>{d.label}</span>
          </div>
        ))}
      </div>

      {/* Tarjeta: costo por pieza (lo que me cuesta a mí) */}
      <div style={{
        background: '#0a0a0f', border: '0.5px solid #1e2030',
        borderRadius: '10px', padding: '12px', marginBottom: '8px'
      }}>
        <p style={{ fontSize: '11px', color: '#6b7280', marginBottom: '3px' }}>Me cuesta producir (por pieza)</p>
        <p style={{ fontSize: '20px', fontWeight: 500, color: '#f0fdf4', letterSpacing: '-0.4px' }}>
          {fmt(costoPorPieza)}
        </p>
      </div>

      {/* Tarjeta: precio al cliente por pieza */}
      <div style={{
        background: '#0a0a0f', border: '0.5px solid #1e2030',
        borderRadius: '10px', padding: '12px', marginBottom: '8px'
      }}>
        <p style={{ fontSize: '11px', color: '#6b7280', marginBottom: '3px' }}>Precio por pieza al cliente</p>
        <p style={{ fontSize: '20px', fontWeight: 500, color: '#f0fdf4', letterSpacing: '-0.4px' }}>
          {fmt(precioVentaPieza)}
        </p>
      </div>

      {/* Tarjeta: total que paga el cliente */}
      <div style={{
        background: '#0a0a0f', border: '0.5px solid #166534',
        borderRadius: '10px', padding: '14px', marginBottom: '8px'
      }}>
        <p style={{ fontSize: '11px', color: '#6b7280', marginBottom: '3px' }}>Total que paga el cliente</p>
        <p style={{ fontSize: '26px', fontWeight: 500, color: '#f0fdf4', letterSpacing: '-0.5px' }}>
          {fmt(p.totalCliente)}
        </p>
        {p.cantidadPiezas > 1 && (
          <p style={{ fontSize: '11px', color: '#6b7280', marginTop: '2px' }}>
            {fmt(precioVentaPieza)} × {p.cantidadPiezas} piezas
          </p>
        )}
      </div>

      {/* Tarjeta: lo que gano yo */}
      <div style={{
        background: '#052e16', border: '0.5px solid #4ade80',
        borderRadius: '10px', padding: '14px', marginBottom: '16px'
      }}>
        <p style={{ fontSize: '11px', color: '#6b7280', marginBottom: '3px' }}>Lo que gano yo (neto)</p>
        <p style={{ fontSize: '26px', fontWeight: 500, color: '#4ade80', letterSpacing: '-0.5px' }}>
          {fmt(p.gananciaNeta)}
        </p>
        {p.cantidadPiezas > 1 && (
          <p style={{ fontSize: '11px', color: '#6b7280', marginTop: '2px' }}>
            {fmt(p.gananciaNeta / p.cantidadPiezas)} × {p.cantidadPiezas} piezas
          </p>
        )}
      </div>

      {/* Botón aprobar */}
      <button onClick={p.onAprobar} style={{
        width: '100%', background: '#166534',
        border: '0.5px solid #4ade80', color: '#bbf7d0',
        borderRadius: '9px', padding: '11px',
        fontSize: '13px', fontWeight: 500, cursor: 'pointer',
      }}>
        ✓ Aprobar cotización
      </button>
    </div>
  )
}