'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import Cookies from 'js-cookie'
import { LuLayoutDashboard, LuUsers, LuChartBar, LuLogOut, LuActivity } from 'react-icons/lu'

// Sidebar navigation items with Lucide icons __Lizz
const NAV = [
  { href: '/dashboard', label: 'Overview', icon: LuLayoutDashboard },
  { href: '/dashboard/mothers', label: 'Mothers Registry', icon: LuUsers },
  { href: '/dashboard/reports', label: 'Reports', icon: LuChartBar },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const doctorName = Cookies.get('doctor_name') || 'Doctor'

  // Clear session cookies and redirect to login __Lizz
  const handleLogout = () => {
    Cookies.remove('doctor_token')
    Cookies.remove('doctor_name')
    router.push('/login')
  }

  return (
    <div className='flex h-screen overflow-hidden'>
      {/* Sidebar */}
      <aside className='w-56 bg-surface border-r border-border-theme flex flex-col'>
        <div className='px-5 py-5 border-b border-border-theme'>
          <div className='flex items-center gap-2 mb-0.5'>
            <LuActivity size={16} className='text-brand' />
            <p className='text-xs font-semibold text-brand uppercase tracking-wider'>Kiswa HC</p>
          </div>
          <p className='text-sm font-bold text-foreground mt-0.5'>Maternal System</p>
        </div>

        {/* Navigation links — highlight active route __Lizz */}
        <nav className='flex-1 px-3 py-4 space-y-1'>
          {NAV.map(item => {
            const active =
              item.href === '/dashboard'
                ? pathname === '/dashboard'
                : pathname.startsWith(item.href)
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-brand-light text-brand'
                    : 'text-foreground/60 hover:bg-surface-muted hover:text-foreground'
                }`}
              >
                <Icon size={16} />
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className='px-5 py-4 border-t border-border-theme'>
          <p className='text-xs text-foreground/50 font-medium truncate'>{doctorName}</p>
          <button
            onClick={handleLogout}
            className='flex items-center gap-1.5 text-xs text-red-500 hover:text-red-600 mt-1.5 font-medium transition-colors'
          >
            <LuLogOut size={12} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main content area */}
      <main className='flex-1 overflow-y-auto bg-surface-muted'>{children}</main>
    </div>
  )
}
