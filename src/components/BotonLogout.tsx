'use client'

import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

interface BotonLogoutProps {
  className?: string
}

export default function BotonLogout({ className }: BotonLogoutProps) {
  const supabase = createClient()
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleLogout = async () => {
    setLoading(true)
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      
      // Limpiar cookies locales y redirigir al inicio
      router.push('/')
      router.refresh()
    } catch (error: any) {
      console.error('Error al cerrar sesión:', error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleLogout}
      disabled={loading}
      className={className || "px-3.5 py-1.5 text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200/60 rounded-xl transition flex items-center gap-1 active:scale-95 disabled:opacity-50"}
    >
      {loading ? (
        <span className="w-3.5 h-3.5 border-2 border-rose-600 border-t-transparent rounded-full animate-spin" />
      ) : (
        'Salir 🚪'
      )}
    </button>
  )
}