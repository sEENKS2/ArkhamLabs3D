import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function TiendaPage() {
  const supabase = await createClient()

  // Traemos los productos activos desde Supabase en el servidor
  const { data: productos, error } = await supabase
    .from('productos')
    .select(`
      id,
      nombre,
      descripcion,
      precio_base,
      imagen_url,
      materiales(nombre),
      colores(nombre)
    `)
    .eq('activo', true)

  if (error) {
    console.error('Error cargando productos:', error)
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between selection:bg-blue-500 selection:text-white">
      
      {/* Navbar Minimalista / Transparente Flotante */}
      <nav className="sticky top-0 z-50 bg-white/85 backdrop-blur-md border-b border-slate-200/80 py-4 px-6 sm:px-8 transition-all">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <Link href="/" className="text-2xl font-black text-slate-950 tracking-tight hover:opacity-90 transition">
            ARKHAM<span className="text-blue-600">LABS3D</span>
          </Link>
          <div className="flex items-center space-x-6">
            <Link 
              href="/mi-panel/cotizar" 
              className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition"
            >
              Cotizar Pieza
            </Link>
            <Link 
              href="/mi-panel" 
              className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition"
            >
              Mi Panel
            </Link>
            <Link 
              href="/carrito" 
              className="relative px-4 py-2 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-sm font-bold transition-all duration-250 flex items-center gap-2 shadow-md shadow-slate-950/10 active:scale-95"
            >
              <span>🛒</span> Ver Carrito
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section Tecnológico */}
      <header className="relative bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950 text-white py-24 px-6 text-center overflow-hidden">
        {/* Decoración geométrica abstracta de fondo */}
        <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:30px_30px]" />
        
        <div className="relative max-w-3xl mx-auto space-y-6">
          <span className="inline-block px-3 py-1 bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-bold uppercase tracking-widest rounded-full">
            Tecnología y Precisión 3D
          </span>
          <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-none">
            Impresiones Profesionales <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">
              a Medida
            </span>
          </h1>
          <p className="text-base sm:text-lg text-slate-300 font-medium max-w-2xl mx-auto leading-relaxed">
            Subí tu propio modelo digital STL para que lo presupuestemos u ordená piezas premium listas para usar directamente desde nuestro catálogo exclusivo.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row justify-center gap-4">
            <Link 
              href="/mi-panel/cotizar" 
              className="px-6 py-3.5 bg-blue-600 hover:bg-blue-500 font-bold rounded-xl transition duration-200 shadow-lg shadow-blue-600/30 active:scale-98"
            >
              Solicitar Cotización STL
            </Link>
            <a 
              href="#catalogo" 
              className="px-6 py-3.5 bg-white/5 hover:bg-white/10 font-bold rounded-xl border border-white/15 transition duration-200 backdrop-blur-sm"
            >
              Explorar Catálogo
            </a>
          </div>
        </div>
      </header>

      {/* Catálogo de Productos */}
      <main id="catalogo" className="max-w-6xl mx-auto px-6 py-20 flex-grow w-full space-y-12">
        <div className="text-center sm:text-left space-y-2">
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">
            Productos Destacados
          </h2>
          <p className="text-sm text-slate-500 font-medium">
            Diseños optimizados con especificaciones ideales de impresión.
          </p>
        </div>

        {!productos || productos.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
            <p className="text-slate-400 text-sm font-medium">Próximamente cargaremos nuevos productos al catálogo.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {productos.map((prod) => (
              <div 
                key={prod.id} 
                className="group bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden hover:shadow-xl hover:shadow-slate-200/50 hover:border-slate-300/80 transition-all duration-300 flex flex-col justify-between hover:scale-[1.01]"
              >
                {/* Imagen del Producto con zoom en hover */}
                {prod.imagen_url && (
                  <div className="h-56 overflow-hidden bg-slate-100 relative">
                    <img 
                      src={prod.imagen_url} 
                      alt={prod.nombre} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {/* Badge sutil de Material en la imagen */}
                    <span className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-sm text-white px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider">
                      {(prod as any).materiales?.nombre || 'PLA'}
                    </span>
                  </div>
                )}
                
                {/* Cuerpo de la tarjeta */}
                <div className="p-6 flex-grow flex flex-col justify-between space-y-6">
                  <div className="space-y-2">
                    <h3 className="font-extrabold text-slate-900 text-lg leading-snug group-hover:text-blue-600 transition-colors duration-200">
                      {prod.nombre}
                    </h3>
                    <p className="text-xs text-slate-500 font-medium line-clamp-3 leading-relaxed">
                      {prod.descripcion}
                    </p>
                  </div>

                  <div className="flex justify-between items-end pt-4 border-t border-slate-100">
                    <div className="flex flex-col">
                      <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Precio</span>
                      <span className="text-2xl font-black text-slate-950">${prod.precio_base.toLocaleString('es-AR')}</span>
                    </div>
                    {/* Detalle visual de color */}
                    <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
                      🎨 {(prod as any).colores?.nombre || 'Default'}
                    </span>
                  </div>
                </div>

                <div className="px-6 pb-6">
                  <Link 
                    href={`/productos/${prod.id}`}
                    className="block text-center w-full py-3 bg-slate-950 hover:bg-blue-600 text-white rounded-xl text-sm font-bold transition-all duration-200 active:scale-98"
                  >
                    Ver Detalles
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200/80 py-12 text-center">
        <div className="max-w-6xl mx-auto px-6 space-y-4">
          <p className="text-lg font-black text-slate-950 tracking-tight">
            ARKHAM<span className="text-blue-600">LABS3D</span>
          </p>
          <p className="text-xs text-slate-400 font-medium">
            © {new Date().getFullYear()} Arkham Labs 3D. Todos los derechos reservados.
          </p>
        </div>
      </footer>

    </div>
  )
}