import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { MercadoPagoConfig, Payment } from 'mercadopago'

// Inicializamos el cliente de Mercado Pago
const mpClient = new MercadoPagoConfig({ 
  accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN! 
})

// Creamos un cliente de Supabase con permisos de Service Role (bypass RLS) 
// para poder actualizar los estados de las cotizaciones de forma interna en el servidor.
// REGLA DE SEGURIDAD: Agrega SUPABASE_SERVICE_ROLE_KEY a tu .env.local
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') || searchParams.get('topic')
    const id = searchParams.get('data.id') || searchParams.get('id')

    // Solo procesamos eventos de tipo 'payment' (pagos)
    if (type === 'payment' && id) {
      const payment = new Payment(mpClient)
      
      // 1. Consultamos a Mercado Pago los detalles reales del pago usando su ID seguro
      const paymentData = await payment.get({ id })

      const status = paymentData.status // 'approved', 'pending', 'rejected', etc.
      const items = paymentData.additional_info?.items || []

      if (status === 'approved') {
        // 2. Iteramos los ítems cobrados en esta transacción
        for (const item of items) {
          // Si el ID del ítem coincide con un UUID de cotización (nuestro formato habitual)
          if (item.id && item.id.length === 36) { 
            
            // 3. Actualizamos el estado en la base de datos de Supabase
            const { error } = await supabaseAdmin
              .from('cotizaciones')
              .update({ estado: 'comprado' }) // O 'en_produccion'
              .eq('id', item.id)

            if (error) {
              console.error(`Error al actualizar cotización ${item.id}:`, error.message)
            } else {
              console.log(`Cotización ${item.id} marcada como comprada correctamente.`)
            }
          }
        }
      }
    }

    // Mercado Pago exige que respondamos siempre con un estado 200/201 
    // para confirmar que recibimos el webhook correctamente.
    return new NextResponse('OK', { status: 200 })

  } catch (error: any) {
    console.error('Error en el webhook de Mercado Pago:', error)
    // Devolvemos 200 de todas formas para que Mercado Pago no reintente infinitamente en caso de bug local
    return new NextResponse('Error procesado', { status: 200 })
  }
}