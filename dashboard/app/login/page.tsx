'use client'

import { Suspense, useState, FormEvent } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import Cookies from 'js-cookie'
import { LuHospital } from 'react-icons/lu'
import { doctorLogin } from '@/lib/api'

// Login form — handles credential validation and JWT cookie storage __Lizz
function LoginForm() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const justRegistered = searchParams.get('registered') === '1'

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await doctorLogin(username, password)
      // Store token and name in cookies for session persistence __Lizz
      Cookies.set('doctor_token', data.token, { expires: 1 })
      Cookies.set('doctor_name', data.name, { expires: 1 })
      router.push('/dashboard')
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } }).response?.data?.message ||
        'Login failed. Check your credentials.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className='bg-surface rounded-2xl shadow-sm border border-border-theme p-8'
    >
      <div className='mb-4'>
        <label className='block text-sm font-semibold text-foreground/70 mb-1.5'>Username</label>
        <input
          type='text'
          value={username}
          onChange={e => setUsername(e.target.value)}
          className='w-full border border-border-theme rounded-lg px-3 py-2.5 text-sm bg-surface text-foreground placeholder:text-foreground/30 focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent transition'
          placeholder='Enter username'
          required
        />
      </div>

      <div className='mb-6'>
        <label className='block text-sm font-semibold text-foreground/70 mb-1.5'>Password</label>
        <input
          type='password'
          value={password}
          onChange={e => setPassword(e.target.value)}
          className='w-full border border-border-theme rounded-lg px-3 py-2.5 text-sm bg-surface text-foreground placeholder:text-foreground/30 focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent transition'
          placeholder='••••••••'
          required
        />
      </div>

      {justRegistered && (
        <div className='mb-4 bg-green-50 border border-green-200 text-green-700 text-sm rounded-lg px-3 py-2.5'>
          Account created successfully. Sign in below.
        </div>
      )}

      {error && (
        <div className='mb-4 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-3 py-2.5'>
          {error}
        </div>
      )}

      <button
        type='submit'
        disabled={loading}
        className='w-full bg-brand hover:bg-brand-hover disabled:opacity-50 text-white font-semibold rounded-lg py-2.5 text-sm transition-colors'
      >
        {loading ? 'Signing in…' : 'Sign In'}
      </button>
    </form>
  )
}

export default function LoginPage() {
  return (
    <div className='min-h-screen flex items-center justify-center bg-background px-4'>
      <div className='w-full max-w-sm'>
        {/* Brand header with hospital icon __Lizz */}
        <div className='text-center mb-8'>
          <div className='flex items-center justify-center w-16 h-16 rounded-2xl bg-brand-light mx-auto mb-3'>
            <LuHospital size={32} className='text-brand' />
          </div>
          <h1 className='text-2xl font-bold text-foreground'>Kiswa Health Centre</h1>
          <p className='text-foreground/50 text-sm mt-1'>Doctor Dashboard</p>
        </div>

        <Suspense fallback={<div className='bg-surface rounded-2xl p-8 text-center text-foreground/30 text-sm'>Loading…</div>}>
          <LoginForm />
        </Suspense>

        <p className='text-center text-sm text-foreground/50 mt-5'>
          New staff member?{' '}
          <Link href='/signup' className='text-brand font-semibold hover:underline'>
            Create an account
          </Link>
        </p>

        <p className='text-center text-xs text-foreground/30 mt-3'>
          Kiswa Health Centre · Nakawa Division, Kampala
        </p>
      </div>
    </div>
  )
}
