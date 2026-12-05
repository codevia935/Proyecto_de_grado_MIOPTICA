export type RolApp = 'admin' | 'empleado'

const ROLES_ADMIN = ['administrador', 'admin']

export function rolApp(rol: string | null | undefined): RolApp {
  const r = (rol ?? '').toLowerCase().trim()
  return ROLES_ADMIN.includes(r) ? 'admin' : 'empleado'
}

export const rutaInicio = (rol: RolApp) => (rol === 'admin' ? '/admin' : '/empleado')