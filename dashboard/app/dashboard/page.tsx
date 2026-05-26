'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from 'recharts'
import { LuUsers, LuCalendar, LuTriangleAlert, LuShieldAlert } from 'react-icons/lu'
import { getStats, getAttendanceChart } from '@/lib/api'

interface Stats {
  totalMothers: number
  appointmentsThisWeek: number
  missedAppointments: number
  highRiskCases: number
  dueThisWeek: Array<{
    _id: string
    scheduledDate: string
    visitNumber: number
    motherId: { name: string; patientId: string } | null
  }>
}

interface ChartEntry {
  month: string
  attended: number
  missed: number
  total: number
}

// Fetch dashboard stats and 6-month attendance chart on mount __Lizz
export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [chart, setChart] = useState<ChartEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getStats(), getAttendanceChart()])
      .then(([s, c]) => {
        setStats(s)
        setChart(c)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className='flex items-center justify-center h-full'>
        <div className='text-foreground/40 text-sm'>Loading dashboard…</div>
      </div>
    )
  }

  return (
    <div className='p-6 max-w-6xl mx-auto'>
      <h1 className='text-xl font-bold text-foreground mb-6'>Overview</h1>

      {/* Summary stat cards __Lizz */}
      <div className='grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8'>
        <StatCard label='Total Mothers' value={stats?.totalMothers ?? 0} colorClass='text-brand' Icon={LuUsers} />
        <StatCard label='Appointments This Week' value={stats?.appointmentsThisWeek ?? 0} colorClass='text-blue-500' Icon={LuCalendar} />
        <StatCard label='Missed (Last 30 Days)' value={stats?.missedAppointments ?? 0} colorClass='text-red-500' Icon={LuTriangleAlert} />
        <StatCard label='High-Risk Cases' value={stats?.highRiskCases ?? 0} colorClass='text-orange-500' Icon={LuShieldAlert} />
      </div>

      {/* Attendance chart + due this week panel __Lizz */}
      <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
        <div className='lg:col-span-2 bg-surface rounded-xl border border-border-theme p-5'>
          <h2 className='text-sm font-bold text-foreground mb-4'>ANC Attendance (Last 6 Months)</h2>
          {chart.length === 0 ? (
            <div className='flex items-center justify-center h-48 text-foreground/40 text-sm'>
              No attendance data yet.
            </div>
          ) : (
            <ResponsiveContainer width='100%' height={240}>
              <BarChart data={chart} barGap={4}>
                <CartesianGrid strokeDasharray='3 3' stroke='var(--border)' />
                <XAxis dataKey='month' tick={{ fontSize: 11 }} stroke='var(--muted-text)' />
                <YAxis tick={{ fontSize: 11 }} stroke='var(--muted-text)' />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: 8,
                    color: 'var(--foreground)',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey='attended' name='Attended' fill='#16a34a' radius={[4, 4, 0, 0]} />
                <Bar dataKey='missed' name='Missed' fill='#dc2626' radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Upcoming visits this week __Lizz */}
        <div className='bg-surface rounded-xl border border-border-theme p-5'>
          <h2 className='text-sm font-bold text-foreground mb-4'>Due This Week</h2>
          {!stats?.dueThisWeek?.length ? (
            <p className='text-foreground/40 text-sm'>No visits due this week.</p>
          ) : (
            <ul className='space-y-3'>
              {stats.dueThisWeek.map(appt => (
                <li key={appt._id} className='flex items-start gap-2'>
                  <span className='w-1.5 h-1.5 rounded-full bg-brand mt-2 flex-shrink-0' />
                  <div>
                    <p className='text-sm font-medium text-foreground'>
                      {appt.motherId?.name ?? 'Unknown'}
                    </p>
                    <p className='text-xs text-foreground/40'>
                      Visit #{appt.visitNumber} ·{' '}
                      {new Date(appt.scheduledDate).toLocaleDateString()}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <Link
            href='/dashboard/mothers'
            className='mt-4 block text-xs text-brand font-semibold hover:underline'
          >
            View all mothers →
          </Link>
        </div>
      </div>
    </div>
  )
}

// Reusable stat card with icon and value __Lizz
function StatCard({
  label,
  value,
  colorClass,
  Icon,
}: {
  label: string
  value: number
  colorClass: string
  Icon: React.ComponentType<{ size?: number; className?: string }>
}) {
  return (
    <div className='bg-surface rounded-xl border border-border-theme p-5'>
      <div className='flex items-center gap-2 mb-2'>
        <Icon size={16} className={colorClass} />
        <span className='text-xs font-semibold text-foreground/50 uppercase tracking-wide'>{label}</span>
      </div>
      <p className={`text-3xl font-bold ${colorClass}`}>{value}</p>
    </div>
  )
}
