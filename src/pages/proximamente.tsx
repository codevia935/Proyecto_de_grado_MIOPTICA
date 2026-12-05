export default function Proximamente({ nombre }: { nombre: string }) {
  return (
    <div className="h-full flex flex-col items-center justify-center">
      <h2 className="text-2xl font-bold">Sección: {nombre}</h2>
      <p className="font-bold mt-2">Próximamente</p>
    </div>
  )
}