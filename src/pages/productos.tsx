import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../context/authContext'
import { cargarProductos, cargarSucursales } from '../lib/productosApi'
import { FILAS_POR_PAGINA, SUCURSALES_VISIBLES } from '../lib/config'
import type { Producto, Sucursal } from '../lib/tipos'

type CampoBusqueda = 'todos' | 'nombre' | 'marca' | 'modelo' | 'color' | 'codigo' | 'categoria'
type Estado = 'todos' | 'activos' | 'inactivos'

const CAMPOS: { valor: CampoBusqueda; etiqueta: string }[] = [
  { valor: 'todos',     etiqueta: 'Todos los campos' },
  { valor: 'nombre',    etiqueta: 'Nombre / Tipo' },
  { valor: 'marca',     etiqueta: 'Marca' },
  { valor: 'modelo',    etiqueta: 'Modelo' },
  { valor: 'color',     etiqueta: 'Color' },
  { valor: 'codigo',    etiqueta: 'Código' },
  { valor: 'categoria', etiqueta: 'Categoría' },
]

function textoDe(p: Producto, campo: CampoBusqueda): string {
  const v = {
    nombre: p.nombre,
    marca: p.marca,
    modelo: p.modelo,
    color: p.color,
    codigo: p.codigo_producto,
    categoria: p.categorias?.nombre,
  }
  const lista = campo === 'todos' ? Object.values(v) : [v[campo]]
  return lista.map((x) => (x ?? '').toLowerCase()).join(' ')
}

function imagenPrincipal(p: Producto): string | undefined {
  const img = p.imagenes_productos.find((i) => i.imagen_principal) ?? p.imagenes_productos[0]
  return img?.url
}

const claseTag = (activo: boolean) =>
  `px-3 h-8 rounded-lg text-sm border ${
    activo
      ? 'bg-[#c45000] text-white border-[#c45000]'
      : 'bg-white text-[#c08060] border-[#f0d5c0] hover:border-[#c45000] hover:text-[#c45000]'
  }`

export default function Productos({ soloMiSucursal = false }: { soloMiSucursal?: boolean }) {
  const { perfil } = useAuth()

  const [productos, setProductos] = useState<Producto[]>([])
  const [sucursales, setSucursales] = useState<Sucursal[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const [texto, setTexto] = useState('')
  const [campo, setCampo] = useState<CampoBusqueda>('todos')
  const [idSucursal, setIdSucursal] = useState<number | null>(null)
  const [categoria, setCategoria] = useState<number | null>(null)
  const [estado, setEstado] = useState<Estado>('todos')
  const [pagina, setPagina] = useState(0)
  const [ampliada, setAmpliada] = useState<string | null>(null)

  // El vendedor queda fijo en su sucursal
  const sucursalFija = soloMiSucursal ? perfil?.id_sucursal ?? null : null
  const sucursalActiva = sucursalFija ?? idSucursal
  const sucursalNoHabilitada =
    soloMiSucursal && (sucursalFija === null || !SUCURSALES_VISIBLES.includes(sucursalFija))

  useEffect(() => {
    Promise.all([cargarProductos(), cargarSucursales()])
      .then(([prods, sucs]) => {
        setProductos(prods)
        setSucursales(sucs)
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Error al cargar datos'))
      .finally(() => setCargando(false))
  }, [])

  useEffect(() => {
    setPagina(0)
  }, [texto, campo, idSucursal, categoria, estado])

  const nombreSucursal = useMemo(() => {
    const m: Record<number, string> = {}
    sucursales.forEach((s) => (m[s.id] = s.nombre))
    return m
  }, [sucursales])

  const categorias = useMemo(() => {
    const m = new Map<number, string>()
    productos.forEach((p) => {
      if (p.id_categoria && p.categorias) m.set(p.id_categoria, p.categorias.nombre)
    })
    return Array.from(m, ([id, nombre]) => ({ id, nombre }))
  }, [productos])

  const filtrados = useMemo(() => {
    const terminos = texto.trim().toLowerCase().split(/\s+/).filter(Boolean)
    return productos.filter((p) => {
      if (estado === 'activos' && !p.is_active) return false
      if (estado === 'inactivos' && p.is_active) return false
      if (categoria !== null && p.id_categoria !== categoria) return false

      if (sucursalActiva !== null) {
        const inv = p.inventario_sucursal.find((i) => i.id_sucursal === sucursalActiva)
        if (!inv || inv.stock === 0) return false // oculta stock 0 en la sucursal elegida
      }

      if (terminos.length) {
        const t = textoDe(p, campo)
        if (!terminos.every((x) => t.includes(x))) return false
      }
      return true
    })
  }, [productos, texto, campo, categoria, estado, sucursalActiva])

  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / FILAS_POR_PAGINA))
  const paginaActual = Math.min(pagina, totalPaginas - 1)
  const inicio = paginaActual * FILAS_POR_PAGINA
  const visibles = filtrados.slice(inicio, inicio + FILAS_POR_PAGINA)

  if (cargando) return <p>Cargando productos...</p>
  if (error) return <p className="text-red-700">⚠ {error}</p>
  if (sucursalNoHabilitada) {
    return (
      <p className="text-[#8c4c20]">
        Tu sucursal no está habilitada en esta versión beta del prototipo.
      </p>
    )
  }

  const etiquetaSucursal =
    sucursalActiva !== null
      ? nombreSucursal[sucursalActiva] ?? `Sucursal ${sucursalActiva}`
      : 'Todas las sucursales habilitadas'

  return (
    <div>
      <h2 className="text-2xl font-bold text-[#3a1800]">
        {soloMiSucursal ? 'Inventario de mi sucursal' : 'Productos'}
      </h2>
      <p className="text-sm text-[#c08060] mb-4">
        {soloMiSucursal ? etiquetaSucursal : 'Catálogo general de productos (solo consulta)'}
      </p>

      {/* Controles */}
      <div className="flex flex-wrap gap-2 mb-3">
        <select
          value={campo}
          onChange={(e) => setCampo(e.target.value as CampoBusqueda)}
          className="h-10 px-2 rounded-lg border-2 border-[#c45000] bg-[#fff4ee] text-[#c45000] font-bold text-sm"
        >
          {CAMPOS.map((c) => (
            <option key={c.valor} value={c.valor}>{c.etiqueta}</option>
          ))}
        </select>

        <input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="🔍  Buscar… (puedes combinar palabras)"
          className="flex-1 min-w-48 h-10 px-3 rounded-lg border border-[#f0d5c0] bg-white outline-none focus:border-[#c45000]"
        />

        {!soloMiSucursal && (
          <select
            value={idSucursal ?? ''}
            onChange={(e) => setIdSucursal(e.target.value ? Number(e.target.value) : null)}
            className="h-10 px-2 rounded-lg border border-[#f0d5c0] bg-white text-sm"
          >
            <option value="">Todas las sucursales</option>
            {sucursales.map((s) => (
              <option key={s.id} value={s.id}>{s.nombre}</option>
            ))}
          </select>
        )}

        <div className="flex gap-1">
          {(['todos', 'activos', 'inactivos'] as Estado[]).map((e) => (
            <button key={e} onClick={() => setEstado(e)} className={claseTag(estado === e)}>
              {e[0].toUpperCase() + e.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Categorías */}
      <div className="flex flex-wrap gap-2 mb-3">
        <button onClick={() => setCategoria(null)} className={claseTag(categoria === null)}>
          Todas
        </button>
        {categorias.map((c) => (
          <button key={c.id} onClick={() => setCategoria(c.id)} className={claseTag(categoria === c.id)}>
            {c.nombre}
          </button>
        ))}
      </div>

      <p className="text-sm text-[#c08060] mb-2">
        {filtrados.length} producto{filtrados.length !== 1 ? 's' : ''} — {etiquetaSucursal}
      </p>

      {/* Tabla */}
      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-xs tracking-wider text-[#c45000] border-b-2 border-[#f0d5c0]">
            <tr>
              <th className="p-3">IMG</th>
              <th>TIPO</th>
              <th>MARCA</th>
              <th>MODELO</th>
              <th>CÓDIGO</th>
              <th>CATEGORÍA</th>
              <th>PRECIO</th>
              <th className="text-center">STOCK</th>
              {sucursalActiva === null && <th>POR SUCURSAL</th>}
            </tr>
          </thead>
          <tbody>
            {visibles.map((p) => {
              const filas =
                sucursalActiva !== null
                  ? p.inventario_sucursal.filter((i) => i.id_sucursal === sucursalActiva)
                  : p.inventario_sucursal
              const stock = filas.reduce((a, i) => a + i.stock, 0)
              const alerta = p.is_active && filas.some((i) => i.stock <= i.min_stock)
              const img = imagenPrincipal(p)

              return (
                <tr key={p.id} className={`border-t border-orange-50 ${p.is_active ? '' : 'text-gray-400'}`}>
                  <td className="p-2">
                    {img && (
                      <img
                        src={img}
                        alt={p.nombre}
                        loading="lazy"
                        onClick={() => setAmpliada(img)}
                        className="w-12 h-12 object-cover rounded-lg cursor-pointer"
                      />
                    )}
                  </td>
                  <td className="font-bold">{p.nombre}</td>
                  <td>{p.marca ?? '—'}</td>
                  <td>{p.modelo ?? '—'}</td>
                  <td className="font-mono text-xs">{p.codigo_producto ?? '—'}</td>
                  <td>{p.categorias?.nombre ?? '—'}</td>
                  <td className="font-mono font-bold text-[#1250c4]">
                    ${Number(p.precio).toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                  <td
                    className={`text-center font-mono font-bold ${
                      alerta ? 'text-red-600' : p.is_active ? 'text-green-700' : ''
                    }`}
                  >
                    {alerta ? '⚠ ' : ''}{stock}
                  </td>
                  {sucursalActiva === null && (
                    <td className="text-xs text-[#8c4c20]">
                      {p.inventario_sucursal
                        .map((i) => `${nombreSucursal[i.id_sucursal] ?? i.id_sucursal}: ${i.stock}`)
                        .join(' · ')}
                    </td>
                  )}
                </tr>
              )
            })}
            {visibles.length === 0 && (
              <tr>
                <td colSpan={9} className="p-6 text-center text-[#c08060]">
                  No hay productos que coincidan con los filtros.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Paginación */}
      <div className="flex items-center justify-center gap-3 mt-4">
        <button
          disabled={paginaActual === 0}
          onClick={() => setPagina(paginaActual - 1)}
          className="px-4 h-9 rounded-lg border-2 border-[#c45000] text-[#c45000] disabled:opacity-40"
        >
          ‹ Anterior
        </button>
        <span className="text-sm font-bold text-[#8c4c20]">
          {filtrados.length === 0
            ? '—'
            : `Página ${paginaActual + 1} de ${totalPaginas} (${inicio + 1}–${Math.min(
                inicio + FILAS_POR_PAGINA,
                filtrados.length
              )} de ${filtrados.length})`}
        </span>
        <button
          disabled={paginaActual >= totalPaginas - 1}
          onClick={() => setPagina(paginaActual + 1)}
          className="px-4 h-9 rounded-lg border-2 border-[#c45000] text-[#c45000] disabled:opacity-40"
        >
          Siguiente ›
        </button>
      </div>

      {/* Imagen ampliada */}
      {ampliada && (
        <div
          onClick={() => setAmpliada(null)}
          className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 cursor-pointer"
        >
          <img src={ampliada} alt="Producto" className="max-h-[80vh] max-w-[80vw] rounded-xl" />
        </div>
      )}
    </div>
  )
}