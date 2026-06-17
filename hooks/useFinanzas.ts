// hooks/useFinanzas.ts
'use client'
import { useEffect, useState } from 'react'
import { collection, onSnapshot, addDoc, serverTimestamp, query, orderBy } from 'firebase/firestore'
import { db } from '@/lib/firebase'

export type Ingreso = {
  id: string
  cotizacionId: string
  concepto: string
  cliente: string
  montoBruto: number
  gananciaNeta: number
  fecha: { seconds: number }
}

export type Egreso = {
  id: string
  categoria: string
  concepto: string
  monto: number
  fecha: { seconds: number }
}

export function useFinanzas() {
  const [ingresos, setIngresos] = useState<Ingreso[]>([])
  const [egresos, setEgresos] = useState<Egreso[]>([])
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    const q1 = query(collection(db, 'ingresos'), orderBy('fecha', 'desc'))
    const q2 = query(collection(db, 'egresos'), orderBy('fecha', 'desc'))

    const u1 = onSnapshot(q1, snap => {
      setIngresos(snap.docs.map(d => ({ id: d.id, ...d.data() } as Ingreso)))
      setCargando(false)
    })
    const u2 = onSnapshot(q2, snap => {
      setEgresos(snap.docs.map(d => ({ id: d.id, ...d.data() } as Egreso)))
    })

    return () => { u1(); u2() }
  }, [])

  async function agregarEgreso(e: Omit<Egreso, 'id' | 'fecha'>) {
    await addDoc(collection(db, 'egresos'), { ...e, fecha: serverTimestamp() })
  }

  return { ingresos, egresos, cargando, agregarEgreso }
}