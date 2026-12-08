'use client'

import { useState } from 'react'

const TIPOS_DERECHO = ['Acceso', 'Rectificación', 'Supresión', 'Oposición', 'Portabilidad', 'Limitación']

function validarCedula(cedula: string): boolean {
  if (!cedula || cedula.length !== 10 || !/^\d+$/.test(cedula)) return false
  const provincia = parseInt(cedula.slice(0, 2))
  if (!((provincia >= 1 && provincia <= 24) || provincia === 30)) return false
  if (parseInt(cedula[2]) >= 6) return false
  const coefs = [2, 1, 2, 1, 2, 1, 2, 1, 2]
  let suma = 0
  for (let i = 0; i < 9; i++) {
    let p = parseInt(cedula[i]) * coefs[i]
    if (p >= 10) p -= 9
    suma += p
  }
  return (10 - (suma % 10)) % 10 === parseInt(cedula[9])
}

export default function PortalARSOPPage({ params }: { params: { tenant_id: string } }) {
  const [cedula, setCedula] = useState('')
  const [tipo, setTipo] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [enviado, setEnviado] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [ticketId, setTicketId] = useState('')

  const cedulaValida = validarCedula(cedula)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!cedulaValida) { setError('La cédula ingresada no es válida (Algoritmo Ecuatoriano).'); return }
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/arsop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tenant_id: params.tenant_id, cedula_titular: cedula, tipo_solicitud: tipo, descripcion }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setTicketId(`#${data.ticket?.id_solicitud ?? 'OK'}`)
      setEnviado(true)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  if (enviado) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-10 max-w-md text-center">
          <div className="text-6xl mb-4">✅</div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Solicitud recibida</h2>
          <p className="text-slate-600 mb-4">Ticket {ticketId}. La empresa tiene <strong>15 días término</strong> para responder a su solicitud de {tipo} conforme al Art. 31 de la LOPDP.</p>
          <div className="bg-blue-50 rounded-xl p-4 text-left">
            <p className="text-blue-800 text-sm font-medium">Sus derechos están protegidos por:</p>
            <p className="text-blue-700 text-xs mt-1">LOPDP — Ley Orgánica de Protección de Datos Personales (R.O. 459, 26/05/2021)</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 py-16 px-4">
      <div className="max-w-lg mx-auto">
        <div className="text-center mb-8">
          <span className="text-4xl">🛡️</span>
          <h1 className="text-2xl font-bold text-slate-800 mt-3">Portal de Ejercicio de Derechos</h1>
          <p className="text-slate-500 mt-1">Ejercicio de derechos ARSOP+ — LOPDP Ecuador</p>
        </div>
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-8 space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Número de cédula *</label>
            <input value={cedula} onChange={e => setCedula(e.target.value)} maxLength={10}
              placeholder="10 dígitos" required
              className={`w-full border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 ${cedula.length === 10 ? (cedulaValida ? 'border-green-400 focus:ring-green-400' : 'border-red-400 focus:ring-red-400') : 'border-slate-200 focus:ring-blue-500'}`} />
            {cedula.length === 10 && (
              <p className={`text-xs mt-1 ${cedulaValida ? 'text-green-600' : 'text-red-600'}`}>
                {cedulaValida ? '✅ Cédula válida' : '❌ Cédula inválida'}
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Tipo de derecho a ejercer *</label>
            <select value={tipo} onChange={e => setTipo(e.target.value)} required
              className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Seleccionar tipo...</option>
              {TIPOS_DERECHO.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Descripción de la solicitud *</label>
            <textarea value={descripcion} onChange={e => setDescripcion(e.target.value)} rows={3} required
              placeholder="Describa claramente su solicitud..."
              className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">{error}</div>}
          <button type="submit" disabled={loading || !cedulaValida}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-semibold py-3 rounded-xl transition">
            {loading ? 'Enviando...' : 'Enviar Solicitud'}
          </button>
          <p className="text-xs text-slate-400 text-center">Su cédula no será almacenada en claro. Se guardará únicamente un hash SHA-256 (minimización, Art. 11 LOPDP).</p>
        </form>
      </div>
    </div>
  )
}