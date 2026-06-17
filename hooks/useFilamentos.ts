// hooks/useFilamentos.ts
'use client'
import { useEffect, useState } from 'react'
import { collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore'
import { db } from '@/lib/firebase'

export type Filamento = {
  id: string
  marca: string
  color: string
  tipo: string
  costoTotal: number
  pesoInicial: number
  pesoRestante: number
}

export function useFilamentos() {
  const [filamentos, setFilamentos] = useState<Filamento[]>([])
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    // onSnapshot = escucha cambios en tiempo real
    const unsub = onSnapshot(collection(db, 'filamentos'), (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() } as Filamento))
      setFilamentos(data)
      setCargando(false)
    })
    return () => unsub() // limpia al desmontar
  }, [])

  async function agregarFilamento(f: Omit<Filamento, 'id'>) {
    await addDoc(collection(db, 'filamentos'), {
      ...f,
      creadoEn: serverTimestamp(),
    })
  }

  async function actualizarFilamento(id: string, datos: Partial<Filamento>) {
    await updateDoc(doc(db, 'filamentos', id), datos)
  }

  async function eliminarFilamento(id: string) {
    await deleteDoc(doc(db, 'filamentos', id))
  }

  return { filamentos, cargando, agregarFilamento, actualizarFilamento, eliminarFilamento }
}