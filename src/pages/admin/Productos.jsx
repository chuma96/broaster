import { useEffect, useState } from 'react'
import { getProductos, getCategorias } from '../../services/api'
import api from '../../services/api'

const COLORES_CAT = [
    'bg-orange-100 text-orange-700',
    'bg-yellow-100 text-yellow-700',
    'bg-green-100 text-green-700',
    'bg-blue-100 text-blue-700',
    'bg-purple-100 text-purple-700',
]

const EMPTY_FORM = {
    nombre: '',
    descripcion: '',
    precio: '',
    categoria: '',
    disponible: true,
    imagen: null,
}

export default function Productos() {
    const [productos, setProductos] = useState([])
    const [categorias, setCategorias] = useState([])
    const [loading, setLoading] = useState(true)
    const [modalOpen, setModalOpen] = useState(false)
    const [editando, setEditando] = useState(null) // null = crear, objeto = editar
    const [form, setForm] = useState(EMPTY_FORM)
    const [preview, setPreview] = useState(null)
    const [confirmDelete, setConfirmDelete] = useState(null)
    const [saving, setSaving] = useState(false)
    const [filtro, setFiltro] = useState('todos')

    // const cargar = useCallback(async () => {
    //     setLoading(true)
    //     const [rProd, rCat] = await Promise.all([getProductos(), getCategorias()])
    //     setProductos(rProd.data)
    //     setCategorias(rCat.data)
    //     setLoading(false)
    // }, []) 

    useEffect(() => {
        const cargarDatos = async () => {
            setLoading(true)
            const [rProd, rCat] = await Promise.all([getProductos(), getCategorias()])
            setProductos(rProd.data)
            setCategorias(rCat.data)
            setLoading(false)
        }
        cargarDatos()
        }, []) 
    
        const cargar = async () => {
            const [rProd, rCat] = await Promise.all([getProductos(), getCategorias()])
            setProductos(rProd.data)
            setCategorias(rCat.data)
        }

    // useEffect(() => { cargar() }, [cargar])

    const abrirCrear = () => {
        setEditando(null)
        setForm(EMPTY_FORM)
        setPreview(null)
        setModalOpen(true)
    }

    const abrirEditar = (p) => {
        setEditando(p)
        setForm({
        nombre: p.nombre,
        descripcion: p.descripcion || '',
        precio: p.precio,
        categoria: p.categoria,
        disponible: p.disponible,
        imagen: null,
    })
        setPreview(p.imagen || null)
        setModalOpen(true)
    }

    const cerrarModal = () => {
        setModalOpen(false)
        setEditando(null)
        setForm(EMPTY_FORM)
        setPreview(null)
    }

    const handleImagen = (e) => {
        const file = e.target.files[0]
        if (!file) return
        setForm(f => ({ ...f, imagen: file }))
        setPreview(URL.createObjectURL(file))
    }

    const handleGuardar = async () => {
        if (!form.nombre || !form.precio || !form.categoria) return
        setSaving(true)
        const data = new FormData()
        data.append('nombre', form.nombre)
        data.append('descripcion', form.descripcion)
        data.append('precio', form.precio)
        data.append('categoria', form.categoria)
        data.append('disponible', form.disponible)
        if (form.imagen) data.append('imagen', form.imagen)

        try {
        if (editando) {
            await api.patch(`productos/${editando.id}/`, data, {
            headers: { 'Content-Type': 'multipart/form-data' },
            })
        } else {
            await api.post('productos/', data, {
            headers: { 'Content-Type': 'multipart/form-data' },
            })
        }
        await cargar()
        cerrarModal()
        } finally {
        setSaving(false)
        }
    }

    const toggleDisponible = async (p) => {
        await api.patch(`productos/${p.id}/`, { disponible: !p.disponible })
        cargar()
    }

    const eliminar = async () => {
        if (!confirmDelete) return
        await api.delete(`productos/${confirmDelete.id}/`)
        setConfirmDelete(null)
        cargar()
    }

    const productosFiltrados = productos.filter(p => {
        if (filtro === 'todos') return true
        if (filtro === 'disponible') return p.disponible
        if (filtro === 'no_disponible') return !p.disponible
        return p.categoria === parseInt(filtro)
    })

    const colorCat = (id) => COLORES_CAT[id % COLORES_CAT.length]
    const nombreCat = (id) => categorias.find(c => c.id === id)?.nombre || '—'

    return (
        <div className="p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Productos</h2>
            <button
            onClick={abrirCrear}
            className="bg-orange-600 hover:bg-orange-700 text-white font-semibold px-4 py-2 rounded-xl transition"
            >
            + Nuevo producto
            </button>
        </div>

        {/* Filtros */}
        <div className="flex gap-2 flex-wrap mb-6">
            {[
            { val: 'todos', label: 'Todos' },
            { val: 'disponible', label: 'Disponibles' },
            { val: 'no_disponible', label: 'No disponibles' },
            ...categorias.map(c => ({ val: String(c.id), label: ` ${c.nombre}` })),
            ].map(f => (
            <button
                key={f.val}
                onClick={() => setFiltro(f.val)}
                className={`px-3 py-1 rounded-full text-sm font-semibold border transition
                ${filtro === f.val
                    ? 'bg-orange-600 text-white border-orange-600'
                    : 'bg-white text-gray-600 border-gray-300 hover:border-orange-400'
                }`}
            >
                {f.label}
            </button>
            ))}
        </div>

        {/* Grid de productos */}
        {loading ? (
            <div className="text-center text-gray-400 py-16">Cargando productos...</div>
        ) : productosFiltrados.length === 0 ? (
            <div className="text-center text-gray-400 py-16">No hay productos aquí aún.</div>
        ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {productosFiltrados.map(p => (
                <div
                key={p.id}
                className={`bg-white rounded-2xl shadow overflow-hidden flex flex-col transition
                    ${!p.disponible ? 'opacity-60' : ''}`}
                >
                {/* Imagen */}
                <div className="h-40 bg-orange-50 flex items-center justify-center overflow-hidden">
                    {p.imagen
                    ? <img src={p.imagen} alt={p.nombre} className="w-full h-full object-cover" />
                    : <span className="text-5xl"></span>
                    }
                </div>

                {/* Info */}
                <div className="p-3 flex flex-col flex-1">
                    <div className="flex items-start justify-between gap-1">
                    <h3 className="font-bold text-gray-800 text-sm leading-tight">{p.nombre}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap ${colorCat(p.categoria)}`}>
                        {nombreCat(p.categoria)}
                    </span>
                    </div>

                    {p.descripcion && (
                    <p className="text-xs text-gray-500 mt-1 line-clamp-2">{p.descripcion}</p>
                    )}

                    <p className="text-orange-600 font-bold mt-2 text-base">Bs. {p.precio}</p>

                    {/* Acciones */}
                    <div className="flex gap-2 mt-3">
                    {/* Toggle disponible */}
                    <button
                        onClick={() => toggleDisponible(p)}
                        title={p.disponible ? 'Marcar no disponible' : 'Marcar disponible'}
                        className={`flex-1 py-1 rounded-lg text-xs font-semibold border transition
                        ${p.disponible
                            ? 'bg-green-50 text-green-700 border-green-300 hover:bg-green-100'
                            : 'bg-gray-50 text-gray-500 border-gray-300 hover:bg-gray-100'
                        }`}
                    >
                        {p.disponible ? ' Disponible' : ' No disponible'}
                    </button>

                    {/* Editar */}
                    <button
                        onClick={() => abrirEditar(p)}
                        className="px-3 py-1 rounded-lg text-xs font-semibold border border-blue-300 text-blue-600 hover:bg-blue-50 transition"
                    >
                        
                    </button>

                    {/* Eliminar */}
                    <button
                        onClick={() => setConfirmDelete(p)}
                        className="px-3 py-1 rounded-lg text-xs font-semibold border border-red-300 text-red-500 hover:bg-red-50 transition"
                    >
                        🗑️
                    </button>
                    </div>
                </div>
                </div>
            ))}
            </div>
        )}

        {/* ── MODAL CREAR / EDITAR ── */}
        {modalOpen && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
                <div className="p-5 border-b flex items-center justify-between">
                <h3 className="text-lg font-bold text-gray-800">
                    {editando ? '✏️ Editar producto' : '➕ Nuevo producto'}
                </h3>
                <button onClick={cerrarModal} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
                </div>

                <div className="p-5 flex flex-col gap-4 max-h-[70vh] overflow-y-auto">
                {/* Imagen */}
                <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-1">Imagen</label>
                    <div
                    onClick={() => document.getElementById('input-imagen').click()}
                    className="h-36 rounded-xl border-2 border-dashed border-orange-300 bg-orange-50 flex items-center justify-center cursor-pointer hover:bg-orange-100 transition overflow-hidden"
                    >
                    {preview
                        ? <img src={preview} alt="preview" className="w-full h-full object-cover rounded-xl" />
                        : <span className="text-4xl">📷</span>
                    }
                    </div>
                    <input id="input-imagen" type="file" accept="image/*" className="hidden" onChange={handleImagen} />
                </div>

                {/* Nombre */}
                <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-1">Nombre *</label>
                    <input
                    type="text"
                    value={form.nombre}
                    onChange={e => setForm(f => ({ ...f, nombre: e.target.value }))}
                    placeholder="Ej: Pollo entero broaster"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400"
                    />
                </div>

                {/* Descripción */}
                <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-1">Descripción</label>
                    <textarea
                    value={form.descripcion}
                    onChange={e => setForm(f => ({ ...f, descripcion: e.target.value }))}
                    placeholder="Descripción opcional..."
                    rows={2}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400 resize-none"
                    />
                </div>

                {/* Precio */}
                <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-1">Precio (Bs.) *</label>
                    <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={form.precio}
                    onChange={e => setForm(f => ({ ...f, precio: e.target.value }))}
                    placeholder="0.00"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400"
                    />
                </div>

                {/* Categoría */}
                <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-1">Categoría *</label>
                    <select
                    value={form.categoria}
                    onChange={e => setForm(f => ({ ...f, categoria: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400"
                    >
                    <option value="">Seleccionar categoría...</option>
                    {categorias.map(c => (
                        <option key={c.id} value={c.id}>{c.nombre}</option>
                    ))}
                    </select>
                </div>

                {/* Disponible */}
                <div className="flex items-center gap-3">
                    <label className="text-sm font-semibold text-gray-700">Disponible</label>
                    <button
                    onClick={() => setForm(f => ({ ...f, disponible: !f.disponible }))}
                    className={`relative w-12 h-6 rounded-full transition
                        ${form.disponible ? 'bg-green-500' : 'bg-gray-300'}`}
                    >
                    <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all
                        ${form.disponible ? 'left-7' : 'left-1'}`} />
                    </button>
                </div>
                </div>

                <div className="p-5 border-t flex gap-3 justify-end">
                <button
                    onClick={cerrarModal}
                    className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 text-sm font-semibold hover:bg-gray-50 transition"
                >
                    Cancelar
                </button>
                <button
                    onClick={handleGuardar}
                    disabled={saving || !form.nombre || !form.precio || !form.categoria}
                    className="px-4 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white text-sm font-semibold transition"
                >
                    {saving ? 'Guardando...' : editando ? 'Guardar cambios' : 'Crear producto'}
                </button>
                </div>
            </div>
            </div>
        )}

        {/* ── MODAL CONFIRMAR ELIMINAR ── */}
        {confirmDelete && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-2">¿Eliminar producto?</h3>
                <p className="text-gray-600 text-sm mb-6">
                Se eliminará <strong>{confirmDelete.nombre}</strong> de forma permanente.
                </p>
                <div className="flex gap-3 justify-end">
                <button
                    onClick={() => setConfirmDelete(null)}
                    className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 text-sm font-semibold hover:bg-gray-50 transition"
                >
                    Cancelar
                </button>
                <button
                    onClick={eliminar}
                    className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition"
                >
                    Sí, eliminar
                </button>
                </div>
            </div>
            </div>
        )}
        </div>
    )
}
