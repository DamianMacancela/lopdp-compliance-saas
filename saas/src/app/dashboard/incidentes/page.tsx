import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'

function getDiasRestantesSPDP(fechaDeteccion: string) {
  const limite = new Date(new Date(fechaDeteccion).getTime() + 5 * 86400000)
  return Math.ceil((limite.getTime() - Date.now()) / 86400000)
}

export default async function IncidentesPage() {
  const supabase = createClient()
  const { data: incidentes } = await supabase
    .from('incidentes_brechas')
    .select('*')
    .order('fecha_deteccion', { ascending: false })

  const reportarIncidente = async (formData: FormData) => {
    'use server'
    const supabase = createClient()
    const alto_riesgo = formData.get('alto_riesgo') === 'on'
    await supabase.from('incidentes_brechas').insert({
      tipo_brecha: formData.get('tipo_brecha'),
      descripcion: formData.get('descripcion'),
      alto_riesgo_titulares: alto_riesgo,
      estado: 'investigacion',
    })
    redirect('/dashboard/incidentes')
  }

  const inputClass = "w-full bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Brechas de Seguridad</h1>
        <p className="text-slate-500 text-sm mt-1">Notificación a SPDP en máximo 5 días (si alto riesgo para titulares)</p>
      </div>

      {/* Formulario de reporte */}
      <div className="bg-red-50 border border-red-200 rounded-2xl p-6 mb-6">
        <h3 className="font-semibold text-red-800 mb-4">🚨 Reportar nueva brecha</h3>
        <form action={reportarIncidente} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-red-800 mb-1.5">Tipo de brecha *</label>
              <select name="tipo_brecha" required className={inputClass}>
                <option value="">Seleccionar...</option>
                <option>Confidencialidad (acceso no autorizado)</option>
                <option>Integridad (alteración de datos)</option>
                <option>Disponibilidad (pérdida de acceso)</option>
              </select>
            </div>
            <div className="flex items-center gap-3 pt-6">
              <input type="checkbox" name="alto_riesgo" id="alto_riesgo" className="w-4 h-4 accent-red-600" />
              <label htmlFor="alto_riesgo" className="text-sm font-medium text-red-800">
                ⚠️ Alto riesgo para los titulares (activa cronometro de 5 dias a SPDP)
              </label>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-red-800 mb-1.5">Descripción de la brecha *</label>
            <textarea name="descripcion" required rows={3} className={inputClass}
              placeholder="Describe qué ocurrió, qué datos se vieron afectados y las medidas inmediatas tomadas" />
          </div>
          <button type="submit" className="bg-red-600 hover:bg-red-700 text-white px-6 py-2.5 rounded-xl font-medium transition">
            Registrar Incidente
          </button>
        </form>
      </div>

      {/* Lista de incidentes */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              {['Tipo', 'Descripción', 'Detectado', 'Plazo SPDP', 'Alto Riesgo', 'Estado'].map(h => (
                <th key={h} className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {incidentes?.length === 0 && (
              <tr><td colSpan={6} className="px-5 py-12 text-center text-slate-400">No hay incidentes registrados. 🎉</td></tr>
            )}
            {incidentes?.map(inc => {
              const dias = getDiasRestantesSPDP(inc.fecha_deteccion)
              return (
                <tr key={inc.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4 font-medium text-slate-800 text-xs">{inc.tipo_brecha}</td>
                  <td className="px-5 py-4 text-slate-600 max-w-xs truncate" title={inc.descripcion}>{inc.descripcion}</td>
                  <td className="px-5 py-4 text-slate-600">{new Date(inc.fecha_deteccion).toLocaleDateString('es-EC')}</td>
                  <td className="px-5 py-4">
                    {inc.alto_riesgo_titulares && inc.estado === 'investigacion'
                      ? dias > 0
                        ? <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${dias <= 2 ? 'bg-red-100 text-red-700 animate-pulse' : 'bg-amber-100 text-amber-700'}`}>🚨 {dias} días</span>
                        : <span className="bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full text-xs">Vencido</span>
                      : <span className="text-slate-300 text-xs">N/A</span>
                    }
                  </td>
                  <td className="px-5 py-4">
                    {inc.alto_riesgo_titulares
                      ? <span className="bg-red-100 text-red-700 px-2 py-1 rounded-full text-xs">🚨 SÍ</span>
                      : <span className="bg-slate-100 text-slate-500 px-2 py-1 rounded-full text-xs">No</span>}
                  </td>
                  <td className="px-5 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${inc.estado === 'investigacion' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>
                      {inc.estado}
                    </span>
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