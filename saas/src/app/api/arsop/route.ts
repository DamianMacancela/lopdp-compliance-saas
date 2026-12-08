import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { createHash } from 'crypto'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

function validarCedulaEc(cedula: string): boolean {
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

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { tenant_id, cedula_titular, tipo_solicitud } = body

    if (!tenant_id || !cedula_titular || !tipo_solicitud) {
      return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 })
    }

    if (!validarCedulaEc(cedula_titular)) {
      return NextResponse.json({ error: 'Cédula ecuatoriana inválida (Algoritmo Módulo 10)' }, { status: 400 })
    }

    // Hash SHA-256: NUNCA se persiste la cédula en claro (Art. 11 LOPDP - Minimización)
    const cedulaHash = createHash('sha256').update(cedula_titular).digest('hex')

    const fechaSolicitud = new Date()
    const fechaLimite = new Date(fechaSolicitud.getTime() + 15 * 24 * 60 * 60 * 1000)

    const { data, error } = await supabaseAdmin
      .from('arsop_solicitudes')
      .insert({
        tipo_derecho: tipo_solicitud,
        cedula_titular_hash: cedulaHash,
        estado: 'en_proceso',
        fecha_limite_legal: fechaLimite.toISOString(),
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({
      success: true,
      message: 'Solicitud registrada. Plazo legal de 15 días término iniciado.',
      ticket: data,
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}