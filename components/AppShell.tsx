'use client'
import { useAuth } from '@/context/AuthContext'
import Login from '@/components/Login'
import Nav from '@/components/Nav'

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { usuario, cargando } = useAuth()

  if (cargando) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        background: '#0a0a0f',
      }}>
        <div style={{ width: '20px', height: '20px', border: '2px solid #1e2030', borderTop: '2px solid #4ade80', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
      </div>
    )
  }

  if (!usuario) return <Login />

  return (
    <>
      <Nav />
      <main style={{ maxWidth: '1100px', margin: '0 auto', padding: '28px 24px' }}>
        {children}
      </main>
    </>
  )
}