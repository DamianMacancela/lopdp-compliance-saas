import { createClient } from '@/utils/supabase/server'

function getDiasRestantes(fechaLimite: string) {
  return Math.ceil((new Date(fechaLimite).getTime() - Date.now()) / 86400000)
}

function CronometroChip({ dias }: { dias: number }) {
  if (dias < 0) return <span className="bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full text-xs font-medium">Vencido</span>
  if (dias <= 5) return <span className="bg-red-100 text-red-700 px-2.5 py-1 rounded-full text-xs font-bold animate-pulse">🚨 {dias} días</span>
  if (dias <= 10) return <span className="bg-amber-100 text-amber-700 px-2.5 py-1 rounded-full text-xs font-medium">⚠️ {dias} días</span>
  return <span className="bg-green-100 text-green-700 px-2.5 py-1 rounded-full text-xs font-medium">✅ {dias} días</span>
}

export default async function ARSOPPage() {
  const supabase = createClient()
  const { data: solicitudes } = await supabase
    .from('arsop_solicitudes')
    .select('*')
    .order('fecha_recepcion', { ascending: false })

  const marcarResuelto = async (id: number) => {
    'use server'
    const supabase = createClient()
    await supabase.from('arsop_solicitudes').update({
      estado: 'resuelto',
      fecha_resolucion: new Date().toISOString()
    }).eq('id_solicitud', id)
  }

  const pendientes = solicitudes?.filter(s => s.estado === 'en_proceso').length ?? 0
  const criticos = solicitudes?.filter(s => s.estado === 'en_proceso' && getDiasRestantes(s.fecha_limite_legal) <= 5).length ?? 0

  return (
    <div>
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Derechos ARSOP+</h1>
          <p className="text-slate-500 text-sm mt-1">Plazo legal: 15 días término (Art. 31 y ss. LOPDP)</p>
        </div>
        <div className="flex gap-3 items-center">
          {criticos > 0 && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-2 rounded-lg">
              🚨 {criticos} solicitud(es) con menos de 5 días
            </div>
          )}
          <a href={`/portal/demo`}
            className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition">
            🔗 Portal público ciudadano
          </a>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-slate-500 text-xs">Total solicitudes</p>
          <p className="text-3xl font-bold text-slate-800">{solicitudes?.length ?? 0}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-slate-500 text-xs">En proceso</p>
          <p className="text-3xl font-bold text-amber-600">{pendientes}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-slate-500 text-xs">Resueltas</p>
          <p className="text-3xl font-bold text-green-600">{solicitudes?.filter(s => s.estado === 'resuelto').length ?? 0}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              {['# Ticket', 'Tipo de Derecho', 'Titular (Hash)', 'Recibido', 'Vence', 'Días restantes', 'Estado', 'Acción'].map(h => (
                <th key={h} className="px-4 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {solicitudes?.length === 0 && (
              <tr><td colSpan={8} className="px-5 py-12 text-center text-slate-400">
                No hay solicitudes. Comparte el portal público con tus clientes.
              </td></tr>
            )}
            {solicitudes?.map(s => {
              const dias = getDiasRestantes(s.fecha_limite_legal)
              return (
                <tr key={s.id_solicitud} className="hover:bg-slate-50">
                  <td className="px-4 py-3.5 font-mono text-slate-500 text-xs">#{s.id_solicitud}</td>
                  <td className="px-4 py-3.5 font-medium text-slate-800">{s.tipo_derecho}</td>
                  <td className="px-4 py-3.5 font-mono text-xs text-slate-400" title="Hash SHA-256 (no se guarda la cédula real)">{s.cedula_titular_hash?.substring(0, 16)}...</td>
                  <td className="px-4 py-3.5 text-slate-600">{new Date(s.fecha_recepcion).toLocaleDateString('es-EC')}</td>
                  <td className="px-4 py-3.5 text-slate-600">{new Date(s.fecha_limite_legal).toLocaleDateString('es-EC')}</td>
                  <td className="px-4 py-3.5">
                    {s.estado === 'en_proceso' ? <CronometroChip dias={dias} /> : <span className="text-slate-400 text-xs">-</span>}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${s.estado === 'resuelto' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                      {s.estado === 'resuelto' ? 'Resuelto' : 'En proceso'}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    {s.estado === 'en_proceso' && (
                      <form action={marcarResuelto.bind(null, s.id_solicitud)}>
                        <button type="submit" className="text-xs bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg transition">
                          Marcar resuelto
                        </button>
                      </form>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}