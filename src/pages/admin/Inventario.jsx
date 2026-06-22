import { useEffect, useState } from 'react'
import api from '../../services/api'

const UNIDADES = { kg: 'kg', lt: 'lt', unidad: 'unid.', bolsa: 'bolsa' }

const EMPTY_INSUMO = { nombre: '', unidad: 'kg', stock_actual: '', stock_minimo: '' }
const EMPTY_MOV = { insumo: '', tipo: 'entrada', cantidad: '', descripcion: '' }

export default function Inventario() {
    const [insumos, setInsumos] = useState([])
    const [loading, setLoading] = useState(true)
    const [modalInsumo, setModalInsumo] = useState(false)
    const [modalMov, setModalMov] = useState(false)
    const [editando, setEditando] = useState(null)
    const [formInsumo, setFormInsumo] = useState(EMPTY_INSUMO)
    const [formMov, setFormMov] = useState(EMPTY_MOV)
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        const init = async () => {
            const res = await api.get('insumos/')
            setInsumos(res.data)
            setLoading(false)
        }
        init()
    }, [])

    const cargar = async () => {
    const res = await api.get('insumos/')
    setInsumos(res.data)
    }

    const abrirCrearInsumo = () => {
        setEditando(null)
        setFormInsumo(EMPTY_INSUMO)
        setModalInsumo(true)
    }

    const abrirEditarInsumo = (ins) => {
        setEditando(ins)
        setFormInsumo({
        nombre: ins.nombre,
        unidad: ins.unidad,
        stock_actual: ins.stock_actual,
        stock_minimo: ins.stock_minimo,
        })
        setModalInsumo(true)
    }

    const guardarInsumo = async () => {
        if (!formInsumo.nombre) return
        setSaving(true)
        try {
        if (editando) {
            await api.patch(`insumos/${editando.id}/`, formInsumo)
        } else {
            await api.post('insumos/', formInsumo)
        }
        await cargar()
        setModalInsumo(false)
        } finally {
        setSaving(false)
        }
    }

    const abrirMov = (insumo) => {
        setFormMov({ ...EMPTY_MOV, insumo: insumo.id })
        setModalMov(true)
    }

    const guardarMov = async () => {
        if (!formMov.insumo || !formMov.cantidad) return
        setSaving(true)
        try {
        await api.post('movimientos/', formMov)
        await cargar()
        setModalMov(false)
        } finally {
        setSaving(false)
        }
    }

    const stockColor = (ins) => {
        if (ins.stock_bajo) return 'bg-red-50 border-red-300'
        return 'bg-white'
    }

    const badgeStock = (ins) => {
        if (ins.stock_bajo)
        return <span className="text-xs bg-red-100 text-red-600 font-semibold px-2 py-0.5 rounded-full">Stock bajo</span>
        return <span className="text-xs bg-green-100 text-green-600 font-semibold px-2 py-0.5 rounded-full">OK</span>
    }

    return (
        <div className="p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Inventario</h2>
            <button
            onClick={abrirCrearInsumo}
            className="bg-orange-600 hover:bg-orange-700 text-white font-semibold px-4 py-2 rounded-xl transition"
            >
            + Nuevo insumo
            </button>
        </div>

        {/* Resumen */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
            <div className="bg-white rounded-xl shadow p-4">
            <p className="text-xs text-gray-500">Total insumos</p>
            <p className="text-2xl font-bold text-gray-800">{insumos.length}</p>
            </div>
            <div className="bg-white rounded-xl shadow p-4">
            <p className="text-xs text-gray-500">Stock bajo</p>
            <p className="text-2xl font-bold text-red-500">{insumos.filter(i => i.stock_bajo).length}</p>
            </div>
            <div className="bg-white rounded-xl shadow p-4">
            <p className="text-xs text-gray-500">Stock normal</p>
            <p className="text-2xl font-bold text-green-500">{insumos.filter(i => !i.stock_bajo).length}</p>
            </div>
        </div>

        {/* Lista insumos */}
        {loading ? (
            <div className="text-center text-gray-400 py-16">Cargando inventario...</div>
        ) : insumos.length === 0 ? (
            <div className="text-center text-gray-400 py-16">No hay insumos registrados.</div>
        ) : (
            <div className="grid gap-3">
            {insumos.map(ins => (
                <div key={ins.id} className={`rounded-xl shadow border p-4 flex items-center justify-between gap-4 ${stockColor(ins)}`}>
                <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-gray-800">{ins.nombre}</span>
                    {badgeStock(ins)}
                    </div>
                    <div className="flex gap-4 mt-1">
                    <span className="text-sm text-gray-600">
                        Stock: <strong className={ins.stock_bajo ? 'text-red-600' : 'text-gray-800'}>
                        {ins.stock_actual} {UNIDADES[ins.unidad]}
                        </strong>
                    </span>
                    <span className="text-sm text-gray-400">
                        Mínimo: {ins.stock_minimo} {UNIDADES[ins.unidad]}
                    </span>
                    </div>
                </div>

                <div className="flex gap-2">
                    <button
                    onClick={() => abrirMov(ins)}
                    className="px-3 py-1.5 rounded-lg text-sm font-semibold bg-orange-600 hover:bg-orange-700 text-white transition"
                    >
                    +/− Stock
                    </button>
                    <button
                    onClick={() => abrirEditarInsumo(ins)}
                    className="px-3 py-1.5 rounded-lg text-sm font-semibold border border-blue-300 text-blue-600 hover:bg-blue-50 transition"
                    >
                    ✏️
                    </button>
                </div>
                </div>
            ))}
            </div>
        )}

        {/* ── MODAL INSUMO ── */}
        {modalInsumo && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
                <div className="p-5 border-b flex items-center justify-between">
                <h3 className="text-lg font-bold text-gray-800">
                    {editando ? '✏️ Editar insumo' : '➕ Nuevo insumo'}
                </h3>
                <button onClick={() => setModalInsumo(false)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
                </div>

                <div className="p-5 flex flex-col gap-4">
                <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-1">Nombre *</label>
                    <input
                    type="text"
                    value={formInsumo.nombre}
                    onChange={e => setFormInsumo(f => ({ ...f, nombre: e.target.value }))}
                    placeholder="Ej: Aceite, Harina..."
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400"
                    />
                </div>

                <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-1">Unidad *</label>
                    <select
                    value={formInsumo.unidad}
                    onChange={e => setFormInsumo(f => ({ ...f, unidad: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400"
                    >
                    <option value="kg">Kilogramos (kg)</option>
                    <option value="lt">Litros (lt)</option>
                    <option value="unidad">Unidades</option>
                    <option value="bolsa">Bolsas</option>
                    </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-1">Stock actual</label>
                    <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={formInsumo.stock_actual}
                        onChange={e => setFormInsumo(f => ({ ...f, stock_actual: e.target.value }))}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400"
                    />
                    </div>
                    <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-1">Stock mínimo</label>
                    <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={formInsumo.stock_minimo}
                        onChange={e => setFormInsumo(f => ({ ...f, stock_minimo: e.target.value }))}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400"
                    />
                    </div>
                </div>
                </div>

                <div className="p-5 border-t flex gap-3 justify-end">
                <button
                    onClick={() => setModalInsumo(false)}
                    className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 text-sm font-semibold hover:bg-gray-50 transition"
                >
                    Cancelar
                </button>
                <button
                    onClick={guardarInsumo}
                    disabled={saving || !formInsumo.nombre}
                    className="px-4 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white text-sm font-semibold transition"
                >
                    {saving ? 'Guardando...' : editando ? 'Guardar cambios' : 'Crear insumo'}
                </button>
                </div>
            </div>
            </div>
        )}

        {/* ── MODAL MOVIMIENTO ── */}
        {modalMov && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
                <div className="p-5 border-b flex items-center justify-between">
                <h3 className="text-lg font-bold text-gray-800">Registrar movimiento</h3>
                <button onClick={() => setModalMov(false)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
                </div>

                <div className="p-5 flex flex-col gap-4">
                {/* Insumo seleccionado */}
                <div className="bg-orange-50 rounded-lg px-3 py-2 text-sm font-semibold text-orange-700">
                    {insumos.find(i => i.id === formMov.insumo)?.nombre}
                </div>

                {/* Tipo */}
                <div className="grid grid-cols-2 gap-2">
                    {['entrada', 'salida'].map(t => (
                    <button
                        key={t}
                        onClick={() => setFormMov(f => ({ ...f, tipo: t }))}
                        className={`py-2 rounded-lg text-sm font-semibold border transition capitalize
                        ${formMov.tipo === t
                            ? t === 'entrada'
                            ? 'bg-green-600 text-white border-green-600'
                            : 'bg-red-500 text-white border-red-500'
                            : 'bg-white text-gray-600 border-gray-300 hover:border-orange-400'
                        }`}
                    >
                        {t === 'entrada' ? 'Entrada' : 'Salida'}
                    </button>
                    ))}
                </div>

                {/* Cantidad */}
                <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-1">Cantidad *</label>
                    <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={formMov.cantidad}
                    onChange={e => setFormMov(f => ({ ...f, cantidad: e.target.value }))}
                    placeholder="0.00"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400"
                    />
                </div>

                {/* Descripción */}
                <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-1">Descripción (opcional)</label>
                    <input
                    type="text"
                    value={formMov.descripcion}
                    onChange={e => setFormMov(f => ({ ...f, descripcion: e.target.value }))}
                    placeholder="Ej: Compra proveedor, uso cocina..."
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400"
                    />
                </div>
                </div>

                <div className="p-5 border-t flex gap-3 justify-end">
                <button
                    onClick={() => setModalMov(false)}
                    className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 text-sm font-semibold hover:bg-gray-50 transition"
                >
                    Cancelar
                </button>
                <button
                    onClick={guardarMov}
                    disabled={saving || !formMov.cantidad}
                    className="px-4 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white text-sm font-semibold transition"
                >
                    {saving ? 'Guardando...' : 'Registrar'}
                </button>
                </div>
            </div>
            </div>
        )}
        </div>
    )
}
