'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { LuSearch, LuFilter } from 'react-icons/lu'
import { getMothers } from '@/lib/api'

interface MotherRow {
  _id: string
  patientId: string
  name: string
  age: number
  gestationalWeeks: number
  lastVisit: string | null
  nextVisit: string | null
  currentRiskLevel: 'Low' | 'Medium' | 'High'
}

// Risk badge colour map — semantic colours kept intentional across themes __Lizz
const riskColors = {
  Low: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  Medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  High: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
}

// Paginated, searchable, filterable mothers registry __Lizz
export default function MothersPage() {
  const [mothers, setMothers] = useState<MotherRow[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [search, setSearch] = useState('')
  const [riskFilter, setRiskFilter] = useState('')
  const [loading, setLoading] = useState(true)

  const fetchMothers = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getMothers({ search, riskLevel: riskFilter || undefined, page })
      setMothers(data.mothers)
      setTotal(data.total)
      setPages(data.pages)
    } catch {
      // silently fail
    } finally {
      setLoading(false)
    }
  }, [search, riskFilter, page])

  // Debounce search input by 300ms to reduce API calls __Lizz
  useEffect(() => {
    const timeout = setTimeout(fetchMothers, 300)
    return () => clearTimeout(timeout)
  }, [fetchMothers])

  return (
    <div className='p-6 max-w-7xl mx-auto'>
      <div className='flex items-center justify-between mb-6'>
        <h1 className='text-xl font-bold text-foreground'>Mothers Registry</h1>
        <span className='text-sm text-foreground/40'>{total} total</span>
      </div>

      {/* Search and filter controls __Lizz */}
      <div className='flex gap-3 mb-4'>
        <div className='flex-1 relative'>
          <LuSearch size={14} className='absolute left-3 top-1/2 -translate-y-1/2 text-foreground/30' />
          <input
            type='text'
            placeholder='Search by name, patient ID, village…'
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1) }}
            className='w-full border border-border-theme rounded-lg pl-8 pr-3 py-2 text-sm bg-surface text-foreground placeholder:text-foreground/30 focus:outline-none focus:ring-2 focus:ring-brand'
          />
        </div>
        <div className='relative'>
          <LuFilter size={14} className='absolute left-3 top-1/2 -translate-y-1/2 text-foreground/30' />
          <select
            value={riskFilter}
            onChange={e => { setRiskFilter(e.target.value); setPage(1) }}
            className='border border-border-theme rounded-lg pl-8 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand bg-surface text-foreground appearance-none'
          >
            <option value=''>All Risk Levels</option>
            <option value='Low'>Low Risk</option>
            <option value='Medium'>Medium Risk</option>
            <option value='High'>High Risk</option>
          </select>
        </div>
      </div>

      {/* Mothers data table __Lizz */}
      <div className='bg-surface rounded-xl border border-border-theme overflow-hidden'>
        <table className='w-full text-sm'>
          <thead className='bg-surface-muted border-b border-border-theme'>
            <tr>
              {['Patient ID', 'Name', 'Age', 'Gest. Week', 'Last Visit', 'Next Visit', 'Risk'].map(
                h => (
                  <th key={h} className='text-left px-4 py-3 text-xs font-semibold text-foreground/50 uppercase tracking-wide'>
                    {h}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody className='divide-y divide-border-theme'>
            {loading ? (
              <tr>
                <td colSpan={7} className='text-center py-10 text-foreground/30'>Loading…</td>
              </tr>
            ) : mothers.length === 0 ? (
              <tr>
                <td colSpan={7} className='text-center py-10 text-foreground/30'>No mothers found.</td>
              </tr>
            ) : (
              mothers.map(m => (
                <tr key={m._id} className='hover:bg-surface-muted transition-colors cursor-pointer'>
                  <td className='px-4 py-3 font-mono text-xs text-foreground/40'>{m.patientId}</td>
                  <td className='px-4 py-3'>
                    <Link href={`/dashboard/mothers/${m._id}`} className='font-medium text-foreground hover:text-brand transition-colors'>
                      {m.name}
                    </Link>
                  </td>
                  <td className='px-4 py-3 text-foreground/60'>{m.age}</td>
                  <td className='px-4 py-3 text-foreground/60'>Week {m.gestationalWeeks}</td>
                  <td className='px-4 py-3 text-foreground/40'>
                    {m.lastVisit ? new Date(m.lastVisit).toLocaleDateString() : '—'}
                  </td>
                  <td className='px-4 py-3 text-foreground/40'>
                    {m.nextVisit ? new Date(m.nextVisit).toLocaleDateString() : '—'}
                  </td>
                  <td className='px-4 py-3'>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${riskColors[m.currentRiskLevel]}`}>
                      {m.currentRiskLevel}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination controls __Lizz */}
      {pages > 1 && (
        <div className='flex items-center justify-center gap-2 mt-4'>
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className='px-3 py-1.5 text-xs rounded-lg border border-border-theme disabled:opacity-40 hover:bg-surface-muted text-foreground transition-colors'
          >
            Previous
          </button>
          <span className='text-xs text-foreground/40'>Page {page} of {pages}</span>
          <button
            onClick={() => setPage(p => Math.min(pages, p + 1))}
            disabled={page === pages}
            className='px-3 py-1.5 text-xs rounded-lg border border-border-theme disabled:opacity-40 hover:bg-surface-muted text-foreground transition-colors'
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}
