import Link from 'next/link'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white">
      {/* Nav */}
      <nav className="flex justify-between items-center px-8 py-5 border-b border-white/10">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🛡️</span>
          <span className="font-bold text-lg">LOPDP Compliance</span>
        </div>
        <Link href="/login" className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg text-sm font-medium transition">
          Acceder al Panel →
        </Link>
      </nav>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-8 py-24 text-center">
        <div className="inline-block bg-blue-500/20 border border-blue-500/30 text-blue-300 text-sm px-4 py-1.5 rounded-full mb-6">
          Ecuador · LOPDP · Open Source Self-Hosted
        </div>
        <h1 className="text-5xl font-extrabold leading-tight mb-6">
          Cumplimiento LOPDP<br />
          <span className="text-blue-400">automatizado y auditable</span>
        </h1>
        <p className="text-xl text-slate-300 mb-10 max-w-2xl mx-auto">
          Pipeline completo para gestionar el Registro de Actividades (RAT), 
          derechos ARSOP+, brechas de seguridad y evaluaciones de impacto (EIPD) 
          conforme a la LOPDP y su Reglamento.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/login" className="bg-blue-600 hover:bg-blue-500 px-8 py-3 rounded-xl font-semibold text-lg transition">
            Iniciar Sesión
          </Link>
          <a href="https://github.com/DamianMacancela/lopdp-compliance-saas" target="_blank"
             className="border border-white/20 hover:border-white/40 px-8 py-3 rounded-xl font-semibold text-lg transition">
            Ver en GitHub ↗
          </a>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-8 pb-24 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { icon: '🔍', title: 'Discovery Engine', desc: 'Escanea tus bases de datos buscando cédulas y RUC con validación de Módulo 10.' },
          { icon: '📋', title: 'RAT (Art. 40)', desc: 'Registro de Actividades de Tratamiento con detección automática de EIPD requerida.' },
          { icon: '⚖️', title: 'Derechos ARSOP+', desc: 'Cronómetro legal de 15 días con alertas automáticas al DPD por correo.' },
          { icon: '🚨', title: 'Brechas / EIPD', desc: 'Gestión de incidentes con aviso de 5 días a la SPDP y matriz de riesgo P×I.' },
        ].map((f) => (
          <div key={f.title} className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className="text-3xl mb-3">{f.icon}</div>
            <h3 className="font-bold text-lg mb-2">{f.title}</h3>
            <p className="text-slate-400 text-sm">{f.desc}</p>
          </div>
        ))}
      </section>

      {/* Footer */}
      <footer className="text-center text-slate-500 text-sm pb-8">
        Desarrollado por{' '}
        <a href="https://github.com/DamianMacancela" className="text-blue-400 hover:underline">Damian Fabricio Macancela</a>
        {' '}· MIT License · Open Source
      </footer>
    </div>
  )
}