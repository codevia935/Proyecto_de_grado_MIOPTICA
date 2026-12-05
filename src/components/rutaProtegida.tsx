import { Navigate } from 'react-router-dom'
import type { ReactElement } from 'react'
import { useAuth } from '../context/authContext'
import { rutaInicio } from '../lib/roles'
import type { RolApp } from '../lib/roles'

export default function RutaProtegida({ rol, children }: { rol: RolApp; children: ReactElement }) {
  const { perfil, cargando } = useAuth()

  if (cargando) return <p className="p-6">Cargando...</p>
  if (!perfil) return <Navigate to="/login" replace />
  if (perfil.rolApp !== rol) return <Navigate to={rutaInicio(perfil.rolApp)} replace />

  return children
}