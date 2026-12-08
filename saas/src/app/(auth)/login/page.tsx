import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default function LoginPage({ searchParams }: { searchParams: { message?: string } }) {
  const signIn = async (formData: FormData) => {
    'use server'
    const email = formData.get('email') as string
    const password = formData.get('password') as string
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return redirect('/login?message=Credenciales incorrectas')
    return redirect('/dashboard')
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <span className="text-5xl">🛡️</span>
          <h1 className="text-2xl font-bold text-white mt-4">LOPDP Compliance</h1>
          <p className="text-slate-400 mt-1">Panel del Delegado de Protección de Datos</p>
        </div>
        <form action={signIn} className="bg-slate-900 border border-slate-700 rounded-2xl p-8 space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Correo electrónico</label>
            <input name="email" type="email" required placeholder="dpd@empresa.com"
              className="w-full bg-slate-800 border border-slate-600 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Contraseña</label>
            <input name="password" type="password" required placeholder="••••••••"
              className="w-full bg-slate-800 border border-slate-600 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          {searchParams.message && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg px-4 py-3">
              {searchParams.message}
            </div>
          )}
          <button type="submit"
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 rounded-lg transition">
            Iniciar Sesión
          </button>
        </form>
        <p className="text-center text-slate-500 text-sm mt-6">
          <Link href="/" className="hover:text-slate-300 transition">← Volver al inicio</Link>
        </p>
      </div>
    </div>
  )
}