'use client'

import { useState, FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { LuHospital } from 'react-icons/lu'
import { doctorSignup } from '@/lib/api'

export default function SignupPage() {
  const [form, setForm] = useState({
    name: '',
    username: '',
    password: '',
    confirmPassword: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const update = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(prev => ({ ...prev, [key]: e.target.value }))

  // Validate passwords and submit new doctor account __Lizz
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setLoading(true)
    try {
      await doctorSignup(form.name, form.username, form.password)
      router.push('/login?registered=1')
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } }).response?.data?.message ||
        'Sign-up failed. Check your details.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='min-h-screen flex items-center justify-center bg-background px-4'>
      <div className='w-full max-w-sm'>
        {/* Brand header with hospital icon __Lizz */}
        <div className='text-center mb-8'>
          <div className='flex items-center justify-center w-16 h-16 rounded-2xl bg-brand-light mx-auto mb-3'>
            <LuHospital size={32} className='text-brand' />
          </div>
          <h1 className='text-2xl font-bold text-foreground'>Create Account</h1>
          <p className='text-foreground/50 text-sm mt-1'>Kiswa Health Centre — Staff Registration</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className='bg-surface rounded-2xl shadow-sm border border-border-theme p-8 space-y-4'
        >
          <Field label='Full Name' type='text' placeholder='e.g., Dr. Namukasa Joy' value={form.name} onChange={update('name')} />
          <Field label='Username' type='text' placeholder='e.g., drnamukasa' value={form.username} onChange={update('username')} autoComplete='username' />
          <Field label='Password' type='password' placeholder='Min. 6 characters' value={form.password} onChange={update('password')} autoComplete='new-password' />
          <Field label='Confirm Password' type='password' placeholder='Repeat password' value={form.confirmPassword} onChange={update('confirmPassword')} autoComplete='new-password' />

          {error && (
            <div className='bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-3 py-2.5'>
              {error}
            </div>
          )}

          <button
            type='submit'
            disabled={loading}
            className='w-full bg-brand hover:bg-brand-hover disabled:opacity-50 text-white font-semibold rounded-lg py-2.5 text-sm transition-colors'
          >
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <p className='text-center text-sm text-foreground/50 mt-5'>
          Already have an account?{' '}
          <Link href='/login' className='text-brand font-semibold hover:underline'>
            Sign in
          </Link>
        </p>

        <p className='text-center text-xs text-foreground/30 mt-3'>
          Kiswa Health Centre · Nakawa Division, Kampala
        </p>
      </div>
    </div>
  )
}

// Reusable labeled input field __Lizz
function Field({
  label,
  ...props
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className='block text-sm font-semibold text-foreground/70 mb-1.5'>{label}</label>
      <input
        required
        className='w-full border border-border-theme rounded-lg px-3 py-2.5 text-sm bg-surface text-foreground placeholder:text-foreground/30 focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent transition'
        {...props}
      />
    </div>
  )
}
