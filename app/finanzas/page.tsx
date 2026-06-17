'use client'
import { useState, useMemo } from 'react'
import { useFinanzas } from '@/hooks/useFinanzas'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { BarChart2, TrendingUp, TrendingDown, Wallet, Package, Plus, Trophy, Receipt } from 'lucide-react'

const CATEGORIAS = ['Filamento', 'Refacción', 'Herramienta', 'Papelería', 'Empaque', 'Servicios', 'Otro']
const PERIODOS = [
  { label: '7d',  dias: 7 },
  { label: '30d', dias: 30 },
  { label: '3m',  dias: 90 },
  { label: 'Todo', dias: 9999 },
]

function fmt(n: number) { return `$${n.toFixed(2)}` }

function fechaLegible(ts: { seconds: number } | undefined) {
  if (!ts) return '—'
  return new Date(ts.seconds * 1000).toLocaleDateString('es-MX', {
    day: '2-digit', month: 'short',
  })
}

function estaEnPeriodo(ts: { seconds: number } | undefined, dias: number) {
  if (!ts) return false
  if (dias === 9999) return true
  const limite = Date.now() - dias * 24 * 60 * 60 * 1000
  return ts.seconds * 1000 >= limite
}

function estaEnMesAnterior(ts: { seconds: number } | undefined) {
  if (!ts) return false
  const ahora = new Date()
  const d = new Date(ts.seconds * 1000)
  const mesAnterior = new Date(ahora.getFullYear(), ahora.getMonth() - 1, 1)
  const finMesAnterior = new Date(ahora.getFullYear(), ahora.getMonth(), 0)
  return d >= mesAnterior && d <= finMesAnterior
}

function datosGrafica(
  ingresos: { montoBruto: number; fecha: { seconds: number } }[],
  egresos: { monto: number; fecha: { seconds: number } }[]
) {
  const meses: Record<string, { mes: string; ingresos: number; egresos: number }> = {}
  const etiqueta = (ts: { seconds: number }) =>
    new Date(ts.seconds * 1000).toLocaleDateString('es-MX', { month: 'short', year: '2-digit' })

  ingresos.forEach(i => {
    if (!i.fecha) return
    const k = etiqueta(i.fecha)
    if (!meses[k]) meses[k] = { mes: k, ingresos: 0, egresos: 0 }
    meses[k].ingresos += i.montoBruto
  })
  egresos.forEach(e => {
    if (!e.fecha) return
    const k = etiqueta(e.fecha)
    if (!meses[k]) meses[k] = { mes: k, ingresos: 0, egresos: 0 }
    meses[k].egresos += e.monto
  })

  return Object.values(meses).slice(-6)
}

function DeltaBadge({ actual, anterior }: { actual: number; anterior: number }) {
  if (anterior === 0) return null
  const pct = ((actual - anterior) / anterior) * 100
  const sube = pct >= 0
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '11px', color: sube ? '#4ade80' : '#f87171', marginTop: '3px' }}>
      {sube ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
      {sube ? '+' : ''}{pct.toFixed(1)}% vs mes anterior
    </div>
  )
}
  
export default function FinanzasPage() {
  const { ingresos, egresos, cargando, agregarEgreso } = useFinanzas()
  const [periodo, setPeriodo] = useState(30)
  const [form, setForm] = useState({ categoria: 'Filamento', concepto: '', monto: 0 })
  const [guardando, setGuardando] = useState(false)

  // Filtrar por período seleccionado
  const ingresosFiltrados = useMemo(
    () => ingresos.filter(i => estaEnPeriodo(i.fecha, periodo)),
    [ingresos, periodo]
  )
  const egresosFiltrados = useMemo(
    () => egresos.filter(e => estaEnPeriodo(e.fecha, periodo)),
    [egresos, periodo]
  )

  // Métricas actuales
  const totalIngresos  = ingresosFiltrados.reduce((s, i) => s + i.montoBruto, 0)
  const totalGanancia  = ingresosFiltrados.reduce((s, i) => s + i.gananciaNeta, 0)
  const totalEgresos   = egresosFiltrados.reduce((s, e) => s + e.monto, 0)
  const balance        = totalGanancia - totalEgresos
  const ticketPromedio = ingresosFiltrados.length > 0 ? totalIngresos / ingresosFiltrados.length : 0

  // Métricas mes anterior (para deltas)
  const ingresosMesAnt = ingresos.filter(i => estaEnMesAnterior(i.fecha))
  const egresosMesAnt  = egresos.filter(e => estaEnMesAnterior(e.fecha))
  const totalIngAnt    = ingresosMesAnt.reduce((s, i) => s + i.montoBruto, 0)
  const totalGanAnt    = ingresosMesAnt.reduce((s, i) => s + i.gananciaNeta, 0)
  const totalEgAnt     = egresosMesAnt.reduce((s, e) => s + e.monto, 0)

  function delta(actual: number, anterior: number) {
    if (anterior === 0) return null
    const pct = ((actual - anterior) / anterior) * 100
    return pct
  }

  // Proyectos más rentables
  const topProyectos = useMemo(() => {
    const mapa: Record<string, number> = {}
    ingresosFiltrados.forEach(i => {
      const key = i.concepto || 'Sin nombre'
      mapa[key] = (mapa[key] ?? 0) + i.gananciaNeta
    })
    return Object.entries(mapa)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
  }, [ingresosFiltrados])

  const maxRentable = topProyectos[0]?.[1] ?? 1

  const grafica = datosGrafica(ingresos, egresos)

  async function submitEgreso(e: React.FormEvent) {
    e.preventDefault()
    if (!form.concepto || form.monto <= 0) return
    setGuardando(true)
    await agregarEgreso(form)
    setForm({ categoria: 'Filamento', concepto: '', monto: 0 })
    setGuardando(false)
  }

  // Estilos reutilizables
  const card: React.CSSProperties = {
    background: '#0f0f17', border: '0.5px solid #1e2030',
    borderRadius: '12px', padding: '16px',
  }
  const label: React.CSSProperties = {
    fontSize: '11px', color: '#9ca3af',
    display: 'block', marginBottom: '4px',
  }

  
  

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <BarChart2 size={20} color="#4ade80" />
          <div>
            <h1 style={{ fontSize: '20px', fontWeight: 500, color: '#f0fdf4', letterSpacing: '-0.4px' }}>Dashboard financiero</h1>
            <p style={{ fontSize: '13px', color: '#6b7280', marginTop: '2px' }}>Resumen de tu negocio Imprimi2</p>
          </div>
        </div>

        {/* Selector de período */}
        <div style={{ display: 'flex', gap: '6px' }}>
          {PERIODOS.map(p => (
            <button key={p.dias} onClick={() => setPeriodo(p.dias)} style={{
              background: periodo === p.dias ? '#052e16' : '#0f0f17',
              border: `0.5px solid ${periodo === p.dias ? '#4ade80' : '#1e2030'}`,
              color: periodo === p.dias ? '#4ade80' : '#6b7280',
              borderRadius: '7px', padding: '5px 12px',
              fontSize: '12px', cursor: 'pointer', transition: 'all 0.15s',
            }}>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '16px' }}>
        {/* Ingresos brutos */}
        <div style={card}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
            <TrendingUp size={13} color="#4ade80" />
            <p style={{ fontSize: '10px', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.8px' }}>Ingresos brutos</p>
          </div>
          <p style={{ fontSize: '22px', fontWeight: 500, color: '#f0fdf4', letterSpacing: '-0.5px' }}>{fmt(totalIngresos)}</p>
          <DeltaBadge actual={totalIngresos} anterior={totalIngAnt} />
        </div>

        {/* Ganancia neta */}
        <div style={card}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
            <Wallet size={13} color="#60a5fa" />
            <p style={{ fontSize: '10px', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.8px' }}>Ganancia neta</p>
          </div>
          <p style={{ fontSize: '22px', fontWeight: 500, color: '#4ade80', letterSpacing: '-0.5px' }}>{fmt(totalGanancia)}</p>
          <DeltaBadge actual={totalGanancia} anterior={totalGanAnt} />
        </div>

        {/* Egresos */}
        <div style={card}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
            <TrendingDown size={13} color="#f87171" />
            <p style={{ fontSize: '10px', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.8px' }}>Egresos</p>
          </div>
          <p style={{ fontSize: '22px', fontWeight: 500, color: '#f87171', letterSpacing: '-0.5px' }}>{fmt(totalEgresos)}</p>
          <DeltaBadge actual={totalEgresos} anterior={totalEgAnt} />
        </div>

        {/* Piezas vendidas */}
        <div style={card}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
            <Package size={13} color="#a78bfa" />
            <p style={{ fontSize: '10px', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.8px' }}>Piezas vendidas</p>
          </div>
          <p style={{ fontSize: '22px', fontWeight: 500, color: '#f0fdf4', letterSpacing: '-0.5px' }}>{ingresosFiltrados.length}</p>
          <p style={{ fontSize: '11px', color: '#6b7280', marginTop: '3px' }}>
            ticket promedio {fmt(ticketPromedio)}
          </p>
        </div>
      </div>

      {/* Gráfica + top proyectos */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>

        {/* Gráfica de barras */}
        <div style={card}>
          <p style={{ fontSize: '12px', fontWeight: 500, color: '#d1fae5', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <BarChart2 size={14} color="#4ade80" /> Ingresos vs egresos — últimos 6 meses
          </p>
          {grafica.length === 0 ? (
            <p style={{ fontSize: '12px', color: '#6b7280', textAlign: 'center', padding: '32px 0' }}>
              Aún no hay datos suficientes
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={grafica} barGap={3}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2030" vertical={false} />
                <XAxis dataKey="mes" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} />
                <Tooltip
                  contentStyle={{ background: '#0f0f17', border: '0.5px solid #1e2030', borderRadius: '8px', fontSize: '12px' }}
                  formatter={(v: unknown) => [`$${Number(v).toFixed(2)}`, '']}
                />
                <Bar dataKey="ingresos" name="Ingresos" fill="#4ade80" radius={[4, 4, 0, 0]} />
                <Bar dataKey="egresos"  name="Egresos"  fill="#f87171" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
          <div style={{ display: 'flex', gap: '14px', marginTop: '10px' }}>
            {[['#4ade80', 'Ingresos'], ['#f87171', 'Egresos']].map(([color, nombre]) => (
              <div key={nombre} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '2px', background: color }} />
                <span style={{ fontSize: '11px', color: '#6b7280' }}>{nombre}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Proyectos más rentables */}
        <div style={card}>
          <p style={{ fontSize: '12px', fontWeight: 500, color: '#d1fae5', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Trophy size={14} color="#fbbf24" /> Proyectos más rentables
          </p>
          {topProyectos.length === 0 ? (
            <p style={{ fontSize: '12px', color: '#6b7280', textAlign: 'center', padding: '32px 0' }}>
              Aprueba cotizaciones para ver aquí tus proyectos
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {topProyectos.map(([nombre, ganancia]) => (
                <div key={nombre} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '12px', color: '#d1d5db', flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {nombre}
                  </span>
                  <div style={{ flex: 2, height: '5px', background: '#1e2030', borderRadius: '99px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${(ganancia / maxRentable) * 100}%`, background: '#4ade80', borderRadius: '99px' }} />
                  </div>
                  <span style={{ fontSize: '12px', color: '#4ade80', minWidth: '52px', textAlign: 'right' }}>
                    {fmt(ganancia)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Tablas + formulario */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 260px', gap: '12px', alignItems: 'start' }}>

        {/* Últimas ventas */}
        <div style={{ ...card, padding: 0, overflow: 'hidden' }}>
          <p style={{ fontSize: '12px', fontWeight: 500, color: '#d1fae5', padding: '14px 16px', borderBottom: '0.5px solid #1e2030', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Receipt size={14} color="#4ade80" /> Últimas ventas
          </p>
          {ingresosFiltrados.length === 0 ? (
            <p style={{ fontSize: '12px', color: '#6b7280', textAlign: 'center', padding: '28px' }}>
              Sin ventas en este período
            </p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
              <thead>
                <tr style={{ borderBottom: '0.5px solid #1e2030' }}>
                  {['Proyecto', 'Cliente', 'Ganancia', 'Fecha'].map(h => (
                    <th key={h} style={{ padding: '8px 14px', textAlign: 'left', fontSize: '10px', color: '#6b7280', fontWeight: 400, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ingresosFiltrados.slice(0, 8).map(i => (
                  <tr key={i.id} style={{ borderBottom: '0.5px solid #1e2030' }}
                    onMouseEnter={e => (e.currentTarget.style.background = '#13131e')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                    <td style={{ padding: '10px 14px', color: '#f0fdf4' }}>{i.concepto || '—'}</td>
                    <td style={{ padding: '10px 14px', color: '#9ca3af' }}>{i.cliente || '—'}</td>
                    <td style={{ padding: '10px 14px', color: '#4ade80', fontWeight: 500 }}>{fmt(i.gananciaNeta)}</td>
                    <td style={{ padding: '10px 14px', color: '#6b7280' }}>{fechaLegible(i.fecha)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Últimos gastos */}
        <div style={{ ...card, padding: 0, overflow: 'hidden' }}>
          <p style={{ fontSize: '12px', fontWeight: 500, color: '#d1fae5', padding: '14px 16px', borderBottom: '0.5px solid #1e2030', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <TrendingDown size={14} color="#f87171" /> Últimos gastos
          </p>
          {egresosFiltrados.length === 0 ? (
            <p style={{ fontSize: '12px', color: '#6b7280', textAlign: 'center', padding: '28px' }}>
              Sin gastos en este período
            </p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
              <thead>
                <tr style={{ borderBottom: '0.5px solid #1e2030' }}>
                  {['Concepto', 'Categoría', 'Monto'].map(h => (
                    <th key={h} style={{ padding: '8px 14px', textAlign: 'left', fontSize: '10px', color: '#6b7280', fontWeight: 400, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {egresosFiltrados.slice(0, 8).map(e => (
                  <tr key={e.id} style={{ borderBottom: '0.5px solid #1e2030' }}
                    onMouseEnter={ev => (ev.currentTarget.style.background = '#13131e')}
                    onMouseLeave={ev => (ev.currentTarget.style.background = 'transparent')}>
                    <td style={{ padding: '10px 14px', color: '#f0fdf4' }}>{e.concepto}</td>
                    <td style={{ padding: '10px 14px' }}>
                      <span style={{ fontSize: '10px', padding: '2px 7px', borderRadius: '20px', background: '#1e2030', color: '#9ca3af' }}>
                        {e.categoria}
                      </span>
                    </td>
                    <td style={{ padding: '10px 14px', color: '#f87171', fontWeight: 500 }}>-{fmt(e.monto)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Formulario egreso */}
        <form onSubmit={submitEgreso} style={card}>
          <p style={{ fontSize: '12px', fontWeight: 500, color: '#d1fae5', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Plus size={13} color="#4ade80" /> Registrar gasto
          </p>
          <div style={{ marginBottom: '10px' }}>
            <label style={label}>Categoría</label>
            <select value={form.categoria} onChange={e => setForm(p => ({ ...p, categoria: e.target.value }))}>
              {CATEGORIAS.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div style={{ marginBottom: '10px' }}>
            <label style={label}>Concepto</label>
            <input value={form.concepto} onChange={e => setForm(p => ({ ...p, concepto: e.target.value }))}
              placeholder="Ej: Carrete PLA negro" required />
          </div>
          <div style={{ marginBottom: '14px' }}>
            <label style={label}>Monto ($)</label>
            <input type="number" min="0.01" step="0.01" value={form.monto || ''}
              onChange={e => setForm(p => ({ ...p, monto: Number(e.target.value) }))} required />
          </div>

          {/* Balance rápido */}
          <div style={{ background: '#0a0a0f', borderRadius: '8px', padding: '10px', marginBottom: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span style={{ fontSize: '11px', color: '#6b7280' }}>Ganancia neta</span>
              <span style={{ fontSize: '11px', color: '#4ade80' }}>{fmt(totalGanancia)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ fontSize: '11px', color: '#6b7280' }}>Egresos</span>
              <span style={{ fontSize: '11px', color: '#f87171' }}>-{fmt(totalEgresos)}</span>
            </div>
            <div style={{ borderTop: '0.5px solid #1e2030', paddingTop: '6px', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '12px', color: '#9ca3af', fontWeight: 500 }}>Balance</span>
              <span style={{ fontSize: '12px', fontWeight: 500, color: balance >= 0 ? '#4ade80' : '#f87171' }}>{fmt(balance)}</span>
            </div>
          </div>

          <button type="submit" disabled={guardando} style={{
            width: '100%', background: guardando ? '#1a1a1a' : '#7f1d1d',
            border: '0.5px solid #f87171', color: '#fca5a5',
            borderRadius: '8px', padding: '9px',
            fontSize: '12px', fontWeight: 500, cursor: 'pointer',
          }}>
            {guardando ? 'Guardando...' : 'Registrar egreso'}
          </button>
        </form>
      </div>
    </div>
  )
}