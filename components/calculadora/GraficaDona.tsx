'use client'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'

type Props = {
  desglose: { label: string; valor: number; color: string }[]
}

export default function GraficaDona({ desglose }: Props) {
  if (desglose.length === 0) return (
    <div style={{ height: '160px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4b5563', fontSize: '12px' }}>
      Agrega datos para ver la distribución
    </div>
  )
  return (
    <ResponsiveContainer width="100%" height={160}>
      <PieChart>
        <Pie data={desglose} dataKey="valor" nameKey="label" cx="50%" cy="50%"
          innerRadius={45} outerRadius={70} paddingAngle={2}>
          {desglose.map((d, i) => <Cell key={i} fill={d.color} />)}
        </Pie>
        <Tooltip
  contentStyle={{ background: '#0f0f17', border: '0.5px solid #1e2030', borderRadius: '8px', fontSize: '12px' }}
  formatter={(v: unknown) => [`$${Number(v).toFixed(2)}`, '']}
/>
      </PieChart>
    </ResponsiveContainer>
  )
}