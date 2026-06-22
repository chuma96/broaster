import { useEffect, useState } from 'react'
import { getProductos, getCategorias, crearPedido } from '../../services/api'
import Ticket from '../../components/public/Ticket'
import api from '../../services/api'

export default function Venta() {
    const [productos, setProductos] = useState([])
    const [categorias, setCategorias] = useState([])
    const [categoriaActiva, setCategoriaActiva] = useState(null)
    const [busqueda, setBusqueda] = useState('')
    const [carrito, setCarrito] = useState([])
    const [nombre, setNombre] = useState('')
    const [tipo, setTipo] = useState('llevar')
    const [pago, setPago] = useState('efectivo')
    const [montoRecibido, setMontoRecibido] = useState('')
    const [enviando, setEnviando] = useState(false)
    const [ticketData, setTicketData] = useState(null)
    const [itemsTicket, setItemsTicket] = useState([])
    const [totalDia, setTotalDia] = useState(0)
    const [ventasDia, setVentasDia] = useState(0)

    useEffect(() => {
      const init = async () => {
        const [rProd, rCat] = await Promise.all([getProductos(), getCategorias()])
        const rPedidos = await api.get('pedidos/')
        const hoy = new Date().toDateString()
        const pedidosHoy = rPedidos.data.filter(p =>
            new Date(p.creado).toDateString() === hoy && p.estado !== 'cancelado'
        )
        setVentasDia(pedidosHoy.length)
        setTotalDia(pedidosHoy.reduce((acc, p) => acc + parseFloat(p.total), 0))
        setProductos(rProd.data)
        setCategorias(rCat.data)
      }
      init()
    }, [])

    const agregar = (p) => {
      setCarrito(prev => {
        const existe = prev.find(i => i.id === p.id)
        if (existe) return prev.map(i => i.id === p.id ? { ...i, cantidad: i.cantidad + 1 } : i)
        return [...prev, { ...p, cantidad: 1 }]
      })
    }

    const quitar = (id) => setCarrito(prev => prev.filter(i => i.id !== id))

    const cambiarCantidad = (id, valor) => {
      // Si está vacío, solo actualizar el display sin quitar del carrito
        if (valor === '' || valor === '0') {
          setCarrito(prev => prev.map(i => i.id === id ? { ...i, cantidad: valor } : i))
          return
        }
        const cantidad = parseInt(valor)
        if (isNaN(cantidad) || cantidad < 1) return
        setCarrito(prev => prev.map(i => i.id === id ? { ...i, cantidad } : i))
    }

    const limpiar = () => {
        setCarrito([])
        setNombre('')
        setTipo('llevar')
        setPago('efectivo')
        setMontoRecibido('')
    }

    const total = () => carrito.reduce((acc, i) => acc + parseFloat(i.precio) * i.cantidad, 0)
    // const total = () => carrito.reduce((acc, i) => {
    //   const cant = parseInt(i.cantidad) || 0
    //   return acc + parseFloat(i.precio) * cant
    // }, 0)

    const cambio = () => {
        const recibido = parseFloat(montoRecibido)
        if (!recibido || recibido < total()) return null
        return (recibido - total()).toFixed(2)
    }

    const productosFiltrados = productos.filter(p => {
        const coincideCategoria = categoriaActiva ? p.categoria === categoriaActiva : true
        const coincideBusqueda = p.nombre.toLowerCase().includes(busqueda.toLowerCase())
        return coincideCategoria && coincideBusqueda
    })

    const handleVenta = async () => {
      if (!carrito.length) return alert('Agrega productos')
      if (pago === 'efectivo' && montoRecibido && parseFloat(montoRecibido) < total()) {
        return alert('El monto recibido es menor al total')
      }
      setEnviando(true)
      try {
        const res = await crearPedido({
          tipo,
          pago,
          nombre_cliente: nombre || 'Cliente mostrador',
          total: total(),
          detalles_data: carrito.map(i => ({
            producto_id: i.id,
            cantidad: parseInt(i.cantidad),
            precio_unitario: parseFloat(i.precio),
          }))
        })
        setItemsTicket([...carrito])
        setTicketData({ ...res.data, cambio: cambio(), monto_recibido: montoRecibido })
        limpiar()
        setVentasDia(v => v + 1)
        setTotalDia(t => t + total())
      } finally {
        setEnviando(false)
      }
    }

    return (
        <div className="flex flex-col lg:flex-row h-[calc(100vh-56px)] lg:h-[calc(100vh-64px)] gap-3 lg:gap-4 overflow-hidden">

          {/* ── PANEL IZQUIERDO: Productos ── */}
          <div className="flex-1 flex flex-col overflow-hidden min-h-0">
                      {/* Resumen del día */}
            <div className="flex gap-2 sm:gap-3 mb-3">
              <div className="bg-white rounded-xl shadow px-3 sm:px-4 py-2 flex items-center gap-2">
                <span className="text-xs text-gray-500">Ventas hoy</span>
                <span className="font-bold text-gray-800">{ventasDia}</span>
              </div>
              <div className="bg-white rounded-xl shadow px-3 sm:px-4 py-2 flex items-center gap-2">
                <span className="text-xs text-gray-500">Total del día</span>
                <span className="font-bold text-orange-600">Bs. {totalDia.toFixed(2)}</span>
              </div>
            </div>
            <div className="mb-3">
              <input
                type="text"
                placeholder="🔍 Buscar producto..."
                value={busqueda}
                onChange={e => setBusqueda(e.target.value)}
                className="w-full border border-gray-300 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-orange-400 mb-2"
              />
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                <button
                  onClick={() => setCategoriaActiva(null)}
                  className={`shrink-0 px-3 py-1 rounded-full text-sm font-semibold transition
                    ${!categoriaActiva ? 'bg-orange-600 text-white' : 'bg-white text-gray-600 border border-gray-300 hover:border-orange-400'}`}
                >
                  Todos
                </button>
                {categorias.map(c => (
                  <button
                    key={c.id}
                    onClick={() => setCategoriaActiva(c.id)}
                    className={`shrink-0 px-3 py-1 rounded-full text-sm font-semibold transition
                      ${categoriaActiva === c.id ? 'bg-orange-600 text-white' : 'bg-white text-gray-600 border border-gray-300 hover:border-orange-400'}`}
                  >
                    {c.nombre}
                  </button>
                ))}
              </div>
            </div>

              <div className="flex-1 overflow-y-auto grid grid-cols-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-3 gap-2 sm:gap-3 items-start pb-3">

                {productosFiltrados.map(p => (
                  <button
                    key={p.id}
                    onClick={() => agregar(p)}
                      className="bg-white rounded-xl shadow p-2 sm:p-3 text-left hover:shadow-md hover:border-orange-300 border border-transparent transition">
                    {p.imagen
                      ? <img src={p.imagen} alt={p.nombre} className="w-full aspect-square object-cover rounded-lg" />
                      : <div className="w-full aspect-square bg-orange-50 rounded-lg mb-2 flex items-center justify-center text-3xl"></div>
                    }
                    <p className="font-semibold text-gray-800 text-xs sm:text-sm leading-tight overflow-hidden mt-1">{p.nombre}</p>
                    <p className="text-orange-600 font-bold mt-1 text-sm sm:text-base">
                      Bs. {p.precio}
                    </p>
                  </button>
                ))}
            </div>
          </div>

          <div className="w-full lg:w-80 shrink-0 bg-white rounded-2xl shadow flex flex-col overflow-hidden max-h-[45vh] lg:max-h-none">

            <div className="bg-orange-600 text-white px-4 py-3 flex items-center justify-between shrink-0">
              <h2 className="font-bold text-lg">Venta</h2>
              {carrito.length > 0 && (
                <button onClick={limpiar} className="text-orange-200 text-xs hover:text-white transition">
                  Limpiar ✕
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2 min-h-0">
              {carrito.length === 0 ? (
                <div className="flex-1 flex items-center justify-center text-gray-300 text-sm">
                  Toca un producto para agregar
                </div>
              ) : (
                carrito.map(i => (
                  <div key={i.id} className="bg-gray-50 rounded-xl p-2">
                    <div className="flex justify-between items-start">
                      <p className="text-sm font-semibold text-gray-800 flex-1 leading-tight">{i.nombre}</p>
                      <button onClick={() => quitar(i.id)} className="text-red-400 hover:text-red-600 text-xs ml-2">✕</button>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      {/* Cantidad con input directo */}
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => cambiarCantidad(i.id, i.cantidad - 1)}
                          className="w-6 h-6 rounded-full bg-gray-200 hover:bg-gray-300 text-sm font-bold flex items-center justify-center"
                        >−</button>
                        <input
                          type="number"
                          min="1"
                          value={i.cantidad}
                          onChange={e => cambiarCantidad(i.id, e.target.value)}
                          className="w-10 text-center text-sm font-bold border border-gray-300 rounded-lg focus:outline-none focus:border-orange-400"
                        />
                        <button
                          onClick={() => cambiarCantidad(i.id, i.cantidad + 1)}
                          className="w-6 h-6 rounded-full bg-orange-100 hover:bg-orange-200 text-orange-600 text-sm font-bold flex items-center justify-center"
                        >+</button>
                      </div>
                      <span className="text-orange-600 font-bold text-sm">
                        Bs. {(parseFloat(i.precio) * i.cantidad).toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {carrito.length > 0 && (
              <div className="border-t p-3 flex flex-col gap-2 shrink-0">
                {/* Total */}
                <div className="flex justify-between items-center font-bold text-lg">
                  <span>Total:</span>
                  <span className="text-orange-600">Bs. {total().toFixed(2)}</span>
                </div>

                <input
                  type="text"
                  placeholder="Nombre cliente (opcional)"
                  value={nombre}
                  onChange={e => setNombre(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-orange-400"
                />

                {/* Tipo y pago */}
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={tipo}
                    onChange={e => setTipo(e.target.value)}
                    className="border border-gray-300 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:border-orange-400"
                  >
                    <option value="llevar">Llevar</option>
                    <option value="mesa">Mesa</option>
                    <option value="delivery">Delivery</option>
                  </select>
                  <select
                    value={pago}
                    onChange={e => { setPago(e.target.value); setMontoRecibido('') }}
                    className="border border-gray-300 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:border-orange-400"
                  >
                    <option value="efectivo">Efectivo</option>
                    <option value="qr">QR</option>
                    <option value="transferencia">Transf.</option>
                  </select>
                </div>

                {pago === 'efectivo' && (
                  <div className="bg-gray-50 rounded-xl p-2 flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <label className="text-xs text-gray-500 w-24">Recibido (Bs.)</label>
                      <input
                        type="number"
                        min={total()}
                        step="0.5"
                        value={montoRecibido}
                        onChange={e => setMontoRecibido(e.target.value)}
                        placeholder="0.00"
                        className="flex-1 border border-gray-300 rounded-lg px-2 py-1 text-sm focus:outline-none focus:border-orange-400"
                      />
                    </div>
                    {cambio() !== null && (
                      <div className="flex justify-between items-center px-1">
                        <span className="text-xs text-gray-500">Cambio:</span>
                        <span className="font-bold text-green-600">Bs. {cambio()}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Botón cobrar */}
                <button
                  onClick={handleVenta}
                  disabled={enviando}
                  className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl text-lg transition"
                >
                  {enviando ? 'Procesando...' : 'Cobrar'}
                </button>
              </div>
            )}
          </div>

          {/* Ticket */}
          {ticketData && (
              <Ticket
                pedido={ticketData}
                items={itemsTicket}
                onCerrar={() => { setTicketData(null); setItemsTicket([]) }}
              />
          )}
        </div>
    )
}
