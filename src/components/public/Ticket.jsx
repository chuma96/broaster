import { useRef } from 'react'

export default function Ticket({ pedido, items, onCerrar }) {
    const ticketRef = useRef()

    const handleImprimir = () => {
        const contenido = ticketRef.current.innerHTML
        const ventana = window.open('', '_blank', 'width=400,height=600')
        ventana.document.write(`
            <html>
                <head>

                  <title>Ticket #${pedido.numero_dia}</title>
                    <style>
                      * { margin: 0; padding: 0; box-sizing: border-box; }
                      body { font-family: 'Courier New', monospace; font-size: 13px; padding: 10px; width: 280px; }
                      .center { text-align: center; }
                      .bold { font-weight: bold; }
                      .divider { border-top: 1px dashed #000; margin: 6px 0; }
                      .row { display: flex; justify-content: space-between; margin: 2px 0; }
                      .total { font-size: 16px; font-weight: bold; }
                      .numero { font-size: 32px; font-weight: bold; }
                    </style>
                </head>
              <body>${contenido}</body>
            </html>
        `)
      ventana.document.close()
      ventana.focus()
      setTimeout(() => { ventana.print(); ventana.close() }, 300)
    }

    const fecha = new Date().toLocaleDateString('es-BO', {
      day: '2-digit', month: '2-digit', year: 'numeric'
    })
    const hora = new Date().toLocaleTimeString('es-BO', {
      hour: '2-digit', minute: '2-digit'
    })

  return (
      <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">

              {/* Acciones */}
              <div className="flex items-center justify-between p-4 border-b">
                <h3 className="font-bold text-gray-800">Ticket generado</h3>
                <button onClick={onCerrar} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
              </div>

              {/* Ticket visual */}
              <div className="p-4 overflow-y-auto max-h-96">
                <div ref={ticketRef} className="font-mono text-sm">
                  {/* Encabezado */}
                  <div className="center bold" style={{textAlign:'center', fontWeight:'bold'}}>
                    <p>POLLOS 33</p>
                    <p style={{fontSize:'11px', color:'#666'}}>El mejor pollo broaster</p>
                  </div>

                  <div className="divider" style={{borderTop:'1px dashed #000', margin:'6px 0'}} />

                  {/* Número de ticket grande */}
                  <div className="center" style={{textAlign:'center', margin:'4px 0'}}>
                    <p style={{fontSize:'11px'}}>TICKET DEL DÍA</p>
                    <p className="numero" style={{fontSize:'40px', fontWeight:'bold', lineHeight:'1'}}>
                      #{pedido.numero_dia}
                    </p>
                    <p className="bold" style={{fontWeight:'bold', fontSize:'15px'}}>
                      {pedido.nombre_cliente || 'Cliente'}
                    </p>
                  </div>

                  <div className="divider" style={{borderTop:'1px dashed #000', margin:'6px 0'}} />

                  {/* Info */}
                  <div style={{margin:'4px 0'}}>
                    <div className="row" style={{display:'flex', justifyContent:'space-between'}}>
                      <span>Fecha:</span><span>{fecha}</span>
                    </div>
                    <div className="row" style={{display:'flex', justifyContent:'space-between'}}>
                      <span>Hora:</span><span>{hora}</span>
                    </div>
                    <div className="row" style={{display:'flex', justifyContent:'space-between'}}>
                      <span>Tipo:</span><span style={{textTransform:'capitalize'}}>{pedido.tipo}</span>
                    </div>
                    <div className="row" style={{display:'flex', justifyContent:'space-between'}}>
                      <span>Pago:</span><span style={{textTransform:'capitalize'}}>{pedido.pago}</span>
                    </div>
                  </div>

                  <div className="divider" style={{borderTop:'1px dashed #000', margin:'6px 0'}} />

                  {/* Detalle productos */}
                  <div style={{margin:'4px 0'}}>
                    {items.map((i, idx) => (
                      <div key={idx} className="row" style={{display:'flex', justifyContent:'space-between', margin:'2px 0'}}>
                        <span>{i.cantidad}x {i.nombre} <span style={{color:'#888', fontSize:'11px'}}>(c/u Bs. {parseFloat(i.precio).toFixed(2)})</span></span>
                        <span>Bs. {(parseFloat(i.precio) * i.cantidad).toFixed(2)}</span>
                      </div>
                    ))}

                  </div>

                  <div className="divider" style={{borderTop:'1px dashed #000', margin:'6px 0'}} />

                  {/* Total */}
                  <div className="row total" style={{display:'flex', justifyContent:'space-between', fontWeight:'bold', fontSize:'16px'}}>
                    <span>TOTAL:</span>
                    <span>Bs. {pedido.total}</span>
                  </div>

                  <div className="divider" style={{borderTop:'1px dashed #000', margin:'6px 0'}} />

                  {pedido.monto_recibido && (
                    <>
                      <div className="row" style={{display:'flex', justifyContent:'space-between', margin:'2px 0'}}>
                        <span>Recibido:</span>
                        <span>Bs. {parseFloat(pedido.monto_recibido).toFixed(2)}</span>
                      </div>
                      <div className="row" style={{display:'flex', justifyContent:'space-between', margin:'2px 0', fontWeight:'bold'}}>
                        <span>Cambio:</span>
                        <span>Bs. {pedido.cambio || '0.00'}</span>
                      </div>
                    </>
                  )}

                  <div className="center" style={{textAlign:'center', fontSize:'11px', color:'#666', marginTop:'4px'}}>
                    <p>¡Gracias por su preferencia!</p>
                    <p>Su pedido está siendo preparado</p>
                  </div>
                </div>
              </div>

              {/* Botones */}
              <div className="p-4 border-t flex gap-3">
                <button
                  onClick={onCerrar}
                  className="flex-1 py-2 rounded-xl border border-gray-300 text-gray-600 text-sm font-semibold hover:bg-gray-50 transition"
                >
                  Cerrar
                </button>
                <button
                  onClick={handleImprimir}
                  className="flex-1 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold transition"
                >
                  🖨️ Imprimir
                </button>
              </div>
          </div>
      </div>
  )
}
