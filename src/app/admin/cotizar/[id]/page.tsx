// src/app/admin/cotizar/[id]/page.tsx
'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import Link from 'next/link'

export default function PresupuestarCotizacionPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const supabase = createClient()
  const router = useRouter()

  const [cotizacion, setCotizacion] = useState<any>(null)
  const [precio, setPrecio] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingData, setLoadingData] = useState(true)

useEffect(() => {
    async function loadCotizacion() {
      const { data, error } = await supabase
        .from('cotizaciones')
        .select(`
          id,
          created_at,
          notas_cliente,
          file_url,
          estado,
          precio_presupuestado,
          materiales(nombre, precio_por_gramo),
          colores(nombre)
        `)
        .eq('id', resolvedParams.id)
        .single()

      if (error) {
        console.error('Error al cargar cotización:', error)
      } else {
        setCotizacion(data)
        // Agregamos un chequeo seguro usando "as any" para conformar al compilador
        if (data && (data as any).precio_presupuestado) {
          setPrecio((data as any).precio_presupuestado.toString())
        }
      }
      setLoadingData(false)
    }
    loadCotizacion()
  }, [resolvedParams.id])

  const handleEnviarPresupuesto = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!precio || Number(precio) <= 0) return alert('Por favor, ingresá un precio válido.')
    setLoading(true)

    try {
      const { error } = await supabase
        .from('cotizaciones')
        .update({
          precio_presupuestado: Number(precio),
          estado: 'presupuestado'
        })
        .eq('id', resolvedParams.id)

      if (error) throw error

      alert('¡Presupuesto enviado al cliente con éxito!')
      router.push('/admin')
      router.refresh()
    } catch (err: any) {
      console.error(err)
      alert('Error al guardar presupuesto: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  if (loadingData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-slate-500 font-bold text-xs">Cargando detalles de solicitud...</p>
        </div>
      </div>
    )
  }

  if (!cotizacion) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center bg-white p-8 rounded-2xl border border-slate-200 shadow-sm max-w-sm">
          <span className="text-4xl">⚠️</span>
          <p className="text-slate-800 font-bold mt-4">No se encontró la cotización.</p>
          <Link href="/admin" className="mt-4 inline-block text-sm font-bold text-blue-600 hover:text-blue-500 underline">
            Volver al Panel
          </Link>
        </div>
      </div>
    )
  }

  const fechaFormat = new Date(cotizacion.created_at).toLocaleDateString('es-AR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between selection:bg-blue-500 selection:text-white">
      
      {/* Navbar de Retorno */}
      <nav className="sticky top-0 z-50 bg-white/85 backdrop-blur-md border-b border-slate-200 py-4 px-6 sm:px-8">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <Link 
            href="/admin" 
            className="text-sm font-bold text-slate-600 hover:text-slate-900 transition flex items-center gap-1.5"
          >
            ← Volver al Panel Admin
          </Link>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Arkham Labs 3D</span>
        </div>
      </nav>

      {/* Bloque Principal de Presupuestado */}
      <main className="max-w-4xl mx-auto px-6 py-12 flex-grow w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          
          {/* DETALLES DE LA SOLICITUD (COLUMNA IZQUIERDA) */}
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
            <div>
              <span className="inline-block px-2.5 py-0.5 bg-amber-50 border border-amber-100 text-amber-700 text-[10px] font-black uppercase tracking-wider rounded">
                Solicitud Recibida
              </span>
              <h1 className="text-2xl font-black text-slate-950 tracking-tight mt-2">Especificaciones de Pieza</h1>
              <p className="text-xs text-slate-400 font-semibold mt-0.5">Ingresada el {fechaFormat}</p>
            </div>

            <div className="space-y-4 text-xs font-medium text-slate-600">
              
              {/* Material Preferido */}
              <div className="flex justify-between items-center py-2 border-b border-slate-100">
                <span className="text-slate-500 font-semibold">Material Solicitado:</span>
                <span className="font-bold text-slate-950 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-150">
                  {cotizacion.materiales?.nombre || 'Indistinto'}
                </span>
              </div>

              {/* Color Preferido */}
              <div className="flex justify-between items-center py-2 border-b border-slate-100">
                <span className="text-slate-500 font-semibold">Color Solicitado:</span>
                <span className="font-bold text-slate-950 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-150">
                  {cotizacion.colores?.nombre || 'Cualquier Color'}
                </span>
              </div>

              {/* Descarga de Archivo */}
              <div className="py-2 space-y-1.5">
                <span className="text-slate-500 font-semibold block">Archivo para Analizar:</span>
                <div className="bg-blue-50/40 p-3.5 rounded-xl border border-blue-100 flex justify-between items-center">
                  <div className="truncate pr-4">
                    <span className="text-xl mr-2">📐</span>
                    <span className="font-extrabold text-blue-950 text-xs">Modelo Digital</span>
                  </div>
                  <a 
                    href={cotizacion.file_url} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold text-[11px] transition whitespace-nowrap"
                  >
                    Descargar 📥
                  </a>
                </div>
              </div>

              {/* Notas del Cliente */}
              <div className="py-2 space-y-1.5">
                <span className="text-slate-500 font-semibold block">Notas del Cliente:</span>
                <p className="bg-slate-50 p-4 rounded-xl border border-slate-150 text-[11px] leading-relaxed font-semibold italic text-slate-700">
                  {cotizacion.notas_cliente ? `"${cotizacion.notas_cliente}"` : 'El cliente no dejó notas de requerimientos.'}
                </p>
              </div>

            </div>
          </div>

          {/* CALCULADORA / ENVIAR PRECIO (COLUMNA DERECHA) */}
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-md shadow-slate-100/50 space-y-6">
            <h2 className="text-lg font-black text-slate-950 border-b border-slate-100 pb-3">Presupuesto del Laboratorio</h2>
            
            {/* Guía rápida de costos si se seleccionó material */}
            {cotizacion.materiales?.precio_por_gramo && (
              <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-4 text-[11px] text-slate-600 flex items-center justify-between">
                <div>
                  <p className="font-bold text-slate-800">Costo Base Material:</p>
                  <p className="font-semibold text-slate-500">Filamento: {cotizacion.materiales.nombre}</p>
                </div>
                <span className="text-sm font-black text-emerald-700 bg-white px-2 py-1 rounded-lg border border-emerald-150">
                  ${Number(cotizacion.materiales.precio_por_gramo).toFixed(2)} / g
                </span>
              </div>
            )}

            <form onSubmit={handleEnviarPresupuesto} className="space-y-4">
              
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-widest">
                  Precio Sugerido al Cliente ($) *
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-black text-slate-400">$</span>
                  <input
                    type="number"
                    required
                    value={precio}
                    onChange={(e) => setPrecio(e.target.value)}
                    placeholder="0.00"
                    className="w-full rounded-xl border border-slate-200 p-3.5 pl-9 text-lg text-slate-950 font-black bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                  />
                </div>
                <p className="text-[11px] text-slate-400 font-medium leading-relaxed">
                  Este valor será guardado en pesos argentinos y se le notificará al cliente en su panel de usuario para que pueda agregarlo al carrito.
                </p>
              </div>

              {/* Botón de Enviar */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-sm tracking-wide transition shadow-lg shadow-blue-600/10 flex justify-center items-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Enviando presupuesto...
                  </>
                ) : (
                  'Enviar Presupuesto 🚀'
                )}
              </button>

            </form>

            <div className="bg-slate-50 border border-slate-150 rounded-xl p-4 text-[11px] text-slate-500">
              <span className="font-bold text-slate-700 block mb-1">💡 Tips de Cálculo</span>
              <p className="leading-relaxed font-medium">
                Recordá calcular no solo el material gastado, sino también el tiempo total de uso de la impresora, los costos de electricidad y el post-procesado si la pieza requiere remover muchos soportes.
              </p>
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