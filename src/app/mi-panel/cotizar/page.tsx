'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import Link from 'next/link'

export default function CotizarPage() {
  const supabase = createClient()
  const router = useRouter()

  const [file, setFile] = useState<File | null>(null)
  const [materiales, setMateriales] = useState<any[]>([])
  const [colores, setColores] = useState<any[]>([])

  const [materialSelected, setMaterialSelected] = useState('')
  const [colorSelected, setColorSelected] = useState('')
  const [notas, setNotas] = useState('')
  const [loading, setLoading] = useState(false)
  const [dragActive, setDragActive] = useState(false)

  // Extensiones válidas para modelos 3D
  const extensionesValidas = ['.stl', '.obj', '.3mf']

  // Cargar materiales y colores activos desde la base de datos
  useEffect(() => {
    async function loadData() {
      const { data: mats } = await supabase.from('materiales').select('id, nombre').eq('activo', true)
      const { data: cols } = await supabase.from('colores').select('id, nombre, codigo_hex')
      if (mats) setMateriales(mats)
      if (cols) setColores(cols)
    }
    loadData()
  }, [])

  // Validar si el archivo tiene una extensión permitida
  const esArchivoValido = (filename: string) => {
    const lowName = filename.toLowerCase()
    return extensionesValidas.some(ext => lowName.endsWith(ext))
  }

  // Manejo de Drag & Drop para el archivo
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0]
      if (esArchivoValido(droppedFile.name)) {
        setFile(droppedFile)
      } else {
        alert('Por favor, subí únicamente archivos con extensión .stl, .obj o .3mf')
      }
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0]
      if (esArchivoValido(selectedFile.name)) {
        setFile(selectedFile)
      } else {
        alert('Por favor, seleccioná únicamente archivos con extensión .stl, .obj o .3mf')
      }
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) return alert('Por favor, seleccioná tu archivo de diseño 3D.')
    setLoading(true)

    try {
      // 1. Obtener usuario actual
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Debes iniciar sesión para cotizar.')

      // 2. Subir el archivo al Storage de Supabase
      const fileExt = file.name.split('.').pop()
      const fileName = `${user.id}-${Date.now()}.${fileExt}`
      const filePath = `cotizaciones/${fileName}`

      const { error: uploadError } = await supabase.storage
        .from('archivos-3d')
        .upload(filePath, file)

      if (uploadError) throw uploadError

      // 3. Obtener la URL pública del archivo subido
      const { data: { publicUrl } } = supabase.storage
        .from('archivos-3d')
        .getPublicUrl(filePath)

      // 4. Crear el registro en la tabla de cotizaciones
      const { error: dbError } = await supabase
        .from('cotizaciones')
        .insert({
          usuario_id: user.id,
          file_url: publicUrl,
          material_id: materialSelected || null,
          color_id: colorSelected || null,
          notas_cliente: notas,
          estado: 'pendiente_revision'
        })

      if (dbError) throw dbError

      alert('¡Tu solicitud de cotización fue enviada con éxito!')
      router.push('/mi-panel')
      router.refresh()
    } catch (error: any) {
      console.error(error)
      alert('Error al enviar la cotización: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between selection:bg-blue-500 selection:text-white">
      
      {/* Navbar de Retorno */}
      <nav className="sticky top-0 z-50 bg-white/85 backdrop-blur-md border-b border-slate-200/80 py-4 px-6 sm:px-8">
        <div className="max-w-3xl mx-auto flex justify-between items-center">
          <Link 
            href="/mi-panel" 
            className="text-sm font-bold text-slate-600 hover:text-slate-900 transition flex items-center gap-1.5"
          >
            ← Volver a Mi Panel
          </Link>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            Arkham Labs 3D
          </span>
        </div>
      </nav>

      {/* Formulario Principal */}
      <main className="max-w-3xl mx-auto px-6 py-12 flex-grow w-full">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-10 space-y-8">
          
          <div className="space-y-1">
            <h1 className="text-3xl font-black text-slate-950 tracking-tight">Nueva Cotización 3D</h1>
            <p className="text-sm text-slate-500 font-medium">Subí tu modelo y configurá los parámetros de impresión.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 text-sm">
            
            {/* AREA DE CARGA DE ARCHIVOS (DROPZONE) */}
            <div className="space-y-2">
              <label className="block font-bold text-slate-800">Archivo del Modelo (.stl, .obj, .3mf) *</label>
              
              <div 
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                className={`relative border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center gap-3 transition-all duration-200 ${
                  dragActive 
                    ? 'border-blue-500 bg-blue-50/30' 
                    : file 
                    ? 'border-emerald-500 bg-emerald-50/10' 
                    : 'border-slate-300 bg-slate-50/50 hover:bg-slate-50'
                }`}
              >
                <input 
                  type="file" 
                  accept=".stl,.obj,.3mf" // <-- Modificado para aceptar las nuevas extensiones
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                
                {file ? (
                  <>
                    <span className="text-4xl text-emerald-500">📎</span>
                    <div className="text-center">
                      <p className="font-extrabold text-slate-900 text-sm">{file.name}</p>
                      <p className="text-xs text-slate-400 font-semibold mt-0.5">
                        {(file.size / (1024 * 1024)).toFixed(2)} MB • Listo para subir
                      </p>
                    </div>
                    <button 
                      type="button"
                      onClick={(e) => {
                        e.preventDefault()
                        setFile(null)
                      }}
                      className="relative z-10 px-3 py-1 bg-red-50 text-red-600 rounded-lg text-xs font-bold hover:bg-red-100 transition"
                    >
                      Remover archivo
                    </button>
                  </>
                ) : (
                  <>
                    <span className="text-4xl">📐</span>
                    <div className="text-center space-y-1">
                      <p className="font-extrabold text-slate-900">Arrastrá tu archivo de diseño aquí</p>
                      <p className="text-xs text-slate-400 font-semibold">O hace clic para buscar en tu computadora</p>
                    </div>
                    <span className="text-[10px] bg-slate-200 text-slate-600 font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                      Formatos: .stl, .obj, .3mf
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* SELECCIÓN DE MATERIAL Y COLOR */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              {/* MATERIAL */}
              <div className="space-y-2">
                <label className="block font-bold text-slate-800">Material de Preferencia</label>
                <select
                  value={materialSelected}
                  onChange={(e) => setMaterialSelected(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-3 text-slate-900 font-semibold bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                >
                  <option value="">Cualquier Material (El óptimo)</option>
                  {materiales.map((mat) => (
                    <option key={mat.id} value={mat.id}>{mat.nombre}</option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-400 font-semibold">Si no estás seguro, dejalo en "Cualquier Material".</p>
              </div>

              {/* COLOR */}
              <div className="space-y-2">
                <label className="block font-bold text-slate-800">Color de Preferencia</label>
                <select
                  value={colorSelected}
                  onChange={(e) => setColorSelected(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-3 text-slate-900 font-semibold bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                >
                  <option value="">Cualquier Color</option>
                  {colores.map((col) => (
                    <option key={col.id} value={col.id}>{col.nombre}</option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-400 font-semibold">Sujeto a disponibilidad del stock de filamentos.</p>
              </div>

            </div>

            {/* NOTAS Y COMENTARIOS */}
            <div className="space-y-2">
              <label className="block font-bold text-slate-800">Notas / Requerimientos Especiales</label>
              <textarea
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-3 text-slate-900 font-medium h-28 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none placeholder:text-slate-300 resize-none"
                placeholder="Especificá si necesitás un porcentaje de relleno en particular, escala específica o si la pieza tiene un fin funcional de alta resistencia..."
              />
            </div>

            {/* BOTONES DE ACCIÓN */}
            <div className="flex gap-4 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => router.push('/mi-panel')}
                className="w-1/2 py-3 px-4 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading}
                className="w-1/2 py-3 px-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition shadow-lg shadow-blue-600/10 disabled:bg-slate-300 flex justify-center items-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Enviando archivo...
                  </>
                ) : (
                  'Enviar Solicitud 🚀'
                )}
              </button>
            </div>

          </form>

        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-400 font-semibold">
        © {new Date().getFullYear()} Arkham Labs 3D.
      </footer>

    </div>
  )
}