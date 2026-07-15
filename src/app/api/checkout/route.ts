import { NextResponse } from 'next/server'
import { MercadoPagoConfig, Preference } from 'mercadopago'

// Inicializamos Mercado Pago con tu Token privado
const client = new MercadoPagoConfig({ 
  accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN! 
})

export async function POST(request: Request) {
  try {
    const { items } = await request.json()

    // 1. Mapeamos los ítems que vienen del carrito al formato que exige Mercado Pago
    const itemsMercadoPago = items.map((item: any) => ({
      id: item.id,
      title: item.nombre,
      quantity: Number(item.cantidad),
      unit_price: Number(item.precio),
      currency_id: 'ARS',
      description: item.detalles || ''
    }))

    // 2. Detectamos dinámicamente el dominio (soporta localhost o tu web en producción)
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

    // 3. Configuramos las opciones de la preferencia
    const preferenceBody: any = {
      items: itemsMercadoPago,
      back_urls: {
        // Agregamos ?success=true para que ClearCartOnSuccess lo detecte y limpie el carrito
        success: `${siteUrl}/mi-panel?success=true`, 
        failure: `${siteUrl}/carrito?failure=true`,
        pending: `${siteUrl}/mi-panel?pending=true`,
      }
    }

    // 4. VALIDACIÓN DE AUTO_RETURN: Solo si la URL es HTTPS (producción) activamos el redireccionamiento automático
    // Evitamos que Mercado Pago chille en localhost (HTTP)
    if (siteUrl.startsWith('https')) {
      preferenceBody.auto_return = 'approved'
    }

    const preference = new Preference(client)
    const result = await preference.create({
      body: preferenceBody
    })

    // 5. Devolvemos la URL de pago para que el frontend redirija
    return NextResponse.json({ init_point: result.init_point })

  } catch (error: any) {
    console.error('Error al crear preferencia de Mercado Pago:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}