export interface ItemMenu {
  to: string
  icono: string
  texto: string
}

export const MENU_ADMIN: ItemMenu[] = [
  { to: '/admin',            icono: '🏠', texto: 'Inicio' },
  { to: '/admin/inventario', icono: '📦', texto: 'Inventario' },
  { to: '/admin/reportes',   icono: '📊', texto: 'Reportes' },
  { to: '/admin/usuarios',   icono: '👤', texto: 'Usuarios' },
]

export const MENU_EMPLEADO: ItemMenu[] = [
  { to: '/empleado',            icono: '🏠', texto: 'Inicio' },
  { to: '/empleado/catalogo',   icono: '📦', texto: 'Catálogo' },
  { to: '/empleado/inventario', icono: '📑', texto: 'Inventario' },
  { to: '/empleado/atencion',   icono: '🛒', texto: 'Panel de Atención' },
]