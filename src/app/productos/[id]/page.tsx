'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { useCart } from '@/context/CartContext'
import Link from 'next/link'

export default function DetalleProductoPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const supabase = createClient()
  const { addToCart } = useCart()
  const router = useRouter()

  const [producto, setProducto] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadProducto() {
      const { data, error } = await supabase
        .from('productos')
        .select(`
          id,
          nombre,
          descripcion,
          precio_base,
          imagen_url,
          materiales(nombre),
          colores(nombre, codigo_hex)
        `)
        .eq('id', resolvedParams.id)
        .single()

      if (error) {
        console.error('Error cargando producto:', error)
      } else {
        setProducto(data)
      }
      setLoading(false)
    }
    loadProducto()
  }, [resolvedParams.id])

  const handleAgregarAlCarrito = () => {
    if (!producto) return

    const materialFijo = producto.materiales?.nombre || 'PLA Standard'
    const colorFijo = producto.colores?.nombre || 'Negro'

    addToCart({
      id: producto.id,
      nombre: producto.nombre,
      precio: Number(producto.precio_base),
      cantidad: 1,
      tipo: 'catalogo',
      detalles: `Material: ${materialFijo} | Color: ${colorFijo}`
    })

    alert(`¡${producto.nombre} añadido al carrito!`)
    router.push('/carrito')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-slate-500 font-semibold text-sm">Cargando especificaciones...</p>
        </div>
      </div>
    )
  }

  if (!producto) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center bg-white p-8 rounded-2xl border border-slate-200 shadow-sm max-w-sm">
          <span className="text-4xl">⚠️</span>
          <p className="text-slate-800 font-bold mt-4">No pudimos encontrar el producto solicitado.</p>
          <Link href="/" className="mt-4 inline-block text-sm font-bold text-blue-600 hover:text-blue-500 underline">
            Volver a la tienda
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between selection:bg-blue-500 selection:text-white">
      
      {/* Navbar de Retorno */}
      <nav className="sticky top-0 z-50 bg-white/85 backdrop-blur-md border-b border-slate-200/80 py-4 px-6 sm:px-8">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <Link 
            href="/" 
            className="text-sm font-bold text-slate-600 hover:text-slate-900 transition flex items-center gap-1.5"
          >
            ← Volver a la Tienda
          </Link>
          <Link 
            href="/carrito" 
            className="text-sm font-bold text-slate-600 hover:text-blue-600 transition flex items-center gap-1"
          >
            🛒 Mi Carrito
          </Link>
        </div>
      </nav>

      {/* Bloque Principal del Producto */}
      <main className="max-w-4xl mx-auto px-6 py-12 flex-grow w-full">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden grid grid-cols-1 md:grid-cols-2 gap-8 p-6 md:p-10">
          
          {/* Contenedor de la Imagen */}
          <div className="relative h-80 md:h-[450px] bg-slate-100 rounded-xl overflow-hidden border border-slate-200/60 group">
            {producto.imagen_url ? (
              <img 
                src={producto.imagen_url} 
                alt={producto.nombre} 
                className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-2">
                <span className="text-3xl">📦</span>
                <span className="text-xs font-semibold">Sin imagen disponible</span>
              </div>
            )}
          </div>

          {/* Información Técnica y Panel de Compra */}
          <div className="flex flex-col justify-between space-y-6">
            
            {/* Detalles descriptivos */}
            <div className="space-y-4">
              <span className="inline-block px-2.5 py-0.5 bg-indigo-50 border border-indigo-100 text-indigo-700 text-[10px] font-black uppercase tracking-wider rounded">
                Catálogo Fijo
              </span>
              <h1 className="text-3xl font-black text-slate-950 leading-tight tracking-tight">
                {producto.nombre}
              </h1>
              <p className="text-sm text-slate-500 font-medium leading-relaxed">
                {producto.descripcion}
              </p>

              {/* Ficha técnica cerrada de Material y Color */}
              <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-5 space-y-3.5">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
                  Especificaciones de Impresión
                </span>
                
                <div className="flex justify-between items-center text-sm border-b border-slate-200/60 pb-2">
                  <span className="text-slate-500 font-medium">Material Utilizado:</span>
                  <span className="font-bold text-slate-900 bg-white border border-slate-200 px-2.5 py-1 rounded-lg text-xs">
                    {producto.materiales?.nombre || 'PLA Premium'}
                  </span>
                </div>

                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-500 font-medium">Color Fijo de Fabrica:</span>
                  <span className="flex items-center gap-1.5 font-bold text-slate-900 bg-white border border-slate-200 px-2.5 py-1 rounded-lg text-xs">
                    {producto.colores?.codigo_hex && (
                      <span 
                        className="w-3.5 h-3.5 rounded-full border border-slate-300 block"
                        style={{ backgroundColor: producto.colores.codigo_hex }}
                      />
                    )}
                    {producto.colores?.nombre || 'Negro Mate'}
                  </span>
                </div>
              </div>
            </div>

            {/* Caja de Checkout */}
            <div className="space-y-4 pt-6 border-t border-slate-100">
              <div className="flex justify-between items-end">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Precio Final</span>
                  <span className="text-3xl font-black text-slate-950">
                    ${producto.precio_base.toLocaleString('es-AR')}
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 font-semibold italic">
                  Iva incluido / Pago con Mercado Pago
                </span>
              </div>

              <button
                onClick={handleAgregarAlCarrito}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white py-3.5 px-4 rounded-xl font-bold text-sm tracking-wide transition shadow-lg shadow-blue-600/20 active:scale-98"
              >
                Añadir al Carrito 🛒
              </button>
            </div>

          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-400 font-semibold">
        © {new Date().getFullYear()} Arkham Labs 3D.
      </footer>

    </div>
  )
}