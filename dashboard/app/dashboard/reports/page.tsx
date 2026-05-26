'use client'

import { useEffect, useState } from 'react'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import { getReports } from '@/lib/api'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// Pie chart colours — brand purple first, then supporting palette __Lizz
const PIE_COLORS = ['#B500B2', '#0284c7', '#16a34a', '#d97706', '#7c3aed']

const AGE_LABELS: Record<string, string> = {
  '0': '<18 yrs',
  '18': '18–24 yrs',
  '25': '25–29 yrs',
  '30': '30–34 yrs',
  '35': '35+ yrs',
  '35+': '35+ yrs',
}

interface MonthData {
  _id: { year: number; month: number }
  total: number
  attended: number
  missed: number
}
interface AgeGroup { _id: number | string; count: number }
interface AreaEntry { _id: string; count: number }

// Fetch and transform all report data for charts __Lizz
export default function ReportsPage() {
  const [monthlyData, setMonthlyData] = useState<{ month: string; attended: number; missed: number; rate: string }[]>([])
  const [ageGroups, setAgeGroups] = useState<{ name: string; value: number }[]>([])
  const [areaData, setAreaData] = useState<{ name: string; count: number }[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getReports()
      .then(data => {
        // Transform raw monthly aggregation into chart-ready format __Lizz
        const monthly = (data.monthlyData as MonthData[]).map(d => ({
          month: `${MONTHS[d._id.month - 1]} ${d._id.year}`,
          attended: d.attended,
          missed: d.missed,
          rate: d.total > 0 ? ((d.attended / d.total) * 100).toFixed(0) : '0',
        }))
        setMonthlyData(monthly)
        setAgeGroups(
          (data.ageGroups as AgeGroup[]).map(g => ({
            name: AGE_LABELS[String(g._id)] || String(g._id),
            value: g.count,
          })),
        )
        setAreaData(
          (data.areaBreakdown as AreaEntry[]).map(a => ({ name: a._id || 'Unknown', count: a.count })),
        )
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className='flex items-center justify-center h-full text-foreground/30 text-sm'>
        Loading reports…
      </div>
    )
  }

  // Shared tooltip style adapts to the current theme variable __Lizz
  const tooltipStyle = {
    backgroundColor: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 8,
    color: 'var(--foreground)',
  }

  return (
    <div className='p-6 max-w-6xl mx-auto'>
      <div className='flex items-center justify-between mb-6'>
        <h1 className='text-xl font-bold text-foreground'>Reports</h1>
        <p className='text-xs text-foreground/30'>Last 6 months</p>
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6'>
        {/* Monthly attendance rate trend line __Lizz */}
        <div className='bg-surface rounded-xl border border-border-theme p-5'>
          <h2 className='text-sm font-bold text-foreground mb-4'>Monthly Attendance Rate (%)</h2>
          {monthlyData.length === 0 ? (
            <EmptyChart />
          ) : (
            <ResponsiveContainer width='100%' height={220}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray='3 3' stroke='var(--border)' />
                <XAxis dataKey='month' tick={{ fontSize: 11 }} stroke='var(--muted-text)' />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit='%' stroke='var(--muted-text)' />
                <Tooltip formatter={(v) => [`${v}%`, 'Rate']} contentStyle={tooltipStyle} />
                <Line
                  type='monotone'
                  dataKey='rate'
                  stroke='#B500B2'
                  strokeWidth={2}
                  dot={{ fill: '#B500B2', r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Attended vs missed bar comparison __Lizz */}
        <div className='bg-surface rounded-xl border border-border-theme p-5'>
          <h2 className='text-sm font-bold text-foreground mb-4'>Attended vs Missed</h2>
          {monthlyData.length === 0 ? (
            <EmptyChart />
          ) : (
            <ResponsiveContainer width='100%' height={220}>
              <BarChart data={monthlyData} barGap={4}>
                <CartesianGrid strokeDasharray='3 3' stroke='var(--border)' />
                <XAxis dataKey='month' tick={{ fontSize: 11 }} stroke='var(--muted-text)' />
                <YAxis tick={{ fontSize: 11 }} stroke='var(--muted-text)' />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey='attended' name='Attended' fill='#16a34a' radius={[4, 4, 0, 0]} />
                <Bar dataKey='missed' name='Missed' fill='#dc2626' radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
        {/* Patient age group donut chart __Lizz */}
        <div className='bg-surface rounded-xl border border-border-theme p-5'>
          <h2 className='text-sm font-bold text-foreground mb-4'>Age Group Distribution</h2>
          {ageGroups.length === 0 ? (
            <EmptyChart />
          ) : (
            <div className='flex items-center gap-4'>
              <PieChart width={160} height={160}>
                <Pie data={ageGroups} dataKey='value' cx={75} cy={75} outerRadius={70} innerRadius={40}>
                  {ageGroups.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
              <ul className='space-y-2 flex-1'>
                {ageGroups.map((g, i) => (
                  <li key={g.name} className='flex items-center gap-2 text-sm'>
                    <span className='w-3 h-3 rounded-full flex-shrink-0' style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                    <span className='text-foreground/60'>{g.name}</span>
                    <span className='ml-auto font-semibold text-foreground'>{g.value}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Horizontal bar — mothers per area __Lizz */}
        <div className='bg-surface rounded-xl border border-border-theme p-5'>
          <h2 className='text-sm font-bold text-foreground mb-4'>Mothers by Area</h2>
          {areaData.length === 0 ? (
            <EmptyChart />
          ) : (
            <ResponsiveContainer width='100%' height={200}>
              <BarChart data={areaData} layout='vertical' barGap={4}>
                <CartesianGrid strokeDasharray='3 3' stroke='var(--border)' />
                <XAxis type='number' tick={{ fontSize: 11 }} stroke='var(--muted-text)' />
                <YAxis type='category' dataKey='name' tick={{ fontSize: 11 }} width={80} stroke='var(--muted-text)' />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey='count' fill='#B500B2' radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  )
}

function EmptyChart() {
  return (
    <div className='flex items-center justify-center h-48 text-foreground/30 text-sm'>
      No data available yet.
    </div>
  )
}
