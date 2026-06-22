import { useEffect, useState } from 'react'
import api from '../../services/api'

const EMPTY_APERTURA = { monto_inicial: '' }
const EMPTY_CIERRE = {
    monto_final_efectivo: '',
    monto_final_qr: '',
    monto_final_tarjeta: '',
    observaciones: '',
}

export default function Caja() {
    const [caja, setCaja] = useState(null)
    const [loading, setLoading] = useState(true)
    const [modalApertura, setModalApertura] = useState(false)
    const [modalCierre, setModalCierre] = useState(false)
    const [formApertura, setFormApertura] = useState(EMPTY_APERTURA)
    const [formCierre, setFormCierre] = useState(EMPTY_CIERRE)
    const [saving, setSaving] = useState(false)
    const [historial, setHistorial] = useState([])

    const cargar = async () => {
        setLoading(true)
        try {
        const [rHoy, rHist] = await Promise.all([
            api.get('caja/hoy/'),
            api.get('caja/?ordering=-fecha'),
        ])
        setCaja(rHoy.data)
        setHistorial(rHist.data.slice(0, 7))
        } finally {
        setLoading(false)
        }
    }

    useEffect(() => {
        const init = async () => {
        setLoading(true)
        try {
            const [rHoy, rHist] = await Promise.all([
            api.get('caja/hoy/'),
            api.get('caja/'),
            ])
            setCaja(rHoy.data)
            setHistorial(rHist.data.slice(0, 7))
        } finally {
            setLoading(false)
        }
        }
        init()
    }, [])

    const abrirCaja = async () => {
        setSaving(true)
        try {
        await api.post('caja/', { monto_inicial: formApertura.monto_inicial || 0 })
        await cargar()
        setModalApertura(false)
        setFormApertura(EMPTY_APERTURA)
        } finally {
        setSaving(false)
        }
    }

    const cerrarCaja = async () => {
        setSaving(true)
        try {
        await api.post(`caja/${caja.id}/cerrar/`, formCierre)
        await cargar()
        setModalCierre(false)
        setFormCierre(EMPTY_CIERRE)
        } finally {
        setSaving(false)
        }
    }

    const totalCierre = () => {
        return (
        parseFloat(formCierre.monto_final_efectivo || 0) +
        parseFloat(formCierre.monto_final_qr || 0) +
        parseFloat(formCierre.monto_final_tarjeta || 0)
        ).toFixed(2)
    }

    const formatFecha = (f) => new Date(f).toLocaleDateString('es-BO', {
        day: '2-digit', month: 'short', year: 'numeric'
    })

    const formatHora = (f) => new Date(f).toLocaleTimeString('es-BO', {
        hour: '2-digit', minute: '2-digit'
    })

    if (loading) return <div className="p-4 text-center text-gray-400 py-16">Cargando caja...</div>

    return (
        <div className="p-4 max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Control de Caja</h2>

        {/* Estado actual de la caja */}
        {!caja ? (
            // Sin caja hoy
            <div className="bg-white rounded-2xl shadow p-8 text-center mb-6">
            <p className="text-5xl mb-4"></p>
            <p className="text-xl font-bold text-gray-700 mb-1">Caja cerrada</p>
            <p className="text-gray-400 text-sm mb-6">No hay caja abierta para hoy</p>
            <button
                onClick={() => setModalApertura(true)}
                className="bg-green-600 hover:bg-green-700 text-white font-bold px-6 py-3 rounded-xl transition"
            >
                Abrir caja del día
            </button>
            </div>
        ) : caja.estado === 'abierta' ? (
            // Caja abierta
            <div className="bg-green-50 border border-green-300 rounded-2xl shadow p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
                <div>
                <span className="bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">🟢 ABIERTA</span>
                <p className="text-gray-500 text-sm mt-1">Abierta por <strong>{caja.abierta_por_nombre}</strong> a las {formatHora(caja.hora_apertura)}</p>
                </div>
                <p className="text-2xl font-bold text-green-700">Bs. {caja.monto_inicial}</p>
            </div>
            <p className="text-xs text-gray-400 mb-4">Monto inicial en caja</p>
            <button
                onClick={() => setModalCierre(true)}
                className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-3 rounded-xl transition"
            >
                Cerrar caja y hacer corte
            </button>
            </div>
        ) : (
            // Caja cerrada hoy (ya se hizo el corte)
            <div className="bg-gray-50 border border-gray-300 rounded-2xl shadow p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
                <div>
                <span className="bg-gray-500 text-white text-xs font-bold px-3 py-1 rounded-full">CERRADA</span>
                <p className="text-gray-500 text-sm mt-1">Cerrada por <strong>{caja.cerrada_por_nombre}</strong> a las {formatHora(caja.hora_cierre)}</p>
                </div>
                <p className="text-2xl font-bold text-gray-700">Bs. {caja.total_vendido}</p>
            </div>

            {/* Resumen del corte */}
            <div className="grid grid-cols-3 gap-3 mt-4">
                <div className="bg-white rounded-xl p-3 text-center shadow-sm">
                <p className="text-xs text-gray-500">💵 Efectivo</p>
                <p className="font-bold text-gray-800">Bs. {caja.monto_final_efectivo}</p>
                </div>
                <div className="bg-white rounded-xl p-3 text-center shadow-sm">
                <p className="text-xs text-gray-500">📱 QR</p>
                <p className="font-bold text-gray-800">Bs. {caja.monto_final_qr}</p>
                </div>
                <div className="bg-white rounded-xl p-3 text-center shadow-sm">
                <p className="text-xs text-gray-500">💳 Tarjeta</p>
                <p className="font-bold text-gray-800">Bs. {caja.monto_final_tarjeta}</p>
                </div>
            </div>

            {caja.observaciones && (
                <p className="text-sm text-gray-500 mt-3 italic">{caja.observaciones}</p>
            )}
            </div>
        )}

        {/* Historial últimos 7 días */}
        {historial.length > 0 && (
            <div className="bg-white rounded-2xl shadow p-4">
            <h3 className="font-bold text-gray-700 mb-3">Historial reciente</h3>
            <div className="flex flex-col gap-2">
                {historial.map(c => (
                <div key={c.id} className="flex items-center justify-between py-2 border-b last:border-0">
                    <div>
                    <p className="text-sm font-semibold text-gray-700">{formatFecha(c.fecha)}</p>
                    <p className="text-xs text-gray-400">{c.abierta_por_nombre}</p>
                    </div>
                    <div className="text-right">
                    <p className="text-sm font-bold text-gray-800">Bs. {c.total_vendido}</p>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full
                        ${c.estado === 'abierta' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'}`}>
                        {c.estado}
                    </span>
                    </div>
                </div>
                ))}
            </div>
            </div>
        )}

        {/* ── MODAL APERTURA ── */}
        {modalApertura && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
                <div className="p-5 border-b flex items-center justify-between">
                <h3 className="text-lg font-bold text-gray-800">Abrir caja</h3>
                <button onClick={() => setModalApertura(false)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
                </div>
                <div className="p-5">
                <label className="text-sm font-semibold text-gray-700 block mb-1">Monto inicial en caja (Bs.)</label>
                <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={formApertura.monto_inicial}
                    onChange={e => setFormApertura({ monto_inicial: e.target.value })}
                    placeholder="0.00"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-green-400"
                />
                <p className="text-xs text-gray-400 mt-2">Cuánto efectivo hay en caja al abrir el día</p>
                </div>
                <div className="p-5 border-t flex gap-3 justify-end">
                <button onClick={() => setModalApertura(false)} className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 text-sm font-semibold hover:bg-gray-50 transition">
                    Cancelar
                </button>
                <button onClick={abrirCaja} disabled={saving} className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white text-sm font-semibold transition">
                    {saving ? 'Abriendo...' : 'Abrir caja'}
                </button>
                </div>
            </div>
            </div>
        )}

        {/* ── MODAL CIERRE ── */}
        {modalCierre && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
                <div className="p-5 border-b flex items-center justify-between">
                <h3 className="text-lg font-bold text-gray-800">Corte de caja</h3>
                <button onClick={() => setModalCierre(false)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
                </div>
                <div className="p-5 flex flex-col gap-4">
                <p className="text-sm text-gray-500">Ingresa el total recaudado por método de pago</p>

                {[
                    { key: 'monto_final_efectivo', label: '💵 Efectivo (Bs.)' },
                    { key: 'monto_final_qr',       label: '📱 QR (Bs.)' },
                    { key: 'monto_final_tarjeta',  label: '💳 Tarjeta (Bs.)' },
                ].map(({ key, label }) => (
                    <div key={key}>
                    <label className="text-sm font-semibold text-gray-700 block mb-1">{label}</label>
                    <input
                        type="number"
                        min="0"
                        step="0.5"
                        value={formCierre[key]}
                        onChange={e => setFormCierre(f => ({ ...f, [key]: e.target.value }))}
                        placeholder="0.00"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400"
                    />
                    </div>
                ))}

                {/* Total calculado */}
                <div className="bg-orange-50 rounded-xl p-3 flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-700">Total del día</span>
                    <span className="text-xl font-bold text-orange-600">Bs. {totalCierre()}</span>
                </div>

                <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-1">Observaciones (opcional)</label>
                    <textarea
                    value={formCierre.observaciones}
                    onChange={e => setFormCierre(f => ({ ...f, observaciones: e.target.value }))}
                    placeholder="Notas del día..."
                    rows={2}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400 resize-none"
                    />
                </div>
                </div>
                <div className="p-5 border-t flex gap-3 justify-end">
                <button onClick={() => setModalCierre(false)} className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 text-sm font-semibold hover:bg-gray-50 transition">
                    Cancelar
                </button>
                <button onClick={cerrarCaja} disabled={saving} className="px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white text-sm font-semibold transition">
                    {saving ? 'Cerrando...' : 'Cerrar y guardar'}
                </button>
                </div>
            </div>
            </div>
        )}
        </div>
    )
}
