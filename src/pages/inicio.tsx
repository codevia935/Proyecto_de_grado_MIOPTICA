import { useAuth } from '../context/authContext'

export default function Inicio() {
  const { perfil } = useAuth()

  return (
    <div className="h-full flex items-center justify-center">
      <div className="bg-white rounded-2xl border border-[#f0d5c0] px-12 py-10 text-center">
        <div className="text-5xl text-[#c45000]">👁</div>
        <h2 className="text-2xl font-bold mt-3">Bienvenido, {perfil?.nombre}</h2>
        <div className="w-16 h-0.5 bg-[#e06820] mx-auto my-3" />
        <p className="font-bold">{perfil?.sucursal ?? 'Todas las sucursales'}</p>
      </div>
    </div>
  )
}