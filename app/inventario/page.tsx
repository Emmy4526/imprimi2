'use client'
import { useFilamentos } from '@/hooks/useFilamentos'
import FilamentoCard from '@/components/inventario/FilamentoCard'
import FilamentoForm from '@/components/inventario/FilamentoForm'
import { Package } from 'lucide-react'

export default function InventarioPage() {
  const { filamentos, cargando, agregarFilamento, eliminarFilamento } = useFilamentos()
  const alertas = filamentos.filter(f => f.pesoRestante < 150).length
  const gramosTotal = filamentos.reduce((s, f) => s + f.pesoRestante, 0)

  const stat = (label: string, val: string, sub: string, danger = false) => (
    <div style={{
      background: '#0f0f17',
      border: `0.5px solid ${danger && alertas > 0 ? '#7f1d1d' : '#1e2030'}`,
      borderRadius: '12px', padding: '16px',
    }}>
      <p style={{ fontSize: '11px', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '8px' }}>{label}</p>
      <p style={{ fontSize: '26px', fontWeight: 500, color: danger && alertas > 0 ? '#f87171' : '#f0fdf4', letterSpacing: '-0.5px' }}>{val}</p>
      <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>{sub}</p>
    </div>
  )

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Package size={20} color="#4ade80" />
          <div>
            <h1 style={{ fontSize: '20px', fontWeight: 500, color: '#f0fdf4', letterSpacing: '-0.4px' }}>Inventario de filamentos</h1>
            <p style={{ fontSize: '13px', color: '#6b7280', marginTop: '2px' }}>
              {filamentos.length} carretes · {gramosTotal.toLocaleString()}g disponibles
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '24px' }}>
        {stat('Carretes en stock', String(filamentos.length), `${new Set(filamentos.map(f => f.tipo)).size} tipos distintos`)}
        {stat('Gramos totales', `${gramosTotal.toLocaleString()}g`, `de ${filamentos.reduce((s, f) => s + f.pesoInicial, 0).toLocaleString()}g iniciales`)}
        {stat('Alertas de stock', String(alertas), 'carretes bajo mínimo', true)}
      </div>

      {/* Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '16px' }}>
        <FilamentoForm onAgregar={agregarFilamento} />
        <div>
          {cargando ? (
            <p style={{ color: '#6b7280', textAlign: 'center', padding: '48px 0' }}>Cargando...</p>
          ) : filamentos.length === 0 ? (
            <div style={{
              border: '0.5px dashed #1e2030', borderRadius: '12px',
              padding: '48px', textAlign: 'center', color: '#6b7280',
            }}>
              <Package size={32} color="#1e2030" style={{ margin: '0 auto 12px' }} />
              <p>No tienes filamentos registrados.</p>
              <p style={{ color: '#4ade80', fontSize: '13px', marginTop: '4px' }}>Agrega tu primer carrete →</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
              {filamentos.map(f => (
                <FilamentoCard key={f.id} filamento={f} onEliminar={eliminarFilamento} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}