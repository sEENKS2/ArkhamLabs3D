import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import ClearCartOnSuccess from '@/components/ClearCartOnSuccess'
import BotonAgregarCotizacion from '@/components/BotonAgregarCotizacion'
import BotonLogout from '@/components/BotonLogout'
import BotonAccesoAdmin from '@/components/BotonAccesoAdmin'

export const dynamic = 'force-dynamic'

export default async function MiPanelPage() {
  const supabase = await createClient()

  // 1. Verificamos si el usuario tiene una sesión activa
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  // 2. Traemos las cotizaciones asociadas a este usuario de forma segura
  const { data: cotizaciones, error } = await supabase
    .from('cotizaciones')
    .select(`
      id,
      created_at,
      estado,
      precio_presupuestado,
      file_url,
      notas_cliente,
      materiales(nombre),
      colores(nombre)
    `)
    .eq('usuario_id', user.id)
    .order('created_at', { ascending: false })

if (error) {
    console.error('Error cargando cotizaciones:', error)
  }

  // Por esto (así leemos el mensaje real sin romper el render):
  if (error) {
    console.log('=== ERROR REAL EN MI PANEL ===', error.message, error.details)
  }

  // 3. Calculamos métricas rápidas para el encabezado
  const pendientes = cotizaciones?.filter(c => c.estado === 'pendiente_revision').length || 0
  const listasParaPagar = cotizaciones?.filter(c => c.estado === 'presupuestado').length || 0
  const compradas = cotizaciones?.filter(c => c.estado === 'comprado').length || 0

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between selection:bg-blue-500 selection:text-white">
      <ClearCartOnSuccess />

      {/* Navbar Minimalista */}
      <nav className="sticky top-0 z-50 bg-white/85 backdrop-blur-md border-b border-slate-200/80 py-4 px-6 sm:px-8">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <Link href="/" className="text-2xl font-black text-slate-950 tracking-tight hover:opacity-90 transition">
            ARKHAM<span className="text-blue-600">LABS3D</span>
          </Link>
          <div className="flex items-center space-x-6">
            <Link href="/" className="text-sm font-semibold text-slate-600 hover:text-slate-950 transition">
              Catálogo
            </Link>
            <Link 
              href="/carrito" 
              className="px-4 py-2 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-sm font-bold transition-all flex items-center gap-2"
            >
              🛒 Carrito
            </Link>
            <BotonAccesoAdmin />
            <BotonLogout />
          </div>
        </div>
      </nav>

      {/* Cuerpo del Panel */}
      <main className="max-w-5xl mx-auto px-6 py-12 flex-grow w-full space-y-8">
        
        {/* Encabezado del Perfil */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-950 tracking-tight">Mi Panel de Impresión</h1>
            <p className="text-xs text-slate-500 font-semibold mt-0.5">{user.email}</p>
          </div>
          <Link 
            href="/mi-panel/cotizar" 
            className="px-5 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-sm transition-all shadow-md shadow-blue-600/15 active:scale-95"
          >
            ＋ Cotizar Nueva Pieza 3D
          </Link>
        </div>

        {/* Tarjetas de Métricas Rápidas */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-slate-400 text-[10px] font-black uppercase tracking-widest">En Revisión</span>
              <p className="text-2xl font-black text-slate-950">{pendientes}</p>
            </div>
            <span className="text-2xl bg-yellow-50 text-yellow-500 p-2.5 rounded-xl border border-yellow-100">🔍</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Listas para pagar</span>
              <p className="text-2xl font-black text-slate-950">{listasParaPagar}</p>
            </div>
            <span className="text-2xl bg-blue-50 text-blue-500 p-2.5 rounded-xl border border-blue-100">💳</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Adquiridas</span>
              <p className="text-2xl font-black text-slate-950">{compradas}</p>
            </div>
            <span className="text-2xl bg-emerald-50 text-emerald-500 p-2.5 rounded-xl border border-emerald-100">⚙️</span>
          </div>
        </div>

        {/* Listado de Solicitudes */}
        <div className="space-y-4">
          <h2 className="text-lg font-black text-slate-900 tracking-tight">Tus Solicitudes de Cotización</h2>
          
          {!cotizaciones || cotizaciones.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/85 space-y-3">
              <span className="text-4xl block">📂</span>
              <h3 className="font-bold text-slate-800">No tenés solicitudes todavía</h3>
              <p className="text-xs text-slate-400 font-medium max-w-xs mx-auto">
                Subí un archivo .STL con tu diseño 3D para que nuestro equipo lo analice y te envíe un presupuesto personalizado.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {cotizaciones.map((cot) => {
                // Formateamos la fecha de creación
                const fecha = new Date(cot.created_at).toLocaleDateString('es-AR', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric'
                })

                return (
                  <div 
                    key={cot.id}
                    className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 flex flex-col justify-between space-y-6 hover:border-slate-300 transition duration-250"
                  >
                    {/* Fila superior: Fecha e ID */}
                    <div className="flex justify-between items-start border-b border-slate-100 pb-3">
                      <div>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Solicitud</span>
                        <p className="text-xs font-bold text-slate-700">{fecha}</p>
                      </div>
                      
                      {/* Badge dinámico de estado */}
                      <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                        cot.estado === 'pendiente_revision' 
                          ? 'bg-yellow-50 text-yellow-700 border border-yellow-100' 
                          : cot.estado === 'presupuestado'
                          ? 'bg-blue-50 text-blue-700 border border-blue-100'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                      }`}>
                        {cot.estado === 'pendiente_revision' && 'En Revisión'}
                        {cot.estado === 'presupuestado' && 'Presupuestado'}
                        {cot.estado === 'comprado' && 'En Producción ⚙️'}
                      </span>
                    </div>

                    {/* Especificaciones elegidas por el cliente */}
                    <div className="space-y-3 text-xs font-medium text-slate-600">
                      <div className="grid grid-cols-2 gap-2">
                        <p><strong className="text-slate-900">Material:</strong> {(cot as any).materiales?.nombre || 'Indistinto'}</p>
                        <p><strong className="text-slate-900">Color:</strong> {(cot as any).colores?.nombre || 'Indistinto'}</p>
                      </div>
                      {cot.notas_cliente && (
                        <p className="bg-slate-50 p-2.5 rounded-lg border border-slate-150 text-[11px] leading-relaxed line-clamp-2">
                          <strong className="text-slate-800">Tus notas:</strong> {cot.notas_cliente}
                        </p>
                      )}
                      <div>
                        <a 
                          href={cot.file_url} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="text-blue-600 font-bold hover:underline inline-flex items-center gap-1"
                        >
                          Descargar archivo STL cargado 📥
                        </a>
                      </div>
                    </div>

                    {/* Sección inferior: Precio y Botón de pago */}
                    <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Precio</span>
                        <span className="text-xl font-black text-slate-950">
                          {cot.precio_presupuestado ? `$${cot.precio_presupuestado.toLocaleString('es-AR')}` : 'Revisando costo...'}
                        </span>
                      </div>

                      {/* Si está presupuestado, ofrecemos el botón para agregarlo al carrito */}
                      {cot.estado === 'presupuestado' && (
                        <BotonAgregarCotizacion
                          id={cot.id}
                          nombre={`Solicitud del ${new Date(cot.created_at).toLocaleDateString('es-AR')}`}
                          precio={cot.precio_presupuestado}
                          detalles={`Material: ${(cot as any).materiales?.nombre || 'Indistinto'} | Color: ${(cot as any).colores?.nombre || 'Indistinto'}`}
                        />
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-400 font-semibold">
        © {new Date().getFullYear()} Arkham Labs 3D.
      </footer>
    </div>
  )
}