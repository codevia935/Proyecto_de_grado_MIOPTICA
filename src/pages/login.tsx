import { useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/authContext'
import { rutaInicio } from '../lib/roles'

export default function Login() {
  const { perfil, cargando: cargandoSesion, login } = useAuth()
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  // Si ya hay sesión, ir directo al dashboard que corresponde al rol
  if (!cargandoSesion && perfil) {
    return <Navigate to={rutaInicio(perfil.rolApp)} replace />
  }

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !pass.trim()) {
      setError('Completa todos los campos')
      return
    }
    setCargando(true)
    setError('')
    try {
      await login(email.trim(), pass.trim())
      // al cambiar el perfil, el <Navigate> de arriba redirige según el rol
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al iniciar sesión')
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-orange-50">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-gradient-to-br from-[#c45000] via-[#e06820] to-[#b03a00] text-white text-center py-10">
          <div className="text-4xl">◎</div>
          <h1 className="text-2xl font-bold tracking-widest mt-2">MiÓptica</h1>
          <p className="text-sm opacity-70">Sistema de Inventarios</p>
        </div>

        <form onSubmit={enviar} className="p-8 space-y-4">
          <h2 className="text-xl font-bold text-[#3a1800]">Iniciar Sesión</h2>

          <div>
            <label className="text-xs font-bold tracking-widest text-[#c45000]">
              CORREO ELECTRÓNICO
            </label>
            <input
              type="email"
              placeholder="correo@optica.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border-b-2 border-orange-200 focus:border-[#c45000] outline-none py-2"
            />
          </div>

          <div>
            <label className="text-xs font-bold tracking-widest text-[#c45000]">
              CONTRASEÑA
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              className="w-full border-b-2 border-orange-200 focus:border-[#c45000] outline-none py-2"
            />
          </div>

          <button
            disabled={cargando}
            className="w-full py-3 rounded-lg text-white font-bold tracking-widest bg-gradient-to-r from-[#c45000] to-[#8c2e00] hover:opacity-90 disabled:opacity-50"
          >
            {cargando ? 'Verificando...' : 'ENTRAR'}
          </button>

          <p className="text-red-700 text-sm text-center min-h-5">
            {error && `⚠ ${error}`}
          </p>
        </form>
      </div>
    </div>
  )
}