import { useEffect, useState, useCallback, startTransition } from 'react'
import { getPedidos, actualizarPedido } from '../../services/api'

const ESTADOS = ['pendiente', 'preparando', 'listo', 'entregado', 'cancelado']

const COLORES = {
    pendiente:  'bg-yellow-100 text-yellow-800',
    preparando: 'bg-blue-100 text-blue-800',
    listo:      'bg-green-100 text-green-800',
    entregado:  'bg-gray-100 text-gray-800',
    cancelado:  'bg-red-100 text-red-800',
}

const esHoy = (fechaStr) => {
    const hoy = new Date()
    const fecha = new Date(fechaStr)
    return (
      fecha.getFullYear() === hoy.getFullYear() &&
      fecha.getMonth() === hoy.getMonth() &&
      fecha.getDate() === hoy.getDate()
    )
}

export default function Pedidos() {
    const [pedidos, setPedidos] = useState([])
    const [filtro, setFiltro] = useState('hoy')

    const cargarPedidos = useCallback(async () => {
        const res = await getPedidos()
        startTransition(() => setPedidos(res.data))
    }, [])

    useEffect(() => {
        cargarPedidos()
        const intervalo = setInterval(cargarPedidos, 10000)
        return () => clearInterval(intervalo)
    }, [cargarPedidos])

    const cambiarEstado = async (id, estado) => {
        await actualizarPedido(id, { estado })
        cargarPedidos()
    }

    const pedidosFiltrados = pedidos.filter(p => {
        if (filtro === 'hoy') return esHoy(p.creado)
        if (filtro === 'pendientes') return esHoy(p.creado) && ['pendiente', 'preparando'].includes(p.estado)
        return true // todos
    })

  const conteoHoy = pedidos.filter(p => esHoy(p.creado)).length
  const conteoPendientes = pedidos.filter(p => esHoy(p.creado) && ['pendiente', 'preparando'].includes(p.estado)).length

  return (
      <div className="p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-800">Pedidos</h2>
          <div className="text-sm text-gray-500">
              Actualiza cada 10s
          </div>
        </div>

        {/* Resumen del día */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="bg-white rounded-xl shadow p-3 text-center">
            <p className="text-xs text-gray-500">Hoy</p>
            <p className="text-2xl font-bold text-gray-800">{conteoHoy}</p>
          </div>
          <div className="bg-white rounded-xl shadow p-3 text-center">
            <p className="text-xs text-gray-500">Pendientes</p>
            <p className="text-2xl font-bold text-yellow-500">{conteoPendientes}</p>
          </div>
          <div className="bg-white rounded-xl shadow p-3 text-center">
            <p className="text-xs text-gray-500">Total</p>
            <p className="text-2xl font-bold text-orange-600">
              Bs. {pedidos.filter(p => esHoy(p.creado)).reduce((acc, p) => acc + parseFloat(p.total), 0).toFixed(2)}
            </p>
          </div>
        </div>

        {/* Filtros */}
        <div className="flex gap-2 mb-4">
          {[
            { val: 'hoy',       label: 'Hoy' },
            { val: 'pendientes',label: 'Pendientes' },
            { val: 'todos',     label: 'Todos' },
          ].map(f => (
            <button
              key={f.val}
              onClick={() => setFiltro(f.val)}
              className={`px-3 py-1.5 rounded-lg text-sm font-semibold border transition
                ${filtro === f.val
                  ? 'bg-orange-600 text-white border-orange-600'
                  : 'bg-white text-gray-600 border-gray-300 hover:border-orange-400'
                }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Lista pedidos */}
        {pedidosFiltrados.length === 0 ? (
          <div className="text-center text-gray-400 py-12">No hay pedidos aquí</div>
        ) : (
          <div className="grid gap-4">
            {pedidosFiltrados.map(p => (
              <div key={p.id} className="bg-white rounded-xl shadow p-4">
                <div className="flex justify-between items-start">
                  <div>
                    {/* Número del día en grande */}
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold text-orange-600">#{p.numero_dia}</span>
                      <span className="text-gray-400 text-sm">— {p.tipo}</span>
                    </div>
                    <p className="text-gray-700 font-semibold mt-0.5">
                        {p.nombre_cliente || 'Sin nombre'}
                    </p>
                    <p className="text-gray-500 text-sm">
                        {p.pago} — Bs. <span className="text-orange-600 font-bold">{p.total}</span>
                    </p>
                    {/* Detalles si existen */}
                    {p.detalles && p.detalles.length > 0 && (
                      <div className="mt-1">
                        {p.detalles.map(d => (
                          <p key={d.id} className="text-xs text-gray-400">
                            {d.cantidad}x {d.producto_nombre}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${COLORES[p.estado]}`}>
                      {p.estado}
                  </span>
                </div>

                <div className="flex gap-2 mt-3 flex-wrap">
                  {ESTADOS.map(e => (
                    <button
                      key={e}
                      onClick={() => cambiarEstado(p.id, e)}
                      disabled={p.estado === e}
                      className={`px-3 py-1 rounded-lg text-sm font-semibold border
                        ${p.estado === e
                          ? 'bg-orange-600 text-white border-orange-600'
                          : 'bg-white text-gray-600 border-gray-300 hover:border-orange-400'
                        }`}
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
  )
}
