'use client'

import { useEffect, useState, use } from 'react'
import { useRouter } from 'next/navigation'
import { LuArrowLeft, LuClipboard, LuPencil } from 'react-icons/lu'
import { getMother, updateRisk, addNote, updateAppointment } from '@/lib/api'

interface Note { _id: string; text: string; addedBy: string; createdAt: string }
interface Appointment {
  _id: string
  visitNumber: number
  scheduledDate: string
  status: 'Scheduled' | 'Attended' | 'Missed'
  notes: string
}
interface MotherDetail {
  _id: string
  patientId: string
  name: string
  email: string
  phoneNumber: string
  age: number
  lmp: string
  edd: string
  village: string
  emergencyContact: string
  languagePreference: string
  previousPregnancies: number
  currentRiskLevel: 'Low' | 'Medium' | 'High'
  notes: Note[]
}

// Appointment status badge colour map — semantic colours __Lizz
const statusColors = {
  Attended: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  Missed: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  Scheduled: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
}

// Mother detail page — load profile, appointments, and notes __Lizz
export default function MotherProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [data, setData] = useState<{ mother: MotherDetail; appointments: Appointment[]; gestationalWeeks: number } | null>(null)
  const [loading, setLoading] = useState(true)
  const [noteText, setNoteText] = useState('')
  const [addingNote, setAddingNote] = useState(false)
  const [selectedRisk, setSelectedRisk] = useState<string>('')
  const [updatingRisk, setUpdatingRisk] = useState(false)

  useEffect(() => {
    getMother(id)
      .then(d => {
        setData(d)
        setSelectedRisk(d.mother.currentRiskLevel)
      })
      .catch(() => router.push('/dashboard/mothers'))
      .finally(() => setLoading(false))
  }, [id, router])

  // Append new doctor note to this mother's record __Lizz
  const handleAddNote = async () => {
    if (!noteText.trim() || !data) return
    setAddingNote(true)
    try {
      const updated = await addNote(id, noteText.trim())
      setData(prev => prev ? { ...prev, mother: updated } : prev)
      setNoteText('')
    } catch {
      alert('Failed to add note.')
    } finally {
      setAddingNote(false)
    }
  }

  // Update risk classification and reflect immediately in UI __Lizz
  const handleUpdateRisk = async () => {
    if (!selectedRisk || !data) return
    setUpdatingRisk(true)
    try {
      const updated = await updateRisk(id, selectedRisk)
      setData(prev => prev ? { ...prev, mother: { ...prev.mother, currentRiskLevel: updated.currentRiskLevel } } : prev)
    } catch {
      alert('Failed to update risk level.')
    } finally {
      setUpdatingRisk(false)
    }
  }

  // Toggle appointment status directly from the visit history list __Lizz
  const handleApptStatusChange = async (apptId: string, status: string) => {
    try {
      const updated = await updateAppointment(apptId, { status })
      setData(prev =>
        prev
          ? { ...prev, appointments: prev.appointments.map(a => (a._id === apptId ? { ...a, status: updated.status } : a)) }
          : prev,
      )
    } catch {
      alert('Failed to update appointment.')
    }
  }

  if (loading) return <div className='flex items-center justify-center h-full text-foreground/30 text-sm'>Loading…</div>
  if (!data) return null

  const { mother, appointments, gestationalWeeks } = data

  return (
    <div className='p-6 max-w-5xl mx-auto'>
      <button
        onClick={() => router.back()}
        className='flex items-center gap-1.5 text-sm text-foreground/50 hover:text-foreground mb-4 transition-colors'
      >
        <LuArrowLeft size={14} />
        Back
      </button>

      {/* Patient header — name, ID, email, risk selector __Lizz */}
      <div className='bg-surface rounded-xl border border-border-theme p-6 mb-4'>
        <div className='flex items-start justify-between'>
          <div>
            <h1 className='text-xl font-bold text-foreground'>{mother.name}</h1>
            <p className='text-sm text-foreground/40 mt-0.5'>{mother.patientId} · {mother.email}</p>
          </div>
          <div className='flex items-center gap-2'>
            <select
              value={selectedRisk}
              onChange={e => setSelectedRisk(e.target.value)}
              className='border border-border-theme rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand bg-surface text-foreground'
            >
              <option value='Low'>Low Risk</option>
              <option value='Medium'>Medium Risk</option>
              <option value='High'>High Risk</option>
            </select>
            <button
              onClick={handleUpdateRisk}
              disabled={updatingRisk || selectedRisk === mother.currentRiskLevel}
              className='bg-brand text-white text-sm px-3 py-1.5 rounded-lg hover:bg-brand-hover disabled:opacity-40 transition-colors'
            >
              {updatingRisk ? 'Saving…' : 'Update'}
            </button>
          </div>
        </div>

        <div className='grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5 pt-5 border-t border-border-theme'>
          <Info label='Age' value={`${mother.age} yrs`} />
          <Info label='Gestational Week' value={`Week ${gestationalWeeks}`} />
          <Info label='LMP' value={new Date(mother.lmp).toLocaleDateString()} />
          <Info label='Due Date' value={new Date(mother.edd).toLocaleDateString()} />
          <Info label='Phone' value={mother.phoneNumber || '—'} />
          <Info label='Village' value={mother.village || '—'} />
          <Info label='Emergency Contact' value={mother.emergencyContact || '—'} />
          <Info label='Language' value={mother.languagePreference} />
          <Info label='Previous Pregnancies' value={String(mother.previousPregnancies)} />
        </div>
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-2 gap-4'>
        {/* ANC visit history with inline status updater __Lizz */}
        <div className='bg-surface rounded-xl border border-border-theme p-5'>
          <div className='flex items-center gap-2 mb-4'>
            <LuClipboard size={14} className='text-brand' />
            <h2 className='text-sm font-bold text-foreground'>ANC Visit History</h2>
          </div>
          <div className='space-y-2'>
            {appointments.map(appt => (
              <div key={appt._id} className='flex items-center justify-between py-2 border-b border-border-theme last:border-0'>
                <div>
                  <p className='text-sm font-medium text-foreground'>Visit #{appt.visitNumber}</p>
                  <p className='text-xs text-foreground/40'>{new Date(appt.scheduledDate).toLocaleDateString()}</p>
                  {appt.notes && <p className='text-xs text-foreground/50 mt-0.5 italic'>{appt.notes}</p>}
                </div>
                <select
                  value={appt.status}
                  onChange={e => handleApptStatusChange(appt._id, e.target.value)}
                  className={`text-xs font-semibold rounded-full px-2 py-1 border-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand ${statusColors[appt.status]}`}
                >
                  <option value='Scheduled'>Upcoming</option>
                  <option value='Attended'>Attended</option>
                  <option value='Missed'>Missed</option>
                </select>
              </div>
            ))}
          </div>
        </div>

        {/* Doctor notes — scrollable history + add new note __Lizz */}
        <div className='bg-surface rounded-xl border border-border-theme p-5'>
          <div className='flex items-center gap-2 mb-4'>
            <LuPencil size={14} className='text-brand' />
            <h2 className='text-sm font-bold text-foreground'>Doctor Notes</h2>
          </div>

          <div className='space-y-3 mb-4 max-h-60 overflow-y-auto'>
            {mother.notes.length === 0 ? (
              <p className='text-foreground/30 text-sm'>No notes yet.</p>
            ) : (
              [...mother.notes].reverse().map(note => (
                <div key={note._id} className='bg-surface-muted rounded-lg p-3'>
                  <p className='text-sm text-foreground'>{note.text}</p>
                  <p className='text-xs text-foreground/40 mt-1'>
                    {note.addedBy} · {new Date(note.createdAt).toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </div>

          <textarea
            value={noteText}
            onChange={e => setNoteText(e.target.value)}
            rows={3}
            placeholder='Add a clinical observation…'
            className='w-full border border-border-theme rounded-lg px-3 py-2 text-sm bg-surface text-foreground placeholder:text-foreground/30 focus:outline-none focus:ring-2 focus:ring-brand resize-none'
          />
          <button
            onClick={handleAddNote}
            disabled={addingNote || !noteText.trim()}
            className='mt-2 w-full bg-brand text-white text-sm font-semibold py-2 rounded-lg hover:bg-brand-hover disabled:opacity-40 transition-colors'
          >
            {addingNote ? 'Adding…' : 'Add Note'}
          </button>
        </div>
      </div>
    </div>
  )
}

// Labeled info field for patient details grid __Lizz
function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className='text-xs font-semibold text-foreground/40 uppercase tracking-wide'>{label}</p>
      <p className='text-sm font-medium text-foreground mt-0.5'>{value}</p>
    </div>
  )
}
