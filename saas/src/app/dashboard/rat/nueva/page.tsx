import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'

export default function NuevaActividadPage() {
  const guardarActividad = async (formData: FormData) => {
    'use server'
    const supabase = createClient()

    const probabilidad = parseInt(formData.get('probabilidad') as string)
    const impacto = parseInt(formData.get('impacto') as string)
    const riesgo = probabilidad * impacto
    const eipd_requerida = riesgo >= 15

    const { error } = await supabase.from('rat_actividades').insert({
      activo_informacion: formData.get('activo_informacion'),
      responsable_encargado: formData.get('responsable_encargado'),
      categoria_titulares: formData.get('categoria_titulares'),
      categoria_datos: formData.get('categoria_datos'),
      base_legitimadora: formData.get('base_legitimadora'),
      finalidad: formData.get('finalidad'),
      plazo_conservacion: formData.get('plazo_conservacion'),
      medidas_seguridad: formData.get('medidas_seguridad'),
      transferencias: formData.get('transferencias'),
      eipd_requerida,
    })

    if (error) redirect('/dashboard/rat?error=' + error.message)
    redirect('/dashboard/rat')
  }

  const inputClass = "w-full bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
  const labelClass = "block text-sm font-medium text-slate-700 mb-1.5"

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Nueva Actividad de Tratamiento</h1>
        <p className="text-slate-500 text-sm mt-1">Complete todos los campos del RAT según el Art. 40 LOPDP</p>
      </div>

      <form action={guardarActividad} className="bg-white rounded-2xl border border-slate-200 p-8 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={labelClass}>Activo / Proceso *</label>
            <input name="activo_informacion" required placeholder="Ej. Nómina de empleados" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Responsable / Encargado *</label>
            <input name="responsable_encargado" required placeholder="Ej. RRHH" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Categoría de Titulares *</label>
            <input name="categoria_titulares" required placeholder="Ej. Empleados, Clientes" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Categoría de Datos *</label>
            <select name="categoria_datos" required className={inputClass}>
              <option value="">Seleccionar...</option>
              <option>Datos identificativos</option>
              <option>Datos financieros</option>
              <option>Datos de salud</option>
              <option>Datos biométricos</option>
              <option>Datos de geolocalización</option>
              <option>Datos de menores</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Base Legitimadora *</label>
            <select name="base_legitimadora" required className={inputClass}>
              <option value="">Seleccionar...</option>
              <option>Consentimiento (Art. 10)</option>
              <option>Relación contractual (Art. 12)</option>
              <option>Obligación legal (Art. 13)</option>
              <option>Interés vital (Art. 14)</option>
              <option>Interés público (Art. 15)</option>
              <option>Interés legítimo (Art. 16)</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Plazo de Conservación *</label>
            <input name="plazo_conservacion" required placeholder="Ej. 7 años según Código de Trabajo" className={inputClass} />
          </div>
        </div>

        <div>
          <label className={labelClass}>Finalidad del Tratamiento *</label>
          <textarea name="finalidad" required rows={2} placeholder="Describe el propósito del tratamiento" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Medidas de Seguridad *</label>
          <textarea name="medidas_seguridad" required rows={2} placeholder="Ej. Cifrado AES-256, acceso por roles, logs de auditoría" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Transferencias a terceros (opcional)</label>
          <input name="transferencias" placeholder="Ej. Proveedor nómina (Ecuador)" className={inputClass} />
        </div>

        <div className="border-t border-slate-100 pt-5">
          <p className="text-sm font-semibold text-slate-700 mb-4">Evaluación de Riesgo EIPD (Res. SPDP-SPD-2025-0003-R)</p>
          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className={labelClass}>Probabilidad (1-5) *</label>
              <select name="probabilidad" required className={inputClass}>
                {[1,2,3,4,5].map(n => <option key={n} value={n}>{n} — {['Muy baja','Baja','Media','Alta','Muy alta'][n-1]}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Impacto (1-5) *</label>
              <select name="impacto" required className={inputClass}>
                {[1,2,3,4,5].map(n => <option key={n} value={n}>{n} — {['Muy bajo','Bajo','Medio','Alto','Muy alto'][n-1]}</option>)}
              </select>
            </div>
          </div>
          <p className="text-xs text-slate-400 mt-2">ℹ️ Riesgo = P × I. Si Riesgo ≥ 15, la EIPD será marcada como requerida automáticamente.</p>
        </div>

        <div className="flex gap-4 pt-2">
          <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-medium transition">
            Guardar Actividad
          </button>
          <a href="/dashboard/rat" className="border border-slate-200 hover:bg-slate-50 text-slate-600 px-8 py-3 rounded-xl font-medium transition">
            Cancelar
          </a>
        </div>
      </form>
    </div>
  )
}
