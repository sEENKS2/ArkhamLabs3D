'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import Link from 'next/link'

export default function BotonAccesoAdmin() {
  const supabase = createClient()
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function verificarRol() {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        
        if (user) {
          // 1. Verificamos en los metadatos de la app de Supabase Auth
          const userRole = user.app_metadata?.role
          
          if (userRole === 'admin') {
            setIsAdmin(true)
            return
          }

          // 2. Opcional: Verificamos en tu tabla de perfiles/usuarios si usás 'es_admin'
          const { data: perfil } = await supabase
            .from('perfiles') // o 'usuarios' según tu tabla
            .select('es_admin') // o 'rol'
            .eq('id', user.id)
            .single()

          if (perfil && (perfil.es_admin === true || perfil.rol === 'admin')) {
            setIsAdmin(true)
          }
        }
      } catch (error) {
        console.error('Error verificando rol de administrador:', error)
      } finally {
        setLoading(false)
      }
    }

    verificarRol()
  }, [])

  if (loading || !isAdmin) return null

  return (
    <Link
      href="/admin"
      className="px-3.5 py-1.5 text-xs font-black text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl transition flex items-center gap-1 active:scale-95"
    >
      ⚙️ Panel Admin
    </Link>
  )
}