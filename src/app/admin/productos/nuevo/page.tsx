'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import Link from 'next/link'

export default function NuevoProductoPage() {
  const supabase = createClient()
  const router = useRouter()

  const [nombre, setNombre] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [precioBase, setPrecioBase] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [materialId, setMaterialSelected] = useState('')
  const [colorId, setColorSelected] = useState('')
  const [activo, setActivo] = useState(true)

  const [materiales, setMateriales] = useState<any[]>([])
  const [colores, setColores] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    async function cargarOpciones() {
      const { data: mats } = await supabase.from('materiales').select('id, nombre').eq('activo', true)
      const { data: cols } = await supabase.from('colores').select('id, nombre')
      if (mats) setMateriales(mats)
      if (cols) setColores(cols)
    }
    cargarOpciones()
  }, [])

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setImageFile(file)
      setPreviewUrl(URL.createObjectURL(file))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!nombre || !precioBase || !materialId || !colorId) {
      return alert('Por favor, completa los campos obligatorios.')
    }

    setLoading(true)

    try {
      let finalImageUrl = null

      // 1. Si el usuario cargó un archivo de imagen local, lo subimos al Storage de Supabase
      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop()
        const fileName = `producto-${Date.now()}.${fileExt}`
        const filePath = `catalogo/${fileName}`

        const { error: uploadError } = await supabase.storage
          .from('modelos_3d')
          .upload(filePath, imageFile)

        if (uploadError) throw uploadError

        // Obtener la URL pública de la imagen
        const { data: { publicUrl } } = supabase.storage
          .from('modelos_3d')
          .getPublicUrl(filePath)

        finalImageUrl = publicUrl
      }

      // 2. Crear el registro del producto con la URL de la imagen que acabamos de subir
      const { error } = await supabase
        .from('productos')
        .insert({
          nombre,
          descripcion,
          precio_base: Number(precioBase),
          imagen_url: finalImageUrl,
          material_id: materialId,
          color_id: colorId,
          activo
        })

      if (error) throw error

      alert('¡Producto creado exitosamente con su imagen!')
      router.push('/admin')
      router.refresh()
    } catch (err: any) {
      console.error(err)
      alert('Error creando el producto: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between selection:bg-blue-500 selection:text-white">
      
      <nav className="sticky top-0 z-50 bg-white/85 backdrop-blur-md border-b border-slate-200 py-4 px-6 sm:px-8">
        <div className="max-w-xl mx-auto flex justify-between items-center">
          <Link href="/admin" className="text-sm font-bold text-slate-600 hover:text-slate-900 transition">
            ← Volver al Panel Admin
          </Link>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Arkham Labs 3D</span>
        </div>
      </nav>

      <main className="max-w-xl mx-auto px-6 py-12 flex-grow w-full">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-10 space-y-6">
          <div>
            <span className="inline-block px-2 py-0.5 bg-blue-50 border border-blue-100 text-blue-700 text-[10px] font-black uppercase tracking-wider rounded">
              Catálogo Fijo
            </span>
            <h1 className="text-2xl font-black text-slate-950 tracking-tight mt-2">Agregar Nuevo Producto</h1>
            <p className="text-xs text-slate-500 font-medium">Carga un producto subiendo tu propia foto real.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs font-medium text-slate-700">
            
            {/* INPUT DE SUBIDA DE IMAGEN CON PREVIEW */}
            <div className="space-y-2">
              <label className="block font-bold text-slate-800">Foto Real del Producto</label>
              <div className="flex items-center gap-4">
                <div className="relative border-2 border-dashed border-slate-200 hover:border-blue-500 bg-slate-50/50 hover:bg-slate-50 rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer transition w-36 h-36 overflow-hidden flex-shrink-0">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  {previewUrl ? (
                    <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-center text-slate-400 space-y-1">
                      <span className="text-2xl">📸</span>
                      <p className="text-[10px] font-bold">Subir Foto</p>
                    </div>
                  )}
                </div>
                <div className="text-slate-400 leading-relaxed text-[11px] space-y-1">
                  <p className="font-bold text-slate-600">Sugerencia:</p>
                  <p>• Subí fotos de piezas reales ya terminadas para generar confianza.</p>
                  <p>• Formatos recomendados: .jpg, .png o .webp.</p>
                  {imageFile && (
                    <p className="text-emerald-600 font-bold">✓ {imageFile.name}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-slate-800">Nombre del Producto *</label>
              <input
                type="text" required value={nombre} onChange={(e) => setNombre(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-3 text-slate-900 bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none font-semibold"
                placeholder="Ej: Figura Chimuelo Articulada"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-slate-800">Descripción</label>
              <textarea
                value={descripcion} onChange={(e) => setDescripcion(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-3 text-slate-900 bg-white h-24 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none placeholder:text-slate-300 resize-none"
                placeholder="Contale al cliente detalles de la pieza..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block font-bold text-slate-800">Precio Base ($) *</label>
                <input
                  type="number" required value={precioBase} onChange={(e) => setPrecioBase(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-3 text-slate-900 bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none font-semibold"
                  placeholder="3500"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1.5">
                  <label className="block font-bold text-slate-800">Material Fijo *</label>
                  <select
                    required value={materialId} onChange={(e) => setMaterialSelected(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-3 text-slate-900 bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none font-bold"
                  >
                    <option value="">Seleccionar...</option>
                    {materiales.map((mat) => (
                      <option key={mat.id} value={mat.id}>{mat.nombre}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block font-bold text-slate-800">Color Fijo *</label>
                  <select
                    required value={colorId} onChange={(e) => setColorSelected(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-3 text-slate-900 bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none font-bold"
                  >
                    <option value="">Seleccionar...</option>
                    {colores.map((col) => (
                      <option key={col.id} value={col.id}>{col.nombre}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-3 py-2 border-y border-slate-100 my-4">
              <input
                type="checkbox" id="activo" checked={activo} onChange={(e) => setActivo(e.target.checked)}
                className="rounded text-blue-600 focus:ring-blue-500 h-4 w-4 border-slate-300 cursor-pointer"
              />
              <label htmlFor="activo" className="font-bold text-slate-850 cursor-pointer">
                Producto activo (visible en el catálogo público)
              </label>
            </div>

            <div className="flex gap-4 pt-4">
              <button
                type="button" onClick={() => router.push('/admin')}
                className="w-1/2 py-3 px-4 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition"
              >
                Cancelar
              </button>
              <button
                type="submit" disabled={loading}
                className="w-1/2 py-3 px-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition shadow-lg shadow-blue-600/10 flex justify-center items-center gap-2"
              >
                {loading ? 'Subiendo imagen...' : 'Crear Producto'}
              </button>
            </div>
          </form>
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-400 font-semibold">
        © {new Date().getFullYear()} Arkham Labs 3D.
      </footer>
    </div>
  )
}