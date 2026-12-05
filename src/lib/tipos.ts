export interface Imagen {
  url: string
  imagen_principal: boolean
}

export interface Inventario {
  id_sucursal: number
  stock: number
  min_stock: number
}

export interface Producto {
  id: number
  codigo_producto: string | null
  nombre: string
  marca: string | null
  modelo: string | null
  color: string | null
  descripcion: string | null
  precio: number
  is_active: boolean
  id_categoria: number | null
  categorias: { nombre: string } | null
  imagenes_productos: Imagen[]
  inventario_sucursal: Inventario[]
}

export interface Sucursal {
  id: number
  nombre: string
}