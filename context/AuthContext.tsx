'use client'
import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, User } from 'firebase/auth'
import { auth } from '@/lib/firebase'

type AuthCtx = {
  usuario: User | null
  cargando: boolean
  login: (email: string, pass: string) => Promise<void>
  logout: () => Promise<void>
}

const Ctx = createContext<AuthCtx>({} as AuthCtx)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<User | null>(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, u => {
      setUsuario(u)
      setCargando(false)
    })
    return () => unsub()
  }, [])

  async function login(email: string, pass: string) {
    await signInWithEmailAndPassword(auth, email, pass)
  }

  async function logout() {
    await signOut(auth)
  }

  return (
    <Ctx.Provider value={{ usuario, cargando, login, logout }}>
      {children}
    </Ctx.Provider>
  )
}

export const useAuth = () => useContext(Ctx)