'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import Link from 'next/link'

export default function EditarMaterialPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const supabase = createClient()
  const router = useRouter()
  const [nombre, setNombre] = useState('')
  const [precioPorGramo, setPrecioPorGramo] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingData, setLoadingData] = useState(true)

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('materiales')
        .select('*')
        .eq('id', resolvedParams.id)
        .single()
      
      if (data) {
        setNombre(data.nombre)
        setPrecioPorGramo(data.precio_por_gramo.toString())
      }
      setLoadingData(false)
    }
    load()
  }, [resolvedParams.id])

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const { error } = await supabase
      .from('materiales')
      .update({ nombre, precio_por_gramo: Number(precioPorGramo) })
      .eq('id', resolvedParams.id)

    if (error) {
      alert('Error: ' + error.message)
    } else {
      alert('¡Material actualizado!')
      router.push('/admin')
      router.refresh()
    }
    setLoading(false)
  }

  if (loadingData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-slate-400 font-bold text-xs">Cargando material...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between selection:bg-blue-500 selection:text-white">
      <nav className="sticky top-0 z-50 bg-white/85 backdrop-blur-md border-b border-slate-200 py-4 px-6 sm:px-8">
        <div className="max-w-md mx-auto flex justify-between items-center">
          <Link href="/admin" className="text-sm font-bold text-slate-600 hover:text-slate-900 transition">
            ← Volver
          </Link>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Insumos</span>
        </div>
      </nav>

      <main className="max-w-md mx-auto px-6 py-16 flex-grow w-full flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8 w-full space-y-6">
          <div>
            <h1 className="text-xl font-black text-slate-950 tracking-tight">Editar Material</h1>
            <p className="text-xs text-slate-500 font-medium">Modifica el costo de impresión por gramo de este filamento.</p>
          </div>

          <form onSubmit={handleUpdate} className="space-y-4 text-xs font-medium text-slate-700">
            <div className="space-y-1.5">
              <label className="block font-bold text-slate-800">Nombre del Material *</label>
              <input 
                type="text" required value={nombre} onChange={e => setNombre(e.target.value)} 
                className="w-full border border-slate-200 p-3 rounded-xl text-slate-900 bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none font-semibold" 
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-slate-800">Costo de Impresión por Gramo ($) *</label>
              <input 
                type="number" step="0.01" required value={precioPorGramo} onChange={e => setPrecioPorGramo(e.target.value)} 
                className="w-full border border-slate-200 p-3 rounded-xl text-slate-900 bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none font-bold" 
              />
            </div>

            <div className="flex gap-4 pt-4 border-t border-slate-100">
              <button type="button" onClick={() => router.push('/admin')} className="w-1/2 py-3 px-4 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition">Cancelar</button>
              <button type="submit" disabled={loading} className="w-1/2 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-500 transition">{loading ? 'Guardando...' : 'Guardar'}</button>
            </div>
          </form>
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 py-4 text-center text-xs text-slate-400 font-semibold">
        © Arkham Labs 3D.
      </footer>
    </div>
  )
}