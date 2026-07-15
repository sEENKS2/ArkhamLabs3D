import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  // Podés definir a dónde redirigir al usuario una vez logueado con éxito
  const next = searchParams.get('next') ?? '/mi-panel'

  if (code) {
    const supabase = await createClient()
    // Intercambiamos el código temporal por una sesión activa y guardamos las cookies
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  // Si algo sale mal, lo mandamos a una página de error de autenticación (la crearemos si es necesario)
  return NextResponse.redirect(`${origin}/auth/auth-error`)
}