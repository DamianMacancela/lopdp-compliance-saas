'use client'

import { useState } from 'react'

const CATEGORIAS = [
  { label: 'Datos identificativos', base: 2 },
  { label: 'Datos financieros', base: 3 },
  { label: 'Datos de salud', base: 5 },
  { label: 'Datos biométricos', base: 5 },
  { label: 'Datos de menores', base: 5 },
  { label: 'Datos penales', base: 5 },
  { label: 'Datos de geolocalización', base: 3 },
]

export default function EIPDPage() {
  const [probabilidad, setProbabilidad] = useState(1)
  const [impacto, setImpacto] = useState(1)
  const [activo, setActivo] = useState('')
  const [categoria, setCategoria] = useState('')
  const [volumen, setVolumen] = useState<'bajo' | 'medio' | 'alto'>('bajo')

  const riesgo = probabilidad * impacto
  const volumenFactor = volumen === 'alto' ? 1.5 : volumen === 'medio' ? 1.2 : 1
  const riesgoFinal = Math.round(riesgo * volumenFactor)
  const eipdRequerida = riesgoFinal >= 15

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Evaluación de Impacto (EIPD)</h1>
        <p className="text-slate-500 text-sm mt-1">Res. SPDP-SPD-2025-0003-R — Umbral EIPD obligatoria: Riesgo ≥ 15</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-8 space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Activo / Proceso a evaluar</label>
          <input value={activo} onChange={e => setActivo(e.target.value)}
            className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Ej. Sistema de historial clínico" />
        </div>

        <div className="grid grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Categoría de datos</label>
            <select value={categoria} onChange={e => setCategoria(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Seleccionar...</option>
              {CATEGORIAS.map(c => <option key={c.label}>{c.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Volumen de titulares</label>
            <select value={volumen} onChange={e => setVolumen(e.target.value as any)}
              className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="bajo">{"< 500 titulares"}</option>
              <option value="medio">500 — 10,000 titulares</option>
              <option value="alto">{"> 10,000 titulares"}</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Probabilidad de ocurrencia: <strong>{probabilidad}</strong></label>
            <input type="range" min={1} max={5} value={probabilidad} onChange={e => setProbabilidad(+e.target.value)}
              className="w-full accent-blue-600" />
            <div className="flex justify-between text-xs text-slate-400 mt-1">
              <span>Muy baja</span><span>Muy alta</span>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Impacto potencial: <strong>{impacto}</strong></label>
            <input type="range" min={1} max={5} value={impacto} onChange={e => setImpacto(+e.target.value)}
              className="w-full accent-blue-600" />
            <div className="flex justify-between text-xs text-slate-400 mt-1">
              <span>Muy bajo</span><span>Muy alto</span>
            </div>
          </div>
        </div>

        {/* Resultado */}
        <div className={`rounded-2xl p-6 border-2 ${eipdRequerida ? 'bg-red-50 border-red-300' : 'bg-green-50 border-green-300'}`}>
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm font-medium text-slate-600">Riesgo calculado (P × I × Factor volumen)</p>
              <p className={`text-5xl font-black mt-1 ${eipdRequerida ? 'text-red-600' : 'text-green-600'}`}>{riesgoFinal}</p>
              <p className="text-xs text-slate-500 mt-1">{probabilidad} × {impacto} × {volumenFactor} = {riesgoFinal}</p>
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-slate-600 mb-2">Dictamen</p>
              <div className={`text-3xl font-bold px-6 py-4 rounded-xl ${eipdRequerida ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                {eipdRequerida ? '🚨 EIPD OBLIGATORIA' : '✅ No requerida'}
              </div>
            </div>
          </div>
          {eipdRequerida && (
            <div className="mt-4 p-4 bg-red-100 rounded-xl">
              <p className="text-red-800 text-sm font-medium">⚠️ El tratamiento supera el umbral establecido en la Res. SPDP-SPD-2025-0003-R (Riesgo ≥ 15).</p>
              <p className="text-red-700 text-sm mt-1">Debe realizarse una Evaluación de Impacto en la Protección de Datos antes de iniciar el tratamiento. Se recomienda usar la PIA Tool de la CNIL (gratuita y offline).</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}