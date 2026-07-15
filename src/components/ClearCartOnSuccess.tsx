'use client'

import { useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { useCart } from '@/context/CartContext'

export default function ClearCartOnSuccess() {
  const searchParams = useSearchParams()
  const { clearCart } = useCart()

  useEffect(() => {
    // Mercado Pago añade parámetros como status o collection_status tras un pago exitoso
    const status = searchParams.get('status') || searchParams.get('collection_status')
    
    if (status === 'approved') {
      clearCart()
    }
  }, [searchParams, clearCart])

  return null // No renderiza nada visualmente, solo corre el efecto de limpieza
}