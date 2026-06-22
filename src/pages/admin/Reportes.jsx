import { useEffect, useState } from 'react'
import api from '../../services/api'

const COLORES_PAGO = {
  efectivo: 'bg-green-500',
  qr: 'bg-blue-500',
  transferencia: 'bg-purple-500',
}

const ICONOS_PAGO = {
  efectivo: '',
  qr: '',
  transferencia: '',
}

export default function Reportes() {
  const [datos, setDatos] = useState(null)
  const [loading, setLoading] = useState(true)
  const [dias, setDias] = useState(7)

  const cargar = async (d) => {
    setLoading(true)
    try {
      const res = await api.get(`pedidos/reporte/?dias=${d}`)
      setDatos(res.data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { cargar(dias) }, [dias])

  const maxVenta = datos ? Math.max(...datos.ventas_por_dia.map(v => v.total), 1) : 1
  const totalPago = datos ? Object.values(datos.por_pago).reduce((a, b) => a + b, 0) : 1

  return (
    <div className="p-4 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Reportes</h2>
        <div className="flex gap-2">
          {[7, 15, 30].map(d => (
            <button
              key={d}
              onClick={() => setDias(d)}
              className={`px-3 py-1.5 rounded-lg text-sm font-semibold border transition
                ${dias === d ? 'bg-orange-600 text-white border-orange-600' : 'bg-white text-gray-600 border-gray-300 hover:border-orange-400'}`}
            >
              {d} días
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center text-gray-400 py-16">Cargando reportes...</div>
      ) : !datos ? null : (
        <div className="flex flex-col gap-6">

          {/* Resumen */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl shadow p-4 text-center">
              <p className="text-xs text-gray-500 mb-1">Total vendido</p>
              <p className="text-2xl font-bold text-orange-600">Bs. {datos.resumen.total.toFixed(2)}</p>
            </div>
            <div className="bg-white rounded-2xl shadow p-4 text-center">
              <p className="text-xs text-gray-500 mb-1">Pedidos</p>
              <p className="text-2xl font-bold text-gray-800">{datos.resumen.pedidos}</p>
            </div>
            <div className="bg-white rounded-2xl shadow p-4 text-center">
              <p className="text-xs text-gray-500 mb-1">Ticket promedio</p>
              <p className="text-2xl font-bold text-green-600">Bs. {datos.resumen.ticket_promedio.toFixed(2)}</p>
            </div>
          </div>

          {/* Ventas por día — gráfico de barras */}
          <div className="bg-white rounded-2xl shadow p-5">
            <h3 className="font-bold text-gray-700 mb-4">Ventas por día</h3>
            <div className="flex items-end gap-2 h-40">
              {datos.ventas_por_dia.map((v, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-xs text-orange-600 font-semibold">
                    {v.total > 0 ? `${v.total.toFixed(0)}` : ''}
                  </span>
                  <div
                    className="w-full bg-orange-500 rounded-t-lg transition-all"
                    style={{ height: `${(v.total / maxVenta) * 120}px`, minHeight: v.total > 0 ? '4px' : '0' }}
                  />
                  <span className="text-xs text-gray-500">{v.fecha}</span>
                  {v.pedidos > 0 && <span className="text-xs text-gray-400">{v.pedidos}p</span>}
                </div>
              ))}
            </div>
          </div>

          {/* Por método de pago */}
          <div className="bg-white rounded-2xl shadow p-5">
            <h3 className="font-bold text-gray-700 mb-4">Por método de pago</h3>
            {Object.keys(datos.por_pago).length === 0 ? (
              <p className="text-gray-400 text-sm">Sin datos</p>
            ) : (
              <div className="flex flex-col gap-3">
                {Object.entries(datos.por_pago).map(([metodo, monto]) => {
                  const pct = Math.round((monto / totalPago) * 100)
                  return (
                    <div key={metodo}>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-semibold text-gray-700">
                          {ICONOS_PAGO[metodo] || ''} {metodo.charAt(0).toUpperCase() + metodo.slice(1)}
                        </span>
                        <div className="flex gap-3 items-center">
                          <span className="text-xs text-gray-400">{pct}%</span>
                          <span className="font-bold text-gray-800">Bs. {monto.toFixed(2)}</span>
                        </div>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${COLORES_PAGO[metodo] || 'bg-gray-400'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Productos más vendidos */}
          <div className="bg-white rounded-2xl shadow p-5">
            <h3 className="font-bold text-gray-700 mb-4">Productos más vendidos</h3>
            {datos.productos_top.length === 0 ? (
              <p className="text-gray-400 text-sm">Sin datos</p>
            ) : (
              <div className="flex flex-col gap-2">
                {datos.productos_top.map((p, i) => (
                  <div key={i} className="flex items-center gap-3 py-2 border-b last:border-0">
                    <span className="text-lg font-bold text-orange-300 w-6">#{i + 1}</span>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800 text-sm">{p.producto__nombre}</p>
                      <p className="text-xs text-gray-400">{p.total_cantidad} unidades vendidas</p>
                    </div>
                    <span className="font-bold text-orange-600">Bs. {parseFloat(p.total_ingresos).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  )
}
