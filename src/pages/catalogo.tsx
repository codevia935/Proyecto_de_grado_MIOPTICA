import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../context/authContext'
import { cargarProductos, cargarSucursales } from '../lib/productosApi'
import { CARDS_POR_PAGINA, SUCURSALES_VISIBLES } from '../lib/config'
import type { Inventario, Producto, Sucursal } from '../lib/tipos'

type CampoBusqueda = 'todos' | 'nombre' | 'marca' | 'modelo' | 'color' | 'codigo' | 'descripcion'

const CAMPOS: { valor: CampoBusqueda; etiqueta: string }[] = [
  { valor: 'todos',       etiqueta: 'Todos los campos' },
  { valor: 'nombre',      etiqueta: 'Nombre' },
  { valor: 'marca',       etiqueta: 'Marca' },
  { valor: 'modelo',      etiqueta: 'Modelo' },
  { valor: 'color',       etiqueta: 'Color' },
  { valor: 'codigo',      etiqueta: 'Código' },
  { valor: 'descripcion', etiqueta: 'Descripción' },
]

interface Filtros {
  marca: string
  color: string
  precioMin: number
  precioMax: number
  stockMin: number
  soloStock: boolean
}

const FILTROS_VACIOS: Filtros = {
  marca: '', color: '', precioMin: 0, precioMax: 0, stockMin: 0, soloStock: false,
}

// ── Helpers ─────────────────────────────────────────────────────
const precioFmt = (n: number) =>
  `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

const num = (v: string) => Math.max(0, Number(v) || 0)

function textoDe(p: Producto, campo: CampoBusqueda): string {
  const v = {
    nombre: p.nombre,
    marca: p.marca,
    modelo: p.modelo,
    color: p.color,
    codigo: p.codigo_producto,
    descripcion: p.descripcion,
  }
  const lista = campo === 'todos' ? Object.values(v) : [v[campo]]
  let t = lista.map((x) => (x ?? '').toLowerCase()).join(' ')
  // También permite buscar solo por los dígitos del código
  if (campo === 'todos' || campo === 'codigo') {
    t += ' ' + (p.codigo_producto ?? '').replace(/\D/g, '')
  }
  return t
}

function filasDe(p: Producto, idSuc: number | null): Inventario[] {
  return idSuc !== null
    ? p.inventario_sucursal.filter((i) => i.id_sucursal === idSuc)
    : p.inventario_sucursal
}

function stockDe(p: Producto, idSuc: number | null) {
  const filas = filasDe(p, idSuc)
  return {
    stock: filas.reduce((a, i) => a + i.stock, 0),
    alerta: filas.some((i) => i.stock <= i.min_stock),
  }
}

function imagenesDe(p: Producto) {
  const imgs = p.imagenes_productos
  const principal = imgs.find((i) => i.imagen_principal)?.url ?? imgs[0]?.url
  const secundaria = imgs.find((i) => !i.imagen_principal && i.url !== principal)?.url
  return { principal, secundaria }
}

function paginasVisibles(actual: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i)
  const set = new Set([0, total - 1, actual - 1, actual, actual + 1])
  const nums = Array.from(set).filter((n) => n >= 0 && n < total).sort((a, b) => a - b)
  const salida: (number | '…')[] = []
  nums.forEach((n, i) => {
    if (i > 0 && n - nums[i - 1] > 1) salida.push('…')
    salida.push(n)
  })
  return salida
}

const claseBtn = (activo: boolean) =>
  `px-3 h-8 rounded-full text-xs font-mono font-bold whitespace-nowrap border ${
    activo
      ? 'bg-[#c45000] text-white border-[#c45000]'
      : 'bg-white text-[#b06040] border-[#f0d5c0] hover:bg-[#fdf0e6] hover:border-[#c45000] hover:text-[#c45000]'
  }`

// ── Tarjeta ─────────────────────────────────────────────────────
function Tarjeta({ p, idSuc, onClick }: { p: Producto; idSuc: number | null; onClick: () => void }) {
  const { stock, alerta } = stockDe(p, idSuc)
  const { principal } = imagenesDe(p)
  const mm = [p.marca, p.modelo].filter(Boolean).join(' · ')

  const chip =
    stock === 0
      ? { t: 'Sin stock', c: 'bg-red-50 text-red-800 border-red-200' }
      : alerta
      ? { t: `⚠ ${stock}`, c: 'bg-amber-50 text-amber-800 border-amber-200' }
      : { t: `✓ ${stock}`, c: 'bg-green-50 text-green-800 border-green-200' }

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-2xl border border-[#f0d5c0] shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition cursor-pointer overflow-hidden"
    >
      <div className="h-44 bg-[#fff5ee] flex items-center justify-center">
        {principal ? (
          <img src={principal} alt={p.nombre} loading="lazy" className="w-full h-full object-cover" />
        ) : (
          <span className="text-4xl text-[#d4a880]">📷</span>
        )}
      </div>

      <div className="flex items-center justify-between px-4 h-8 bg-[#fdf0e6] border-y border-[#f0d5c0]">
        <span className="font-mono font-bold text-sm text-[#c45000]">{precioFmt(p.precio)}</span>
        <span className={`font-mono font-bold text-xs px-2 py-0.5 rounded-md border ${chip.c}`}>
          {chip.t}
        </span>
      </div>

      <div className="p-4 space-y-1">
        <h3 className="font-bold text-[#3a1800] leading-tight">{p.nombre}</h3>
        {mm && <p className="font-mono text-xs text-[#b06040]">{mm}</p>}
        {p.color && <p className="text-xs text-[#c45000]">🎨 {p.color}</p>}
        {p.descripcion && (
          <p className="text-xs italic text-[#c4a080] line-clamp-2">{p.descripcion}</p>
        )}
        <p className="font-mono text-xs italic text-[#c45000] pt-1">› Ver detalle completo</p>
      </div>
    </div>
  )
}

// ── Detalle (ventana emergente) ─────────────────────────────────
function Detalle({
  p, filas, nombreSucursal, onCerrar,
}: {
  p: Producto
  filas: Inventario[]
  nombreSucursal: Record<number, string>
  onCerrar: () => void
}) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onCerrar()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onCerrar])

  const { principal, secundaria } = imagenesDe(p)
  const mm = [p.marca, p.modelo].filter(Boolean).join(' · ')

  const marco = (url: string | undefined, etiqueta: string) => (
    <div className="flex-1">
      <div className="h-40 rounded-xl bg-[#fff5ee] border border-[#f0d5c0] flex items-center justify-center overflow-hidden">
        {url ? (
          <img src={url} alt={etiqueta} className="w-full h-full object-cover" />
        ) : (
          <span className="text-3xl text-[#d4a880]">📷</span>
        )}
      </div>
      <p className="text-center font-mono text-[10px] tracking-wider text-[#c4a080] mt-1">{etiqueta}</p>
    </div>
  )

  return (
    <div
      onClick={onCerrar}
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl"
      >
        <div className="h-16 px-6 flex items-center justify-between rounded-t-2xl text-white bg-gradient-to-br from-[#c45000] via-[#e06820] to-[#b03a00]">
          <span className="font-mono text-xs font-bold tracking-[3px]">DETALLE DEL PRODUCTO</span>
          <button
            onClick={onCerrar}
            className="w-8 h-8 rounded-full bg-white/15 border border-white/25 hover:bg-white/25"
          >
            ✕
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex gap-3">
            {marco(principal, 'IMAGEN PRINCIPAL')}
            {marco(secundaria, 'IMAGEN SECUNDARIA')}
          </div>

          <div>
            <h2 className="text-2xl font-bold text-[#3a1800]">{p.nombre}</h2>
            {mm && <p className="font-mono text-sm text-[#b06040]">{mm}</p>}
          </div>

          <div>
            <p className="font-mono text-[10px] font-bold tracking-[2px] text-[#c45000]">PRECIO</p>
            <p className="font-mono text-3xl font-bold text-[#c45000]">{precioFmt(p.precio)}</p>
          </div>

          <div className="flex flex-wrap gap-2 text-xs font-mono font-bold">
            {p.color && (
              <span className="px-3 py-1 rounded-lg border bg-orange-50 text-[#8c3a00] border-orange-200">
                🎨 {p.color}
              </span>
            )}
            {p.categorias && (
              <span className="px-3 py-1 rounded-lg border bg-amber-50 text-[#7a4a00] border-amber-200">
                🏷 {p.categorias.nombre}
              </span>
            )}
            <span
              className={`px-3 py-1 rounded-lg border ${
                p.is_active
                  ? 'bg-green-50 text-green-800 border-green-200'
                  : 'bg-red-50 text-red-800 border-red-200'
              }`}
            >
              {p.is_active ? '✅ Activo' : '⏸ Inactivo'}
            </span>
          </div>

          {p.descripcion && (
            <div>
              <p className="font-mono text-[10px] font-bold tracking-[2px] text-[#c45000] mb-1">
                DESCRIPCIÓN
              </p>
              <p className="text-[#5a3a20]">{p.descripcion}</p>
            </div>
          )}

          <div className="border-t border-[#f0d5c0] pt-4">
            <p className="font-mono text-[10px] font-bold tracking-[2px] text-[#c45000] mb-2">
              STOCK POR SUCURSAL
            </p>
            <div className="space-y-2">
              {filas.map((i) => {
                const est =
                  i.stock === 0
                    ? { ic: '❌', c: 'bg-red-50 text-red-800 border-red-200' }
                    : i.stock <= i.min_stock
                    ? { ic: '⚠', c: 'bg-amber-50 text-amber-800 border-amber-200' }
                    : { ic: '✅', c: 'bg-green-50 text-green-800 border-green-200' }
                return (
                  <div key={i.id_sucursal} className="flex items-center justify-between">
                    <span className="text-[#3a1800]">
                      🏪 {nombreSucursal[i.id_sucursal] ?? `Sucursal ${i.id_sucursal}`}
                    </span>
                    <span className={`font-mono font-bold text-sm px-3 py-1 rounded-lg border ${est.c}`}>
                      {est.ic} {i.stock} uds.
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Pantalla principal ──────────────────────────────────────────
export default function Catalogo({ soloMiSucursal = false }: { soloMiSucursal?: boolean }) {
  const { perfil } = useAuth()

  const [productos, setProductos] = useState<Producto[]>([])
  const [sucursales, setSucursales] = useState<Sucursal[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const [texto, setTexto] = useState('')
  const [campo, setCampo] = useState<CampoBusqueda>('todos')
  const [idSucursal, setIdSucursal] = useState<number | null>(null)
  const [categoria, setCategoria] = useState<number | null>(null)
  const [f, setF] = useState<Filtros>(FILTROS_VACIOS)
  const [panel, setPanel] = useState(false)
  const [pagina, setPagina] = useState(0)
  const [seleccionado, setSeleccionado] = useState<Producto | null>(null)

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
  }, [texto, campo, idSucursal, categoria, f])

  const nombreSucursal = useMemo(() => {
    const m: Record<number, string> = {}
    sucursales.forEach((s) => (m[s.id] = s.nombre))
    return m
  }, [sucursales])

  // Productos activos que están en el alcance (sucursal) elegido
  const base = useMemo(
    () =>
      productos.filter((p) => {
        if (!p.is_active) return false
        if (sucursalActiva !== null) {
          const inv = p.inventario_sucursal.find((i) => i.id_sucursal === sucursalActiva)
          if (!inv || inv.stock === 0) return false
        }
        return true
      }),
    [productos, sucursalActiva]
  )

  const categorias = useMemo(() => {
    const m = new Map<number, { nombre: string; n: number }>()
    base.forEach((p) => {
      if (p.id_categoria && p.categorias) {
        const c = m.get(p.id_categoria) ?? { nombre: p.categorias.nombre, n: 0 }
        c.n++
        m.set(p.id_categoria, c)
      }
    })
    return Array.from(m, ([id, v]) => ({ id, ...v })).sort((a, b) => a.nombre.localeCompare(b.nombre))
  }, [base])

  const filtrados = useMemo(() => {
    const terminos = texto.trim().toLowerCase().split(/\s+/).filter(Boolean)
    const marca = f.marca.trim().toLowerCase()
    const color = f.color.trim().toLowerCase()

    const lista = base.filter((p) => {
      if (categoria !== null && p.id_categoria !== categoria) return false

      if (terminos.length) {
        const t = textoDe(p, campo)
        if (!terminos.every((x) => t.includes(x))) return false
      }
      if (marca && !(p.marca ?? '').toLowerCase().includes(marca)) return false
      if (color && !(p.color ?? '').toLowerCase().includes(color)) return false

      const precio = Number(p.precio) || 0
      if (f.precioMin > 0 && precio < f.precioMin) return false
      if (f.precioMax > 0 && precio > f.precioMax) return false

      const { stock } = stockDe(p, sucursalActiva)
      if (f.stockMin > 0 && stock < f.stockMin) return false
      if (f.soloStock && stock <= 0) return false
      return true
    })

    return lista.sort(
      (a, b) =>
        (a.categorias?.nombre ?? 'zzz').localeCompare(b.categorias?.nombre ?? 'zzz') ||
        a.nombre.localeCompare(b.nombre)
    )
  }, [base, texto, campo, categoria, f, sucursalActiva])

  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / CARDS_POR_PAGINA))
  const paginaActual = Math.min(pagina, totalPaginas - 1)
  const inicio = paginaActual * CARDS_POR_PAGINA
  const visibles = filtrados.slice(inicio, inicio + CARDS_POR_PAGINA)

  // Las tarjetas de la página, agrupadas por categoría
  const secciones = useMemo(() => {
    const m = new Map<string, Producto[]>()
    visibles.forEach((p) => {
      const n = p.categorias?.nombre ?? 'Sin categoría'
      const lista = m.get(n) ?? []
      lista.push(p)
      m.set(n, lista)
    })
    return Array.from(m, ([nombre, prods]) => ({ nombre, prods }))
  }, [visibles])

  // Chips de filtros activos
  const chips: { etiqueta: string; quitar: () => void }[] = []
  if (texto.trim()) chips.push({ etiqueta: `🔍 "${texto.trim()}"`, quitar: () => setTexto('') })
  if (f.marca.trim()) chips.push({ etiqueta: `🏷 ${f.marca.trim()}`, quitar: () => setF((x) => ({ ...x, marca: '' })) })
  if (f.color.trim()) chips.push({ etiqueta: `🎨 ${f.color.trim()}`, quitar: () => setF((x) => ({ ...x, color: '' })) })
  if (f.precioMin > 0) chips.push({ etiqueta: `💰 ≥ $${f.precioMin}`, quitar: () => setF((x) => ({ ...x, precioMin: 0 })) })
  if (f.precioMax > 0) chips.push({ etiqueta: `💰 ≤ $${f.precioMax}`, quitar: () => setF((x) => ({ ...x, precioMax: 0 })) })
  if (f.stockMin > 0) chips.push({ etiqueta: `📦 ≥ ${f.stockMin} uds.`, quitar: () => setF((x) => ({ ...x, stockMin: 0 })) })
  if (f.soloStock) chips.push({ etiqueta: '✅ Con stock', quitar: () => setF((x) => ({ ...x, soloStock: false })) })

  const limpiarTodo = () => {
    setTexto('')
    setCampo('todos')
    setF(FILTROS_VACIOS)
    setCategoria(null)
  }

  if (cargando) return <p>Cargando catálogo...</p>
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

  const inputPanel =
    'h-9 px-2 rounded-lg border border-[#f0d5c0] bg-white text-sm outline-none focus:border-[#c45000] w-full'

  return (
    <div>
      <h2 className="text-3xl font-bold text-[#3a1800]">Catálogo</h2>
      <p className="text-[#b06040] mb-4">Productos disponibles en {etiquetaSucursal}</p>

      {/* Buscador */}
      <div className="flex flex-wrap items-center gap-2 bg-white rounded-2xl border-2 border-[#f0d5c0] focus-within:border-[#c45000] p-2">
        <select
          value={campo}
          onChange={(e) => setCampo(e.target.value as CampoBusqueda)}
          className="h-10 px-2 rounded-xl border-2 border-[#c45000] bg-[#fff4ee] text-[#c45000] font-bold text-sm"
        >
          {CAMPOS.map((c) => (
            <option key={c.valor} value={c.valor}>{c.etiqueta}</option>
          ))}
        </select>

        <input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="🔍  Buscar por nombre, marca, color, código…"
          className="flex-1 min-w-48 h-10 px-2 bg-transparent outline-none text-[#3a1800]"
        />

        {texto && (
          <button
            onClick={() => setTexto('')}
            className="w-8 h-8 rounded-lg bg-[#fdf0e6] text-[#b06040] hover:bg-[#f0d5c0]"
          >
            ✕
          </button>
        )}

        {!soloMiSucursal && (
          <select
            value={idSucursal ?? ''}
            onChange={(e) => setIdSucursal(e.target.value ? Number(e.target.value) : null)}
            className="h-9 px-2 rounded-xl border border-[#f0d5c0] bg-white text-sm"
          >
            <option value="">Todas las sucursales</option>
            {sucursales.map((s) => (
              <option key={s.id} value={s.id}>{s.nombre}</option>
            ))}
          </select>
        )}

        <button
          onClick={() => setPanel(!panel)}
          className="h-9 px-4 rounded-xl border border-[#f0d5c0] text-[#b06040] font-mono text-xs font-bold hover:bg-[#fdf0e6] hover:border-[#c45000] hover:text-[#c45000]"
        >
          {panel ? '✕ Cerrar filtros' : '⚙  Filtros avanzados'}
        </button>
      </div>
      <p className="text-xs text-[#a07050] mt-1 mb-2 pl-1">
        {campo === 'todos'
          ? 'Búsqueda en todos los campos — puedes combinar palabras'
          : `Filtrando en: ${CAMPOS.find((c) => c.valor === campo)?.etiqueta}`}
      </p>

      {/* Filtros avanzados */}
      {panel && (
        <div className="bg-[#fef9f5] border border-[#f0d5c0] rounded-xl p-4 mb-3 grid grid-cols-1 md:grid-cols-2 gap-3">
          <label className="text-xs font-mono font-bold text-[#c45000]">
            MARCA
            <input className={inputPanel} placeholder="ej: Aurora" value={f.marca}
              onChange={(e) => setF({ ...f, marca: e.target.value })} />
          </label>
          <label className="text-xs font-mono font-bold text-[#c45000]">
            COLOR
            <input className={inputPanel} placeholder="ej: negro" value={f.color}
              onChange={(e) => setF({ ...f, color: e.target.value })} />
          </label>
          <label className="text-xs font-mono font-bold text-[#c45000]">
            PRECIO MÍN.
            <input type="number" min={0} className={inputPanel} placeholder="Sin mín."
              value={f.precioMin || ''} onChange={(e) => setF({ ...f, precioMin: num(e.target.value) })} />
          </label>
          <label className="text-xs font-mono font-bold text-[#c45000]">
            PRECIO MÁX.
            <input type="number" min={0} className={inputPanel} placeholder="Sin máx."
              value={f.precioMax || ''} onChange={(e) => setF({ ...f, precioMax: num(e.target.value) })} />
          </label>
          <label className="text-xs font-mono font-bold text-[#c45000]">
            STOCK MÍN.
            <input type="number" min={0} className={inputPanel} placeholder="Cualquier stock"
              value={f.stockMin || ''} onChange={(e) => setF({ ...f, stockMin: num(e.target.value) })} />
          </label>
          <label className="flex items-center gap-2 text-sm text-[#3a1800] self-end h-9">
            <input type="checkbox" checked={f.soloStock}
              onChange={(e) => setF({ ...f, soloStock: e.target.checked })} />
            Solo con stock disponible
          </label>
          <button
            onClick={() => setF(FILTROS_VACIOS)}
            className="md:col-span-2 h-8 rounded-lg border border-[#f0d5c0] text-[#b06040] font-mono text-xs font-bold hover:bg-[#fdf0e6] hover:border-[#c45000]"
          >
            ↺ Limpiar filtros avanzados
          </button>
        </div>
      )}

      {/* Chips de filtros activos */}
      {chips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="font-mono text-xs text-[#b06040]">Filtros activos:</span>
          {chips.map((c, i) => (
            <span key={i} className="inline-flex items-center gap-1 pl-3 pr-1 py-0.5 rounded-full bg-[#fdf0e6] border border-[#f0d5c0] font-mono text-xs text-[#c45000]">
              {c.etiqueta}
              <button onClick={c.quitar} className="w-5 h-5 rounded-full hover:text-red-800">✕</button>
            </span>
          ))}
          {chips.length > 1 && (
            <button onClick={limpiarTodo}
              className="px-3 py-0.5 rounded-full bg-red-50 border border-red-200 font-mono text-xs font-bold text-red-800 hover:bg-red-100">
              Limpiar todo ✕
            </button>
          )}
        </div>
      )}

      {/* Categorías */}
      <div className="flex gap-2 overflow-x-auto pb-1 mb-2">
        <button onClick={() => setCategoria(null)} className={claseBtn(categoria === null)}>
          Todos · {base.length}
        </button>
        {categorias.map((c) => (
          <button key={c.id} onClick={() => setCategoria(c.id)} className={claseBtn(categoria === c.id)}>
            {c.nombre} · {c.n}
          </button>
        ))}
      </div>

      <p className="text-sm text-[#b06040] mb-2">
        {filtrados.length === 0
          ? 'No hay productos que coincidan con los filtros'
          : `Mostrando ${inicio + 1}–${Math.min(inicio + CARDS_POR_PAGINA, filtrados.length)} de ${filtrados.length} producto${filtrados.length !== 1 ? 's' : ''}`}
      </p>
      <div className="h-px bg-[#f0d5c0] mb-5" />

      {/* Secciones por categoría */}
      <div className="space-y-9">
        {secciones.map((s) => (
          <section key={s.nombre}>
            <div className="flex items-baseline gap-3 mb-2">
              <h3 className="font-mono text-sm font-bold tracking-[2px] text-[#c45000]">
                {s.nombre.toUpperCase()}
              </h3>
              <span className="text-sm text-[#b06040]">
                {s.prods.length} producto{s.prods.length !== 1 ? 's' : ''}
              </span>
            </div>
            <div className="h-px bg-[#f0d5c0] mb-4" />
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {s.prods.map((p) => (
                <Tarjeta key={p.id} p={p} idSuc={sucursalActiva} onClick={() => setSeleccionado(p)} />
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Paginador */}
      {totalPaginas > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-2 mt-8">
          <button
            disabled={paginaActual === 0}
            onClick={() => setPagina(paginaActual - 1)}
            className="px-4 h-9 rounded-lg border border-[#f0d5c0] bg-white text-[#b06040] font-mono text-xs font-bold hover:border-[#c45000] disabled:opacity-40"
          >
            ← Anterior
          </button>
          {paginasVisibles(paginaActual, totalPaginas).map((n, i) =>
            n === '…' ? (
              <span key={`p${i}`} className="px-1 text-[#b06040]">…</span>
            ) : (
              <button
                key={n}
                disabled={n === paginaActual}
                onClick={() => setPagina(n)}
                className={`w-8 h-8 rounded-md font-mono text-xs font-bold border ${
                  n === paginaActual
                    ? 'bg-[#c45000] text-white border-[#c45000]'
                    : 'bg-white text-[#b06040] border-[#f0d5c0] hover:border-[#c45000]'
                }`}
              >
                {n + 1}
              </button>
            )
          )}
          <button
            disabled={paginaActual >= totalPaginas - 1}
            onClick={() => setPagina(paginaActual + 1)}
            className="px-4 h-9 rounded-lg border border-[#f0d5c0] bg-white text-[#b06040] font-mono text-xs font-bold hover:border-[#c45000] disabled:opacity-40"
          >
            Siguiente →
          </button>
        </div>
      )}

      {seleccionado && (
        <Detalle
          p={seleccionado}
          filas={soloMiSucursal ? filasDe(seleccionado, sucursalFija) : seleccionado.inventario_sucursal}
          nombreSucursal={nombreSucursal}
          onCerrar={() => setSeleccionado(null)}
        />
      )}
    </div>
  )
}