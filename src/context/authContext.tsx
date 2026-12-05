import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { supabase } from '../lib/supabase'
import { rolApp } from '../lib/roles'
import type { RolApp } from '../lib/roles'

export interface Perfil {
  id: string
  email: string
  nombre: string
  rol: string
  rolApp: RolApp
  id_sucursal: number | null
  sucursal: string | null
  trabajador_laboratorio: boolean
}

interface AuthCtx {
  perfil: Perfil | null
  cargando: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const Ctx = createContext<AuthCtx>(null!)
export const useAuth = () => useContext(Ctx)

async function cargarPerfil(userId: string, email: string): Promise<Perfil> {
  const { data, error } = await supabase
    .from('usuarios')
    .select('*, sucursales(nombre)')
    .eq('id', userId)
    .maybeSingle()

  if (error) throw new Error(error.message)
  if (!data) throw new Error('El usuario no tiene perfil asignado')
  if (!data.is_active) throw new Error('Usuario desactivado, contacta al administrador')

  return {
    id: data.id,
    email,
    nombre: data.nombre,
    rol: data.rol,
    rolApp: rolApp(data.rol),
    id_sucursal: data.id_sucursal,
    sucursal: data.sucursales?.nombre ?? null,
    trabajador_laboratorio: !!data.trabajador_laboratorio,
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [perfil, setPerfil] = useState<Perfil | null>(null)
  const [cargando, setCargando] = useState(true)

  // Recuperar la sesión al recargar la página
  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      const user = data.session?.user
      if (user) {
        try {
          setPerfil(await cargarPerfil(user.id, user.email ?? ''))
        } catch {
          await supabase.auth.signOut()
        }
      }
      setCargando(false)
    })
  }, [])

  const login = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error || !data.user) throw new Error('Credenciales incorrectas')
    try {
      setPerfil(await cargarPerfil(data.user.id, data.user.email ?? email))
    } catch (e) {
      await supabase.auth.signOut()
      throw e
    }
  }

  const logout = async () => {
    await supabase.auth.signOut()
    setPerfil(null)
  }

  return (
    <Ctx.Provider value={{ perfil, cargando, login, logout }}>
      {children}
    </Ctx.Provider>
  )
}