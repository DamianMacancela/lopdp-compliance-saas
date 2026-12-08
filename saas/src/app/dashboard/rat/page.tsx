import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'

export default async function RATPage() {
  const supabase = createClient()
  const { data: actividades } = await supabase
    .from('rat_actividades')
    .select('*')
    .order('fecha_actualizacion', { ascending: false })

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Registro de Actividades de Tratamiento</h1>
          <p className="text-slate-500 text-sm mt-1">Art. 40 LOPDP — {actividades?.length ?? 0} actividades registradas</p>
        </div>
        <Link href="/dashboard/rat/nueva"
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-medium transition">
          + Nueva Actividad
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              {['Activo / Proceso', 'Responsable', 'Categoría Datos', 'Base Leg.', 'Plazo Conserv.', 'EIPD'].map(h => (
                <th key={h} className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {actividades?.length === 0 && (
              <tr><td colSpan={6} className="px-5 py-12 text-center text-slate-400">
                Sin actividades. Usa el Discovery Engine o crea una manualmente.
              </td></tr>
            )}
            {actividades?.map(act => (
              <tr key={act.id} className={`hover:bg-slate-50 transition ${act.eipd_requerida ? 'border-l-4 border-red-400' : ''}`}>
                <td className="px-5 py-4 font-medium text-slate-800">{act.activo_informacion}</td>
                <td className="px-5 py-4 text-slate-600">{act.responsable_encargado}</td>
                <td className="px-5 py-4 text-slate-600">{act.categoria_datos}</td>
                <td className="px-5 py-4 text-slate-600 text-xs">{act.base_legitimadora}</td>
                <td className="px-5 py-4 text-slate-600">{act.plazo_conservacion}</td>
                <td className="px-5 py-4">
                  {act.eipd_requerida
                    ? <span className="bg-red-100 text-red-700 px-2.5 py-1 rounded-full text-xs font-medium">SÍ REQUERIDA</span>
                    : <span className="bg-green-100 text-green-700 px-2.5 py-1 rounded-full text-xs font-medium">No requerida</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
