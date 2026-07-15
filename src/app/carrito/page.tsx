'use client'

import { useCart } from '@/context/CartContext'
import Link from 'next/link'
import { useState } from 'react'

export default function CarritoPage() {
  const { cart, removeFromCart, clearCart } = useCart()
  const [isPaying, setIsPaying] = useState(false)

  // Calculamos el subtotal de la compra
  const subtotal = cart.reduce((acc, item) => acc + item.precio * item.cantidad, 0)

  const handleCheckout = async () => {
    if (cart.length === 0) return
    setIsPaying(true)

    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ items: cart }),
      })

      const data = await response.json()

      if (data.init_point) {
        // Redirigimos a la pasarela de Mercado Pago
        window.location.href = data.init_point
      } else {
        throw new Error(data.error || 'No se pudo generar la preferencia de pago.')
      }
    } catch (error: any) {
      console.error(error)
      alert(error.message || 'Hubo un error al iniciar el pago. Reintentá nuevamente.')
    } finally {
      setIsPaying(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between selection:bg-blue-500 selection:text-white">
      
      {/* Navbar Minimalista */}
      <nav className="sticky top-0 z-50 bg-white/85 backdrop-blur-md border-b border-slate-200/80 py-4 px-6 sm:px-8">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <Link href="/" className="text-2xl font-black text-slate-950 tracking-tight hover:opacity-90 transition">
            ARKHAM<span className="text-blue-600">LABS3D</span>
          </Link>
          <Link href="/" className="text-sm font-bold text-slate-600 hover:text-slate-900 transition">
            ← Seguir Comprando
          </Link>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-12 flex-grow w-full space-y-8">
        <div>
          <h1 className="text-3xl font-black text-slate-950 tracking-tight">Tu Carrito</h1>
          <p className="text-sm text-slate-500 font-medium">Revisá tus productos de catálogo y piezas cotizadas antes de pagar.</p>
        </div>

        {cart.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 max-w-md mx-auto space-y-4 shadow-sm">
            <span className="text-5xl block">🛒</span>
            <h2 className="text-lg font-bold text-slate-900">Tu carrito está vacío</h2>
            <p className="text-xs text-slate-500 font-medium leading-relaxed">
              Explorá nuestro catálogo de piezas o subí tu archivo STL para que te lo presupuestemos.
            </p>
            <div className="pt-2">
              <Link 
                href="/" 
                className="inline-block px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-bold transition shadow-md shadow-blue-600/10"
              >
                Ir al Catálogo
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            {/* LISTADO DE PRODUCTOS (COLUMNA IZQUIERDA - toma 2 slots) */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Productos</span>
                <button 
                  onClick={clearCart}
                  className="text-xs font-bold text-red-500 hover:text-red-600 transition"
                >
                  Vaciar Carrito
                </button>
              </div>

              <div className="space-y-4">
                {cart.map((item) => (
                  <div 
                    key={item.id} 
                    className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200/80 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-slate-300 transition duration-200"
                  >
                    <div className="space-y-1.5 flex-grow">
                      {/* Badge dinámico de tipo de producto */}
                      <span className={`inline-block px-2.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${
                        item.tipo === 'cotizacion' 
                          ? 'bg-blue-50 text-blue-700 border border-blue-100' 
                          : 'bg-purple-50 text-purple-700 border border-purple-100'
                      }`}>
                        {item.tipo === 'cotizacion' ? 'Impresión Personalizada' : 'Producto de Catálogo'}
                      </span>

                      <h3 className="font-extrabold text-slate-900 text-base leading-tight">
                        {item.nombre}
                      </h3>
                      
                      {item.detalles && (
                        <p className="text-xs text-slate-500 font-semibold leading-normal">
                          {item.detalles}
                        </p>
                      )}
                      
                      <p className="text-xs text-slate-400 font-medium">
                        Cantidad: <span className="font-bold text-slate-700">{item.cantidad}</span>
                      </p>
                    </div>
                    
                    <div className="flex sm:flex-col justify-between sm:justify-center items-center sm:items-end w-full sm:w-auto border-t sm:border-0 pt-3 sm:pt-0 border-slate-100 gap-2">
                      <span className="font-black text-slate-950 text-lg">
                        ${(item.precio * item.cantidad).toLocaleString('es-AR')}
                      </span>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-xs font-bold text-red-500 hover:text-red-600 transition-colors duration-150"
                      >
                        Remover
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* RESUMEN DE COMPRA (COLUMNA DERECHA - toma 1 slot) */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-md shadow-slate-100/50 space-y-6 lg:sticky lg:top-24">
              <h2 className="text-lg font-black text-slate-950 border-b border-slate-100 pb-3">Resumen de Compra</h2>
              
              <div className="space-y-3.5 text-sm">
                <div className="flex justify-between text-slate-500 font-medium">
                  <span>Productos ({cart.length})</span>
                  <span>${subtotal.toLocaleString('es-AR')}</span>
                </div>
                <div className="flex justify-between text-slate-500 font-medium">
                  <span>Envío</span>
                  <span className="text-emerald-600 font-bold">A coordinar</span>
                </div>
                <div className="border-t border-slate-100 pt-3.5 flex justify-between items-end">
                  <span className="font-bold text-slate-900">Monto Total</span>
                  <span className="text-2xl font-black text-slate-950">
                    ${subtotal.toLocaleString('es-AR')}
                  </span>
                </div>
              </div>

              {/* Botón de Pago Principal */}
              <button
                onClick={handleCheckout}
                disabled={isPaying}
                className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-sm tracking-wide transition-all duration-200 shadow-lg shadow-blue-600/20 disabled:bg-slate-300 flex justify-center items-center gap-2"
              >
                {isPaying ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Procesando pago...
                  </>
                ) : (
                  'Proceder al Pago 🚀'
                )}
              </button>

              {/* Información de Confianza */}
              <div className="bg-slate-50 border border-slate-150 rounded-xl p-3.5 text-[11px] text-slate-500 space-y-2">
                <div className="flex items-center gap-2 font-bold text-slate-700">
                  <span>🔒</span> Pago 100% Seguro
                </div>
                <p className="leading-relaxed font-medium">
                  Procesamos tus transacciones utilizando la tecnología segura de **Mercado Pago**. No guardamos datos de tus tarjetas.
                </p>
              </div>
            </div>

          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200/80 py-6 text-center text-xs text-slate-400 font-semibold">
        © {new Date().getFullYear()} Arkham Labs 3D.
      </footer>

    </div>
  )
}