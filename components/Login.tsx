'use client'
import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { Printer } from 'lucide-react'

export default function Login() {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setCargando(true)
    try {
      await login(email, pass)
    } catch {
      setError('Correo o contraseña incorrectos')
    }
    setCargando(false)
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      background: '#0a0a0f',
    }}>
      <div style={{
        background: '#0f0f17', border: '0.5px solid #1e2030',
        borderRadius: '16px', padding: '40px 36px', width: '100%', maxWidth: '380px',
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '32px', justifyContent: 'center' }}>
          <div style={{
            width: '36px', height: '36px', background: '#052e16',
            border: '0.5px solid #166534', borderRadius: '10px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Printer size={18} color="#4ade80" />
          </div>
          <span style={{ fontSize: '20px', fontWeight: 500, color: '#f0fdf4' }}>
            Imprimi<span style={{ color: '#4ade80' }}>2</span>
          </span>
        </div>

        <p style={{ fontSize: '14px', color: '#9ca3af', textAlign: 'center', marginBottom: '28px' }}>
          Acceso privado — solo equipo autorizado
        </p>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '14px' }}>
            <label style={{ fontSize: '11px', color: '#9ca3af', display: 'block', marginBottom: '5px' }}>
              Correo electrónico
            </label>
            <input
              type="email" value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="tu@correo.com" required
            />
          </div>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ fontSize: '11px', color: '#9ca3af', display: 'block', marginBottom: '5px' }}>
              Contraseña
            </label>
            <input
              type="password" value={pass}
              onChange={e => setPass(e.target.value)}
              placeholder="••••••••" required
            />
          </div>

          {error && (
            <p style={{ fontSize: '12px', color: '#f87171', marginBottom: '14px', textAlign: 'center' }}>
              {error}
            </p>
          )}

          <button type="submit" disabled={cargando} style={{
            width: '100%', background: cargando ? '#1a2e1a' : '#166534',
            border: '0.5px solid #4ade80', color: '#bbf7d0',
            borderRadius: '9px', padding: '11px',
            fontSize: '13px', fontWeight: 500, cursor: 'pointer',
          }}>
            {cargando ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
      </div>
    </div>
  )
}