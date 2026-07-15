'use client'

import { useCart } from '@/context/CartContext'
import { useRouter } from 'next/navigation'

interface BotonProps {
  id: string
  nombre: string
  precio: number
  detalles: string
}

export default function BotonAgregarCotizacion({ id, nombre, precio, detalles }: BotonProps) {
  const { addToCart } = useCart()
  const router = useRouter()

  const handleAgregar = () => {
    addToCart({
      id: id,
      nombre: `Impresión 3D: ${nombre}`,
      precio: Number(precio),
      cantidad: 1,
      tipo: 'cotizacion',
      detalles: detalles
    })

    alert('¡Cotización añadida al carrito con éxito!')
    router.push('/carrito')
  }

  return (
    <button
      onClick={handleAgregar}
      className="px-4 py-2 bg-slate-950 hover:bg-blue-600 text-white rounded-xl text-xs font-bold transition shadow-md shadow-slate-950/10 active:scale-95"
    >
      🛒 Añadir al Carrito
    </button>
  )
}