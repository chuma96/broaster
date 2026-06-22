import useCarritoStore from '../../store/carritoStore'
import { useState } from 'react'
import { crearPedido } from '../../services/api'
import Ticket from './Ticket'

export default function Carrito() {
    const { items, quitar, limpiar, total } = useCarritoStore()
    const [nombre, setNombre] = useState('')
    const [tipo, setTipo] = useState('llevar')
    const [pago, setPago] = useState('efectivo')
    const [enviando, setEnviando] = useState(false)
    const [ticketData, setTicketData] = useState(null)
    const [itemsTicket, setItemsTicket] = useState([])

    const handlePedido = async () => {
      if (!items.length) return alert('Agrega productos al carrito')
      if (!nombre.trim()) return alert('Ingresa tu nombre')
      setEnviando(true)
      try {
        const res = await crearPedido({
          tipo,
          pago,
          nombre_cliente: nombre,
          total: total(),
          detalles_data: items.map(i => ({
            producto_id: i.id,
            cantidad: i.cantidad,
            precio_unitario: i.precio,
          }))
        })
        // Guardar datos para el ticket antes de limpiar
        setItemsTicket([...items])
        setTicketData(res.data)
        limpiar()
        setNombre('')
      } finally {
        setEnviando(false)
      }
    }

    const cerrarTicket = () => {
      setTicketData(null)
      setItemsTicket([])
    }

    return (
        <>
            <div className="bg-white rounded-xl shadow p-4 h-fit sticky top-4">
              <h2 className="font-bold text-lg mb-3">Tu pedido</h2>

              {items.length === 0 ? (
                <p className="text-gray-400 text-sm">Sin productos aún</p>
              ) : (
                <>
                  {/* Items */}
                  <div className="flex flex-col gap-2 mb-3">
                    {items.map(i => (
                      <div key={i.id} className="flex justify-between items-center text-sm">
                        <span className="text-gray-700">{i.cantidad}x {i.nombre}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-orange-600 font-semibold">Bs. {(i.precio * i.cantidad).toFixed(2)}</span>
                          <button onClick={() => quitar(i.id)} className="text-red-400 hover:text-red-600 transition">✕</button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Total */}
                  <div className="border-t pt-2 mb-3 font-bold flex justify-between">
                    <span>Total:</span>
                    <span className="text-orange-600">Bs. {total().toFixed(2)}</span>
                  </div>

                  {/* Nombre */}
                  <input
                    type="text"
                    placeholder="Tu nombre"
                    value={nombre}
                    onChange={e => setNombre(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:border-orange-400 mb-2"
                  />

                  {/* Tipo */}
                  <select
                    value={tipo}
                    onChange={e => setTipo(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:border-orange-400 mb-2"
                  >
                    <option value="llevar">Para llevar</option>
                    <option value="mesa">Para mesa</option>
                    <option value="delivery">Delivery</option>
                  </select>

                  {/* Pago */}
                  <select
                    value={pago}
                    onChange={e => setPago(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:border-orange-400 mb-3"
                  >
                    <option value="efectivo">Efectivo</option>
                    <option value="qr">QR</option>
                    <option value="transferencia">Transferencia</option>
                  </select>

                  {/* Botón */}
                  <button
                    onClick={handlePedido}
                    disabled={enviando}
                    className="w-full bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white py-2 rounded-lg font-bold transition"
                  >
                    {enviando ? 'Enviando...' : 'Hacer pedido'}
                  </button>
                </>
              )}
            </div>

            {/* Ticket modal */}
            {ticketData && (
              <Ticket
                pedido={ticketData}
                items={itemsTicket}
                onCerrar={cerrarTicket}
              />
            )}
        </>
    )
}
