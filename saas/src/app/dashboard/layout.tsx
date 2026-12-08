import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const signOut = async () => {
    'use server'
    const supabase = createClient()
    await supabase.auth.signOut()
    redirect('/login')
  }

  const navItems = [
    { href: '/dashboard', label: 'Resumen', icon: '🏠' },
    { href: '/dashboard/rat', label: 'RAT (Art. 40)', icon: '📋' },
    { href: '/dashboard/arsop', label: 'Derechos ARSOP+', icon: '⚖️' },
    { href: '/dashboard/incidentes', label: 'Brechas', icon: '🚨' },
    { href: '/dashboard/eipd', label: 'EIPD', icon: '📊' },
  ]

  return (
    <div className="flex h-screen bg-slate-100">
      <aside className="w-64 bg-slate-900 text-white flex flex-col">
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xl">🛡️</span>
            <span className="font-bold">LOPDP Compliance</span>
          </div>
          <p className="text-slate-400 text-xs truncate">{user.email}</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}
              className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-slate-300 hover:bg-slate-700 hover:text-white transition text-sm">
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-700">
          <form action={signOut}>
            <button type="submit" className="w-full text-left px-4 py-2.5 rounded-lg text-slate-400 hover:bg-slate-700 hover:text-white transition text-sm">
              🚪 Cerrar sesión
            </button>
          </form>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto">
        <div className="p-8">{children}</div>
      </main>
    </div>
  )
}
