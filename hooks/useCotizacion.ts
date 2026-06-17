// hooks/useCotizacion.ts
'use client'
import { useState } from 'react'

export type FilamentoUsado = {
  filamentoId: string
  nombre: string
  gramos: number
  costoPorGramo: number
}

export type Trabajador = {
  id: string
  tarifa: number
  minutos: number
}

export type OtroCosto = {
  id: string
  concepto: string
  monto: number
}

export type Cotizacion = {
  // Info general
  nombreProyecto: string
  cliente: string

  // Material
  filamentosUsados: FilamentoUsado[]

  // Diseño
  cobrarDiseno: boolean
  costoDiseno: number

  // Mano de obra
  tarifaHora: number
  minutosPostProcesado: number
  minutosEmpaque: number
  minutosAtencion: number
  trabajadoresExtra: Trabajador[]

  // Electricidad
  horasImpresion: number
  tarifaKwh: number
  potenciaW: number

  // Depreciación
  costoImpresora: number
  vidaUtilHrs: number

  // Gastos fijos
  gastosMensuales: number
  piezasMes: number

  // Envío
  costoEmpaque: number
  costoEnvio: number
  envioACargoDe: 'cliente' | 'negocio'

  // Otros costos
  otrosCostos: OtroCosto[]

  // Impuestos y plataforma
  porcentajeImpuesto: number
  plataforma: 'directo' | 'mercadolibre' | 'etsy' | 'amazon'

  // Panel resumen
  margenGanancia: number
  cantidadPiezas: number
}

const INICIAL: Cotizacion = {
  nombreProyecto: '',
  cliente: '',
  filamentosUsados: [],
  cobrarDiseno: false,
  costoDiseno: 0,
  tarifaHora: 150,
  minutosPostProcesado: 15,
  minutosEmpaque: 10,
  minutosAtencion: 5,
  trabajadoresExtra: [],
  horasImpresion: 3,
  tarifaKwh: 1.5,
  potenciaW: 200,
  costoImpresora: 8000,
  vidaUtilHrs: 2000,
  gastosMensuales: 2000,
  piezasMes: 30,
  costoEmpaque: 20,
  costoEnvio: 0,
  envioACargoDe: 'cliente',
  otrosCostos: [],
  porcentajeImpuesto: 16,
  plataforma: 'directo',
  margenGanancia: 100,
  cantidadPiezas: 1,
}

const COMISIONES: Record<string, number> = {
  directo: 0,
  mercadolibre: 13,
  etsy: 10,
  amazon: 15,
}

export function useCotizacion() {
  const [c, setC] = useState<Cotizacion>(INICIAL)

  function set<K extends keyof Cotizacion>(key: K, value: Cotizacion[K]) {
    setC(prev => ({ ...prev, [key]: value }))
  }

  // ── Cálculos ──────────────────────────────────────────────

  const costoMaterial = c.filamentosUsados.reduce(
    (sum, f) => sum + f.gramos * f.costoPorGramo, 0)

  const costoDiseno = c.cobrarDiseno ? c.costoDiseno : 0

  const minutosTotalesPropios = c.minutosPostProcesado + c.minutosEmpaque + c.minutosAtencion
  const costoManoObraPropia = (c.tarifaHora / 60) * minutosTotalesPropios
  const costoTrabajadoresExtra = c.trabajadoresExtra.reduce(
    (sum, t) => sum + (t.tarifa / 60) * t.minutos, 0)
  const costoManoObra = costoManoObraPropia + costoTrabajadoresExtra

  const costoElectricidad = (c.potenciaW / 1000) * c.horasImpresion * c.tarifaKwh

  const costoDepreciacion = c.vidaUtilHrs > 0
    ? (c.costoImpresora / c.vidaUtilHrs) * c.horasImpresion : 0

  const costoFijos = c.piezasMes > 0 ? c.gastosMensuales / c.piezasMes : 0

  const costoEnvioNegocio = c.envioACargoDe === 'negocio' ? c.costoEnvio : 0
  const costoEmpaqueTotal = c.costoEmpaque + costoEnvioNegocio

  const costoOtros = c.otrosCostos.reduce((sum, o) => sum + o.monto, 0)

  const comision = COMISIONES[c.plataforma] ?? 0

  const subtotalBase =
    costoMaterial + costoDiseno + costoManoObra +
    costoElectricidad + costoDepreciacion + costoFijos +
    costoEmpaqueTotal + costoOtros

  const ganancia = subtotalBase * (c.margenGanancia / 100)
  const subtotalConMargen = subtotalBase + ganancia

  const costoComision = subtotalConMargen * (comision / 100)
  const costoImpuesto = subtotalConMargen * (c.porcentajeImpuesto / 100)

  const totalPorPieza = subtotalConMargen + costoComision + costoImpuesto
  const totalCliente = totalPorPieza * c.cantidadPiezas

  const envioClienteRef = c.envioACargoDe === 'cliente' ? c.costoEnvio : 0
  const totalConEnvioCliente = totalCliente + (envioClienteRef * c.cantidadPiezas)

  const gananciaNeta = (ganancia - costoComision) * c.cantidadPiezas

  const desglose = [
    { label: 'Material', valor: costoMaterial, color: '#4ade80' },
    { label: 'Diseño', valor: costoDiseno, color: '#34d399' },
    { label: 'Mano de obra', valor: costoManoObra, color: '#60a5fa' },
    { label: 'Electricidad', valor: costoElectricidad, color: '#fbbf24' },
    { label: 'Depreciación', valor: costoDepreciacion, color: '#a78bfa' },
    { label: 'Gastos fijos', valor: costoFijos, color: '#f87171' },
    { label: 'Empaque/Envío', valor: costoEmpaqueTotal, color: '#fb923c' },
    { label: 'Otros', valor: costoOtros, color: '#e879f9' },
    { label: 'Comisión plataforma', valor: costoComision, color: '#94a3b8' },
    { label: 'Impuestos', valor: costoImpuesto, color: '#64748b' },
  ].filter(d => d.valor > 0)

  return {
    c, set,
    costoMaterial, costoDiseno, costoManoObra, costoElectricidad,
    costoDepreciacion, costoFijos, costoEmpaqueTotal, costoOtros,
    costoComision, costoImpuesto, subtotalBase, ganancia,
    totalCliente: totalConEnvioCliente, gananciaNeta, desglose,
    comision,
  }
}