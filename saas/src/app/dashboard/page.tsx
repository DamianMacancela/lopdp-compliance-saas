import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'

type StatCardProps = {
  title: string
  value: number | string
  desc: string
  icon: string
  color: string
  href: string
}

function StatCard({ title, value, desc, icon, color, href }: StatCardProps) {
  return (
    <Link href={href} className="bg-white rounded-2xl p-6 border border-slate-200 hover:shadow-md transition block">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-slate-500 text-sm">{title}</p>
          <p className={`text-4xl font-bold mt-1 ${color}`}>{value}</p>
          <p className="text-slate-400 text-xs mt-2">{desc}</p>
        </div>
        <span className="text-3xl">{icon}</span>
      </div>
    </Link>
  )
}

export default async function DashboardHome() {
  const supabase = createClient()

  const [ratRes, arsopRes, incidentesRes] = await Promise.all([
    supabase.from('rat_actividades').select('id, eipd_requerida', { count: 'exact' }),
    supabase.from('arsop_solicitudes').select('id, estado, fecha_limite_legal'),
    supabase.from('incidentes_brechas').select('id, estado, alto_riesgo_titulares, fecha_deteccion'),
  ])

  const totalRat = ratRes.count ?? 0
  const eidpPendientes = ratRes.data?.filter(r => r.eipd_requerida).length ?? 0

  const arsopPendientes = arsopRes.data?.filter(a => a.estado === 'en_proceso').length ?? 0
  const arsopCriticos = arsopRes.data?.filter(a => {
    if (a.estado !== 'en_proceso') return false
    const dias = Math.ceil((new Date(a.fecha_limite_legal).getTime() - Date.now()) / 86400000)
    return dias <= 5
  }).length ?? 0

  const incidentesAbiertos = incidentesRes.data?.filter(i => i.estado === 'investigacion').length ?? 0
  const incidentesAltoRiesgo = incidentesRes.data?.filter(i => i.alto_riesgo_titulares && i.estado === 'investigacion').length ?? 0

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">Panel de Control DPD</h1>
        <p className="text-slate-500 mt-1">Resumen de cumplimiento LOPDP en tiempo real</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
        <StatCard title="Actividades RAT" value={totalRat} desc={`${eidpPendientes} requieren EIPD`}
          icon="📋" color="text-blue-600" href="/dashboard/rat" />
        <StatCard title="ARSOP Pendientes" value={arsopPendientes}
          desc={arsopCriticos > 0 ? `⚠️ ${arsopCriticos} con menos de 5 días` : 'Sin vencimientos críticos'}
          icon="⚖️" color={arsopCriticos > 0 ? 'text-red-600' : 'text-green-600'} href="/dashboard/arsop" />
        <StatCard title="Incidentes Abiertos" value={incidentesAbiertos}
          desc={incidentesAltoRiesgo > 0 ? `🚨 ${incidentesAltoRiesgo} de alto riesgo` : 'Sin casos de alto riesgo'}
          icon="🚨" color={incidentesAltoRiesgo > 0 ? 'text-red-600' : 'text-slate-700'} href="/dashboard/incidentes" />
        <StatCard title="Cumplimiento General" value={totalRat > 0 ? '\u2705 Activo' : 'Configura tu RAT'}
          desc="Pipeline LOPDP operativo" icon="🛡️" color="text-green-600" href="/dashboard/rat" />
      </div>

      {/* Aviso legal */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6">
        <h3 className="font-semibold text-amber-800 mb-2">⚠️ Marco legal aplicable</h3>
        <ul className="text-amber-700 text-sm space-y-1">
          <li>• LOPDP (R.O. 459, 26/05/2021) — Plazo ARSOP+: <strong>15 días término</strong></li>
          <li>• Reglamento LOPDP (D.E. 864, R.O. 390) — Notificación brechas a SPDP: <strong>5 días</strong></li>
          <li>• Res. SPDP-SPD-2025-0003-R — Umbral EIPD: <strong>Riesgo ≥ 15 (P×I)</strong></li>
        </ul>
      </div>
    </div>
  )
}
