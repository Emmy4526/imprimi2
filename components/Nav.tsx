'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Calculator, Package, BarChart2, Printer } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { LogOut } from 'lucide-react'

const links = [
  { href: '/',           label: 'Calculadora', icon: Calculator },
  { href: '/inventario', label: 'Inventario',  icon: Package },
  { href: '/finanzas',   label: 'Finanzas',    icon: BarChart2 },
]

export default function Nav() {
  const pathname = usePathname()
  const { usuario, logout } = useAuth()
  return (
    <nav style={{
      background: '#0f0f17',
      borderBottom: '0.5px solid #1e2030',
      padding: '0 24px',
      display: 'flex',
      alignItems: 'center',
      height: '52px',
      position: 'sticky',
      top: 0,
      zIndex: 50,
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '9px', marginRight: '32px' }}>
        <div style={{
          width: '30px', height: '30px',
          background: '#052e16',
          border: '0.5px solid #166534',
          borderRadius: '8px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Printer size={15} color="#4ade80" />
        </div>
        <span style={{ fontSize: '15px', fontWeight: 500, color: '#f0fdf4', letterSpacing: '-0.3px' }}>
          Imprimi<span style={{ color: '#4ade80' }}>2</span>
        </span>
      </div>

      {/* Links */}
      {links.map(({ href, label, icon: Icon }) => {
        const active = pathname === href
        return (
          <Link key={href} href={href} style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            height: '52px', padding: '0 14px',
            fontSize: '13px',
            color: active ? '#4ade80' : '#6b7280',
            borderBottom: active ? '2px solid #4ade80' : '2px solid transparent',
            textDecoration: 'none',
            transition: 'all 0.15s',
          }}>
            <Icon size={15} />
            {label}
          </Link>
        )
      })}
      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '10px' }}>
  <span style={{ fontSize: '12px', color: '#6b7280' }}>{usuario?.email}</span>
  <button onClick={logout} style={{
    display: 'flex', alignItems: 'center', gap: '5px',
    background: 'none', border: '0.5px solid #1e2030',
    color: '#6b7280', borderRadius: '7px',
    padding: '5px 10px', fontSize: '12px', cursor: 'pointer',
  }}>
    <LogOut size={13} /> Salir
  </button>
</div>
    </nav>
  )
}