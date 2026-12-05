import { supabase } from './supabase'
import { SUCURSALES_VISIBLES, SOLO_CON_IMAGEN } from './config'
import type { Producto, Sucursal } from './tipos'

export async function cargarProductos(): Promise<Producto[]> {
  const imagenes = SOLO_CON_IMAGEN ? 'imagenes_productos!inner' : 'imagenes_productos'
  const TAM = 1000
  let todos: Producto[] = []

  for (let desde = 0; ; desde += TAM) {
    const { data, error } = await supabase
      .from('productos')
      .select(`
        id, codigo_producto, nombre, marca, modelo, color, descripcion,
        precio, is_active, id_categoria,
        categorias(nombre),
        ${imagenes}(url, imagen_principal),
        inventario_sucursal!inner(id_sucursal, stock, min_stock)
      `)
      .eq('eliminado', false)
      .in('inventario_sucursal.id_sucursal', SUCURSALES_VISIBLES)
      .order('id')
      .range(desde, desde + TAM - 1)

    if (error) throw new Error(error.message)
    const lote = (data ?? []) as unknown as Producto[]
    todos = todos.concat(lote)
    if (lote.length < TAM) break
  }

  return todos.sort((a, b) => a.nombre.localeCompare(b.nombre))
}

export async function cargarSucursales(): Promise<Sucursal[]> {
  const { data, error } = await supabase
    .from('sucursales')
    .select('id, nombre')
    .in('id', SUCURSALES_VISIBLES)
    .eq('is_active', true)
    .order('id')

  if (error) throw new Error(error.message)
  return (data ?? []) as Sucursal[]
}