import { useEffect, useState } from 'react'
import { getProductos, getCategorias } from '../services/api'
import useCarritoStore from '../store/carritoStore'
import HeaderMenu from '../components/public/HeaderMenu'
import Carrito from '../components/public/Carrito'

export default function Menu() {
    const [productos, setProductos] = useState([])
    const [categorias, setCategorias] = useState([])
    const [categoriaActiva, setCategoriaActiva] = useState(null)
    const { agregar } = useCarritoStore()

    useEffect(() => {
        getCategorias().then(r => setCategorias(r.data))
        getProductos().then(r => setProductos(r.data))
    }, [])

    const productosFiltrados = categoriaActiva
        ? productos.filter(p => p.categoria === categoriaActiva)
        : productos

    return (
        <div className="min-h-screen bg-orange-50">
        <HeaderMenu />

        <div className="max-w-5xl mx-auto p-4">

            <div className="flex gap-2 my-4 flex-wrap">
                <button
                    onClick={() => setCategoriaActiva(null)}
                    className={`px-4 py-2 rounded-full font-semibold transition
                    ${!categoriaActiva ? 'bg-orange-600 text-white' : 'bg-white text-orange-600 border border-orange-600 hover:bg-orange-50'}`}
                >
                    Todos
                </button>
                {categorias.map(c => (
                    <button
                    key={c.id}
                    onClick={() => setCategoriaActiva(c.id)}
                    className={`px-4 py-2 rounded-full font-semibold transition
                        ${categoriaActiva === c.id ? 'bg-orange-600 text-white' : 'bg-white text-orange-600 border border-orange-600 hover:bg-orange-50'}`}
                    >
                    {c.nombre}
                    </button>
                ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                <div className="md:col-span-2 grid grid-cols-2 gap-3">
                    {productosFiltrados.length === 0 ? (
                    <p className="text-gray-400 col-span-2 text-center py-8">No hay productos disponibles</p>
                    ) : (
                    productosFiltrados.map(p => (
                        <div key={p.id} className="bg-white rounded-xl shadow p-3 flex flex-col">
                        {p.imagen && (
                            <img src={p.imagen} alt={p.nombre} className="w-full aspect-square object-cover rounded-lg" />
                        )}
                        <h3 className="font-bold text-gray-800">{p.nombre}</h3>
                        {p.descripcion && <p className="text-gray-500 text-xs mt-1 flex-1">{p.descripcion}</p>}
                        <div className="flex justify-between items-center mt-2">
                            <span className="text-orange-600 font-bold">Bs. {p.precio}</span>
                            <button
                            onClick={() => agregar(p)}
                            className="bg-orange-600 hover:bg-orange-700 text-white px-3 py-1 rounded-lg text-sm transition"
                            >
                            + Agregar
                            </button>
                        </div>
                        </div>
                    ))
                    )}
                </div>

            <Carrito />
            </div>
        </div>
    </div>
    )
}
