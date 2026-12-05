import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/authContext'
import type { ItemMenu } from '../lib/menus'

export default function DashboardLayout({ items }: { items: ItemMenu[] }) {
  const { perfil, logout } = useAuth()
  const nav = useNavigate()

  const salir = async () => {
    await logout()
    nav('/login', { replace: true })
  }

  return (
    <div className="min-h-screen flex bg-[#fff8f4]">
      <aside className="w-[230px] flex flex-col text-black bg-gradient-to-b from-[#c45000] via-[#e06820] to-[#b03a00]">
        <div className="h-[72px] flex items-center justify-center bg-black/25 border-b border-white/15">
          <span className="font-bold text-lg tracking-[3px]">👁 Óptica</span>
        </div>

        <nav className="flex-1 pt-2">
          {items.map((it, i) => (
            <NavLink
              key={it.to}
              to={it.to}
              end={i === 0}
              className={({ isActive }) =>
                `flex items-center h-[46px] border-l-[3px] font-bold ${
                  isActive
                    ? 'bg-black/20 border-black'
                    : 'border-transparent hover:bg-white/10'
                }`
              }
            >
              <span className="w-14 text-center text-lg">{it.icono}</span>
              <span>{it.texto}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/20">
          <div className="px-4 py-2 text-xs">
            {perfil?.nombre} · {perfil?.rol}
          </div>
          <button
            onClick={salir}
            className="w-full flex items-center h-12 font-bold text-left hover:bg-black/15"
          >
            <span className="w-14 text-center text-lg">🚪</span>
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6">
        <Outlet />
      </main>
    </div>
  )
}