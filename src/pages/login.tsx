import { useState } from 'react'

export default function Login() {
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  const enviar = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !pass) {
      setError('Completa todos los campos')
      return
    }
    setError('')
    setCargando(true)
    // Por ahora solo simulamos; en la etapa 2 se conecta a Supabase
    setTimeout(() => {
      setCargando(false)
      setError('Aún sin conexión a Supabase')
    }, 800)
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

          <p className="text-red-700 text-sm text-center h-5">
            {error && `⚠ ${error}`}
          </p>
        </form>
      </div>
    </div>
  )
}