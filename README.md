# MIOPTICA – Sistema web de control de inventarios multisucursal

Prototipo web del proyecto de grado **«Sistema web y aplicación móvil para la optimización del control de inventarios mediante lectura de códigos de barras. Caso: MIOPTICA»**.

- **Autor:** Gabriel Leonardo Paredes Gutierrez – Ingeniería de Sistemas, Universidad Salesiana de Bolivia
- **Docente guía:** Cristian Mondaca Cori
- **Asignatura:** Taller de Grado I
- **Estado:** prototipo parcial (solo inicio de sesión y consulta)

---

## Descripción

Este repositorio contiene un **prototipo web parcial** del sistema propuesto para MIOPTICA, una óptica de La Paz que opera en tres establecimientos: Casa Matriz, Sucursal Miraflores y Sucursal Medicentro.

El prototipo demuestra dos funciones:

1. **Inicio de sesión con roles**: Gerente Propietaria (administrador) y encargado de establecimiento.
2. **Consulta de productos y existencias por establecimiento**: el administrador consulta todos los establecimientos habilitados; el encargado consulta solo el suyo.

No es el sistema completo. Las demás funciones descritas en el proyecto de grado se desarrollarán en las siguientes iteraciones (ver [Alcance del prototipo](#alcance-del-prototipo)).

## Problema

MIOPTICA no contaba con un inventario completo, organizado y centralizado. La información de los productos y sus cantidades no estaba consolidada entre los tres establecimientos, y no existía un procedimiento digital para registrar entradas, salidas por venta y traspasos. Por eso no era posible conocer con precisión qué productos había ni en qué establecimiento se encontraban.

## Objetivo general del proyecto

Desarrollar un sistema web y una aplicación móvil Android con lectura de códigos de barras que permitan registrar, identificar y controlar las existencias y los movimientos de inventario de los tres establecimientos de MIOPTICA.

## Beneficiarios

- **Directos:** la Gerente Propietaria, que dispondrá de información consolidada de los tres establecimientos, y los encargados de cada establecimiento, que podrán consultar las existencias.
- **Indirectos:** los clientes, que podrán recibir una respuesta más rápida sobre la disponibilidad de un producto.

## Solución propuesta (proyecto completo)

Un sistema web centralizado y una aplicación móvil Android que comparten una misma base de datos. A cada modelo de producto se le asigna un código que se imprime como código de barras (Code 128), lo que permite leerlo con la cámara del teléfono, consultar sus existencias y registrar sus movimientos en cualquier establecimiento.

| Componente | Función | Estado en este prototipo |
|---|---|---|
| Inicio de sesión y roles | Acceso diferenciado para administrador y encargado | **Implementado** |
| Consulta de productos y existencias por establecimiento | Inventario en tabla y catálogo en tarjetas | **Implementado** |
| Registro y edición de productos | Alta de productos y generación de etiquetas Code 128 | Pendiente (iteración 1) |
| Aplicación móvil Android | Lectura de códigos con la cámara y conteo físico | Pendiente (iteración 2) |
| Movimientos de inventario | Entradas, ventas, anulaciones y traspasos | Pendiente (iteración 3) |
| Ajustes y reportes | Ajustes por conteo físico y reportes por establecimiento | Pendiente (iteración 4) |

## Funcionamiento del prototipo

1. El usuario ingresa su correo y contraseña.
2. El sistema valida las credenciales en Supabase y lee el rol y el establecimiento del usuario.
3. Lo redirige al panel que corresponde a su rol.
4. El usuario consulta los productos y sus existencias.

| Entrada | Resultado esperado |
|---|---|
| Credenciales del administrador | Panel con selector de establecimiento; consulta de todos los establecimientos habilitados |
| Credenciales de un encargado | Panel con los productos y existencias de su establecimiento únicamente, sin selector |
| Credenciales incorrectas | Mensaje de error |
| Usuario sin perfil o desactivado | Acceso denegado con mensaje |

**Funciones de consulta incluidas:** búsqueda, filtros (marca, color, rango de precio, stock mínimo, solo con stock), filtro por categoría, alerta de stock bajo, paginación y detalle del producto.

Las categorías corresponden a los grupos de productos de MIOPTICA: monturas, gafas, sobremonturas, y productos de limpieza, accesorios y lentes de contacto.

## Alcance del prototipo

- Es un prototipo **parcial y de solo lectura**: no permite registrar, editar ni eliminar productos.
- Muestra únicamente los establecimientos habilitados [Casa Matriz y Sucursal Miraflores, cuyo levantamiento físico ya concluyó] y los productos que tienen imagen registrada.
- No incluye todavía la lectura de códigos de barras ni la aplicación móvil Android.
- [DATOS: indicar el origen exacto. Por ejemplo: «Los datos provienen del levantamiento físico del inventario de MIOPTICA, autorizado por la Gerente Propietaria, sin precios de costo ni información confidencial» o «Los datos son de prueba».]
- La restricción por establecimiento se aplica en la aplicación. Las políticas de seguridad por fila (RLS) en la base de datos se completarán en una etapa posterior.

## Criterios de evaluación previstos (proyecto completo)

Según el proyecto de grado, la solución se evaluará con estos indicadores:

- Rendimiento del conteo físico (unidades por hora).
- Porcentaje de unidades con diferencia entre el stock físico y el registrado.
- Tiempo para consultar la disponibilidad de un modelo en otro establecimiento.
- Porcentaje de lecturas correctas de códigos al primer intento.
- Porcentaje de casos de prueba aprobados (ventas simultáneas, traspasos, anulaciones).
- Usabilidad percibida mediante la escala SUS.

## Tecnologías

- React, Vite y TypeScript
- React Router
- Tailwind CSS
- Supabase (PostgreSQL y autenticación)
- Vercel (publicación)
- Git y GitHub

## Estructura del proyecto

```
src/
├── App.tsx                  Rutas por rol
├── components/              Diseño del panel y protección de rutas
├── context/AuthContext.tsx  Sesión y perfil del usuario
├── lib/                     Cliente de Supabase, roles, menús, consultas y configuración
└── pages/                   Inicio de sesión, Inicio, Productos (tabla) y Catálogo (tarjetas)
```

## Instrucciones de ejecución

**Opción recomendada:** abrir el prototipo publicado (enlace abajo).

**Ejecución local:**

1. Instalar Node.js (versión LTS).
2. Clonar el repositorio:
   ```
   git clone https://github.com/codevia935/Proyecto_de_grado_MIOPTICA.git
   ```
3. Entrar a la carpeta del proyecto e instalar las dependencias:
   ```
   npm install
   ```
4. Copiar `.env.example` como `.env.local` y completar las variables de Supabase. Por seguridad no se publican en el repositorio; se entregan a los evaluadores por separado.
5. Ejecutar:
   ```
   npm run dev
   ```
   y abrir `http://localhost:5173`.

Las credenciales de prueba se entregan en el anexo del documento del proyecto de grado.

## Prototipo publicado


https://proyecto-de-grado-mioptica.vercel.app