import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

// Endpoint al que el discovery_agent.py envia los hallazgos
export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Token requerido' }, { status: 401 })
    }

    const body = await request.json()
    const { tenant_id, hallazgos } = body

    if (!tenant_id || !hallazgos || !Array.isArray(hallazgos)) {
      return NextResponse.json({ error: 'Payload invalido' }, { status: 400 })
    }

    // Crear actividades RAT pre-llenadas basadas en los hallazgos del agente
    const actividades = hallazgos.map((h: any) => ({
      activo_informacion: `${h.tabla}.${h.columna} (descubierto automáticamente)`,
      responsable_encargado: 'Por asignar',
      categoria_titulares: 'Por clasificar',
      categoria_datos: `Datos identificativos (${h.tipo_identificador})`,
      base_legitimadora: 'Por determinar',
      finalidad: 'Por documentar',
      plazo_conservacion: 'Por definir',
      medidas_seguridad: 'Por auditar',
      hash_integridad: h.hash_sha256,
      eipd_requerida: false,
    }))

    const { data, error } = await supabaseAdmin
      .from('rat_actividades')
      .insert(actividades)
      .select()

    if (error) throw error

    return NextResponse.json({
      success: true,
      message: `${actividades.length} hallazgos importados al RAT.`,
      registros_creados: data?.length,
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}