import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import BotonLogout from '@/components/BotonLogout'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function AdminPanelPage() {
  const supabase = await createClient()

  // 1. Verificar sesión de administrador
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  // 2. Consultas en paralelo
  const { data: cotizaciones } = await supabase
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
    .order('created_at', { ascending: false })

  const { data: productos } = await supabase
    .from('productos')
    .select(`
      id,
      nombre,
      precio_base,
      activo,
      materiales(nombre),
      colores(nombre)
    `)
    .order('nombre', { ascending: true })

  const { data: materiales } = await supabase
    .from('materiales')
    .select('*')
    .order('nombre', { ascending: true })

  const { data: colores } = await supabase
    .from('colores')
    .select('*')
    .order('nombre', { ascending: true })

  // 3. Cálculos rápidos para indicadores superiores
  const cotizacionesPendientes = cotizaciones?.filter(c => c.estado === 'pendiente_revision').length || 0
  const totalProductosActivos = productos?.filter(p => p.activo).length || 0
  const totalInsumos = (materiales?.length || 0) + (colores?.length || 0)

  return (
    <div className="min-h-screen bg-slate-50 p-6 sm:p-10 space-y-8 selection:bg-blue-500 selection:text-white">
      
      {/* Encabezado Principal */}
      <div className="max-w-6xl mx-auto bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-slate-950 tracking-tight flex items-center gap-2">
            Control de Mando <span className="text-blue-600 text-sm bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-100 font-bold uppercase tracking-wider">Admin</span>
          </h1>
          <p className="text-xs text-slate-500 font-semibold">Gestioná las solicitudes STL, el catálogo de productos y tus costos de impresión.</p>
        </div>
        <Link 
          href="/" 
          className="px-4.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition duration-200 border border-slate-200"
        >
          Ir a la Tienda Pública
        </Link>
        <BotonLogout className="px-4 py-2 text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 font-bold rounded-xl text-xs transition duration-200 text-center" />
      </div>

      {/* Tarjetas de Métricas de Operación */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Pendientes de Cotizar</span>
            <p className="text-3xl font-black text-slate-950">{cotizacionesPendientes}</p>
          </div>
          <span className="text-2xl bg-amber-50 text-amber-500 p-3 rounded-xl border border-amber-100">📥</span>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Productos Activos</span>
            <p className="text-3xl font-black text-slate-950">{totalProductosActivos}</p>
          </div>
          <span className="text-2xl bg-indigo-50 text-indigo-500 p-3 rounded-xl border border-indigo-100">📦</span>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Total Insumos</span>
            <p className="text-3xl font-black text-slate-950">{totalInsumos}</p>
          </div>
          <span className="text-2xl bg-emerald-50 text-emerald-500 p-3 rounded-xl border border-emerald-100">⚙️</span>
        </div>

      </div>

      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* ================= SECCIÓN 1: SOLICITUDES DE IMPRESIÓN ================= */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200/80 bg-slate-50/50">
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Solicitudes de Cotización 3D</h2>
          </div>
          
          {!cotizaciones || cotizaciones.length === 0 ? (
            <div className="p-10 text-center text-slate-400 text-sm font-semibold">No hay cotizaciones registradas aún.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-150 text-xs text-left">
                <thead className="bg-slate-50 text-slate-400 uppercase text-[10px] font-black tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Fecha</th>
                    <th className="px-6 py-4">Especificaciones</th>
                    <th className="px-6 py-4">Archivo de Cliente</th>
                    <th className="px-6 py-4">Estado</th>
                    <th className="px-6 py-4">Monto Presupuestado</th>
                    <th className="px-6 py-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 bg-white text-slate-600 font-medium">
                  {cotizaciones.map((cot) => (
                    <tr key={cot.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap font-bold text-slate-500">
                        {new Date(cot.created_at).toLocaleDateString('es-AR')}
                      </td>
                      <td className="px-6 py-4 leading-normal">
                        <span className="text-slate-400 font-bold">Mat:</span> {(cot as any).materiales?.nombre || 'Indistinto'}<br/>
                        <span className="text-slate-400 font-bold">Color:</span> {(cot as any).colores?.nombre || 'Indistinto'}
                      </td>
                      <td className="px-6 py-4">
                        <a 
                          href={cot.file_url} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="text-blue-600 font-bold hover:underline inline-flex items-center gap-1"
                        >
                          Descargar Modelo 📥
                        </a>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider ${
                          cot.estado === 'pendiente_revision' 
                            ? 'bg-amber-50 text-amber-700 border border-amber-100' 
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                        }`}>
                          {cot.estado === 'pendiente_revision' ? 'Pendiente' : cot.estado}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-black text-slate-900 text-sm">
                        {cot.precio_presupuestado ? `$${cot.precio_presupuestado.toLocaleString('es-AR')}` : '—'}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link 
                          href={`/admin/cotizar/${cot.id}`} 
                          className="px-3 py-1.5 bg-slate-950 hover:bg-blue-600 text-white rounded-lg font-bold transition duration-150 text-[11px]"
                        >
                          Presupuestar
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ================= SECCIÓN 2: CATÁLOGO DE PRODUCTOS ================= */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200/80 flex justify-between items-center bg-slate-50/50">
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Catálogo de Productos Fijos</h2>
            <Link 
              href="/admin/productos/nuevo" 
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition shadow-md shadow-blue-600/10"
            >
              ＋ Agregar Producto
            </Link>
          </div>

          {!productos || productos.length === 0 ? (
            <div className="p-10 text-center text-slate-400 text-sm font-semibold">No hay productos en el catálogo todavía.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-150 text-xs text-left">
                <thead className="bg-slate-50 text-slate-400 uppercase text-[10px] font-black tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Producto</th>
                    <th className="px-6 py-4">Material Fijo</th>
                    <th className="px-6 py-4">Color Fijo</th>
                    <th className="px-6 py-4">Precio Base</th>
                    <th className="px-6 py-4">Estado</th>
                    <th className="px-6 py-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 bg-white text-slate-600 font-medium">
                  {productos.map((prod) => (
                    <tr key={prod.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-950 text-sm">{prod.nombre}</td>
                      <td className="px-6 py-4">{(prod as any).materiales?.nombre || 'No asignado'}</td>
                      <td className="px-6 py-4">{(prod as any).colores?.nombre || 'No asignado'}</td>
                      <td className="px-6 py-4 font-black text-slate-900 text-sm">${prod.precio_base.toLocaleString('es-AR')}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${
                          prod.activo ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                        }`}>
                          {prod.activo ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link 
                          href={`/admin/productos/editar/${prod.id}`} 
                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold transition duration-150 text-[11px] border border-slate-200"
                        >
                          Editar
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ================= SECCIÓN 3: AUXILIARES (INVENTARIO/INSUMOS) ================= */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* MATERIALES */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col justify-between">
            <div>
              <div className="p-6 border-b border-slate-200/80 flex justify-between items-center bg-slate-50/50">
                <h2 className="text-base font-black text-slate-900 tracking-tight">Materiales (Insumos)</h2>
                <Link 
                  href="/admin/materiales/nuevo" 
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[11px] font-bold transition shadow-sm"
                >
                  ＋ Agregar
                </Link>
              </div>
              <div className="p-2">
                <table className="min-w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-400 uppercase text-[9px] font-black tracking-wider">
                    <tr>
                      <th className="px-4 py-3">Nombre</th>
                      <th className="px-4 py-3">Costo x gramo</th>
                      <th className="px-4 py-3 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 text-slate-600 font-medium">
                    {materiales?.map((mat) => (
                      <tr key={mat.id} className="hover:bg-slate-50/40">
                        <td className="px-4 py-3 font-bold text-slate-950">{mat.nombre}</td>
                        <td className="px-4 py-3 text-slate-500">${Number(mat.precio_por_gramo).toFixed(2)}</td>
                        <td className="px-4 py-3 text-right">
                          <Link 
                            href={`/admin/materiales/editar/${mat.id}`} 
                            className="text-blue-600 font-bold hover:underline"
                          >
                            Editar
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* COLORES */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col justify-between">
            <div>
              <div className="p-6 border-b border-slate-200/80 flex justify-between items-center bg-slate-50/50">
                <h2 className="text-base font-black text-slate-900 tracking-tight">Colores Disponibles</h2>
                <Link 
                  href="/admin/colores/nuevo" 
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[11px] font-bold transition shadow-sm"
                >
                  ＋ Agregar
                </Link>
              </div>
              <div className="p-2">
                <table className="min-w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-400 uppercase text-[9px] font-black tracking-wider">
                    <tr>
                      <th className="px-4 py-3">Color</th>
                      <th className="px-4 py-3">Código Hex</th>
                      <th className="px-4 py-3 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 text-slate-600 font-medium">
                    {colores?.map((col) => (
                      <tr key={col.id} className="hover:bg-slate-50/40">
                        <td className="px-4 py-3 flex items-center gap-2">
                          <span 
                            className="w-4 h-4 rounded-full border border-slate-300 inline-block"
                            style={{ backgroundColor: col.codigo_hex || '#ccc' }}
                          />
                          <span className="font-bold text-slate-950">{col.nombre}</span>
                        </td>
                        <td className="px-4 py-3 text-slate-400 font-mono">{col.codigo_hex}</td>
                        <td className="px-4 py-3 text-right">
                          <Link 
                            href={`/admin/colores/editar/${col.id}`} 
                            className="text-blue-600 font-bold hover:underline"
                          >
                            Editar
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  )
}