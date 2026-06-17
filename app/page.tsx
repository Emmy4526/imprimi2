'use client'
import { useFilamentos } from '@/hooks/useFilamentos'
import { useCotizacion } from '@/hooks/useCotizacion'
import MaterialCard from '@/components/calculadora/MaterialCard'
import ManoObraCard from '@/components/calculadora/ManoObraCard'
import ResumenPanel from '@/components/calculadora/ResumenPanel'
import { addDoc, collection, serverTimestamp, updateDoc, doc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { Calculator } from 'lucide-react'

const PLATAFORMAS = [
  { value: 'directo',       label: 'Venta directa (0%)' },
  { value: 'mercadolibre',  label: 'Mercado Libre (13%)' },
  { value: 'etsy',          label: 'Etsy (10%)' },
  { value: 'amazon',        label: 'Amazon (15%)' },
]

export default function CalculadoraPage() {
  const { filamentos } = useFilamentos()
  const calc = useCotizacion()
  const { c, set } = calc

  const s = {
    card: { background: '#0f0f17', border: '0.5px solid #1e2030', borderRadius: '12px', padding: '18px', marginBottom: '12px' } as React.CSSProperties,
    title: { fontSize: '13px', fontWeight: 500, color: '#d1fae5', marginBottom: '14px' } as React.CSSProperties,
    label: { fontSize: '11px', color: '#9ca3af', display: 'block', marginBottom: '4px' } as React.CSSProperties,
    grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' } as React.CSSProperties,
    grid3: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '10px' } as React.CSSProperties,
  }

  async function aprobarCotizacion() {
    if (!c.nombreProyecto) { alert('Agrega un nombre de proyecto'); return }

    // 1. Guardar cotización
    const ref = await addDoc(collection(db, 'cotizaciones'), {
      ...c,
      totalCliente: calc.totalCliente,
      gananciaNeta: calc.gananciaNeta,
      estado: 'aprobada',
      aprobadoEn: serverTimestamp(),
    })

    // 2. Descontar filamentos del inventario
    for (const fu of c.filamentosUsados) {
      const fil = filamentos.find(f => f.id === fu.filamentoId)
      if (fil) {
        await updateDoc(doc(db, 'filamentos', fu.filamentoId), {
          pesoRestante: Math.max(0, fil.pesoRestante - fu.gramos),
        })
      }
    }

    // 3. Registrar ingreso en finanzas
    await addDoc(collection(db, 'ingresos'), {
      cotizacionId: ref.id,
      concepto: c.nombreProyecto,
      cliente: c.cliente,
      montoBruto: calc.totalCliente,
      gananciaNeta: calc.gananciaNeta,
      fecha: serverTimestamp(),
    })

    alert(`✅ Cotización aprobada. Se descontaron ${c.filamentosUsados.reduce((s, f) => s + f.gramos, 0)}g del inventario.`)
  }

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
        <Calculator size={20} color="#4ade80" />
        <div>
          <h1 style={{ fontSize: '20px', fontWeight: 500, color: '#f0fdf4', letterSpacing: '-0.4px' }}>Calculadora de costos</h1>
          <p style={{ fontSize: '13px', color: '#6b7280', marginTop: '2px' }}>Calcula el precio justo para tus impresiones</p>
        </div>
      </div>

      {/* Layout: formularios | panel resumen */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '16px', alignItems: 'start' }}>

        {/* Columna izquierda */}
        <div>
          <MaterialCard
            filamentosDisponibles={filamentos}
            filamentosUsados={c.filamentosUsados}
            onChange={v => set('filamentosUsados', v)}
          />

          {/* Diseño */}
          <div style={s.card}>
            <p style={s.title}>✏️ Diseño</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
              <button onClick={() => set('cobrarDiseno', !c.cobrarDiseno)} style={{
                width: '36px', height: '20px', borderRadius: '10px',
                background: c.cobrarDiseno ? '#166534' : '#1e2030',
                border: `0.5px solid ${c.cobrarDiseno ? '#4ade80' : '#2a2d45'}`,
                cursor: 'pointer', position: 'relative', transition: 'all 0.2s',
              }}>
                <div style={{
                  width: '14px', height: '14px', borderRadius: '50%',
                  background: c.cobrarDiseno ? '#4ade80' : '#4b5563',
                  position: 'absolute', top: '2px',
                  left: c.cobrarDiseno ? '19px' : '3px',
                  transition: 'left 0.2s',
                }} />
              </button>
              <span style={{ fontSize: '13px', color: '#d1d5db' }}>Cobrar costo de diseño</span>
            </div>
            {c.cobrarDiseno && (
              <div>
                <label style={s.label}>Costo de diseño ($)</label>
                <input type="number" value={c.costoDiseno} onChange={e => set('costoDiseno', Number(e.target.value))} />
              </div>
            )}
          </div>

          <ManoObraCard
            tarifaHora={c.tarifaHora}
            minutosPostProcesado={c.minutosPostProcesado}
            minutosEmpaque={c.minutosEmpaque}
            minutosAtencion={c.minutosAtencion}
            trabajadoresExtra={c.trabajadoresExtra}
            onChange={(k, v) => set(k as keyof typeof c, v as never)}
          />

          {/* Electricidad */}
          <div style={s.card}>
            <p style={s.title}>⚡ Electricidad</p>
            <div style={s.grid3}>
              <div>
                <label style={s.label}>Horas de impresión</label>
                <input type="number" value={c.horasImpresion} onChange={e => set('horasImpresion', Number(e.target.value))} />
              </div>
              <div>
                <label style={s.label}>Tarifa eléctrica ($/kWh)</label>
                <input type="number" step="0.01" value={c.tarifaKwh} onChange={e => set('tarifaKwh', Number(e.target.value))} />
              </div>
              <div>
                <label style={s.label}>Potencia impresora (W)</label>
                <input type="number" value={c.potenciaW} onChange={e => set('potenciaW', Number(e.target.value))} />
              </div>
            </div>
          </div>

          {/* Depreciación */}
          <div style={s.card}>
            <p style={s.title}>🖨 Depreciación de impresora</p>
            <div style={s.grid2}>
              <div>
                <label style={s.label}>Costo de la impresora ($)</label>
                <input type="number" value={c.costoImpresora} onChange={e => set('costoImpresora', Number(e.target.value))} />
              </div>
              <div>
                <label style={s.label}>Vida útil estimada (hrs)</label>
                <input type="number" value={c.vidaUtilHrs} onChange={e => set('vidaUtilHrs', Number(e.target.value))} />
              </div>
            </div>
          </div>

          {/* Gastos fijos */}
          <div style={s.card}>
            <p style={s.title}>🏠 Gastos fijos mensuales</p>
            <div style={s.grid2}>
              <div>
                <label style={s.label}>Gastos mensuales ($)</label>
                <input type="number" value={c.gastosMensuales} onChange={e => set('gastosMensuales', Number(e.target.value))} />
              </div>
              <div>
                <label style={s.label}>Piezas estimadas al mes</label>
                <input type="number" value={c.piezasMes} onChange={e => set('piezasMes', Number(e.target.value))} />
              </div>
            </div>
          </div>

          {/* Envío */}
          <div style={s.card}>
            <p style={s.title}>📦 Envío y empaque</p>
            <div style={s.grid2}>
              <div>
                <label style={s.label}>Costo de empaque ($)</label>
                <input type="number" value={c.costoEmpaque} onChange={e => set('costoEmpaque', Number(e.target.value))} />
              </div>
              <div>
                <label style={s.label}>Costo de envío ($)</label>
                <input type="number" value={c.costoEnvio} onChange={e => set('costoEnvio', Number(e.target.value))} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
              {(['cliente', 'negocio'] as const).map(op => (
                <button key={op} onClick={() => set('envioACargoDe', op)} style={{
                  padding: '6px 12px', borderRadius: '7px', fontSize: '12px', cursor: 'pointer',
                  background: c.envioACargoDe === op ? '#166534' : '#0a0a0f',
                  border: `0.5px solid ${c.envioACargoDe === op ? '#4ade80' : '#1e2030'}`,
                  color: c.envioACargoDe === op ? '#bbf7d0' : '#6b7280',
                }}>
                  Lo paga el {op}
                </button>
              ))}
            </div>
          </div>

          {/* Otros costos */}
          <div style={s.card}>
            <p style={s.title}>🔩 Otros costos</p>
            {c.otrosCostos.map((o, i) => (
              <div key={o.id} style={{ display: 'grid', gridTemplateColumns: '1fr 120px 28px', gap: '8px', alignItems: 'end', marginBottom: '8px' }}>
                <div>
                  <label style={s.label}>Concepto</label>
                  <input value={o.concepto} onChange={e => {
                    const copia = [...c.otrosCostos]
                    copia[i] = { ...copia[i], concepto: e.target.value }
                    set('otrosCostos', copia)
                  }} placeholder="Tornillos, insertos..." />
                </div>
                <div>
                  <label style={s.label}>Monto ($)</label>
                  <input type="number" value={o.monto} onChange={e => {
                    const copia = [...c.otrosCostos]
                    copia[i] = { ...copia[i], monto: Number(e.target.value) }
                    set('otrosCostos', copia)
                  }} />
                </div>
                <button onClick={() => set('otrosCostos', c.otrosCostos.filter((_, idx) => idx !== i))}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4b5563', paddingTop: '18px' }}>
                  ✕
                </button>
              </div>
            ))}
            <button onClick={() => set('otrosCostos', [...c.otrosCostos, { id: Date.now().toString(), concepto: '', monto: 0 }])}
              style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: '#e879f9', background: 'none', border: '0.5px dashed #6b21a8', borderRadius: '7px', padding: '6px 12px', cursor: 'pointer' }}>
              + Agregar costo extra
            </button>
          </div>

          {/* Impuestos y plataforma */}
          <div style={s.card}>
            <p style={s.title}>💳 Impuestos y plataforma</p>
            <div style={s.grid2}>
              <div>
                <label style={s.label}>Impuesto (%)</label>
                <input type="number" value={c.porcentajeImpuesto} onChange={e => set('porcentajeImpuesto', Number(e.target.value))} />
              </div>
              <div>
                <label style={s.label}>Plataforma de venta</label>
                <select value={c.plataforma} onChange={e => set('plataforma', e.target.value as never)}>
                  {PLATAFORMAS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Panel resumen */}
        <ResumenPanel
          desglose={calc.desglose}
          margenGanancia={c.margenGanancia}
          cantidadPiezas={c.cantidadPiezas}
          totalCliente={calc.totalCliente}
          gananciaNeta={calc.gananciaNeta}
          subtotalBase={calc.subtotalBase}
          ganancia={calc.ganancia}
          nombreProyecto={c.nombreProyecto}
          cliente={c.cliente}
          onChangeMargen={v => set('margenGanancia', v)}
          onChangeCantidad={v => set('cantidadPiezas', v)}
          onChangeNombre={v => set('nombreProyecto', v)}
          onChangeCliente={v => set('cliente', v)}
          onAprobar={aprobarCotizacion}
        />
      </div>
    </div>
  )
}