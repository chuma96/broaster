import { Link, useLocation } from 'react-router-dom'
import useAuthStore from '../../store/authStore'

const NAV_ADMIN = [
    { to: '/admin/pedidos',    icon: '', label: 'Pedidos'    },
    { to: '/admin/venta',      icon: '', label: 'Venta'      },
    { to: '/admin/productos',  icon: '', label: 'Productos'  },
    { to: '/admin/inventario', icon: '', label: 'Inventario' },
    { to: '/admin/caja',       icon: '', label: 'Caja'       },
    { to: '/admin/reportes',   icon: '', label: 'Reportes'   },
]

const NAV_CAJERA = [
    { to: '/admin/pedidos', icon: '', label: 'Pedidos' },
    { to: '/admin/venta',   icon: '', label: 'Venta'   },
    { to: '/admin/caja',    icon: '', label: 'Caja'    },
]

export default function Sidebar({ abierto, onCerrar }) {
    const { rol } = useAuthStore()
    const location = useLocation()
    const NAV = rol === 'admin' ? NAV_ADMIN : NAV_CAJERA

    return (
        <>
          {/* Overlay oscuro en móvil cuando el sidebar está abierto */}
          {abierto && (
            <div
              onClick={onCerrar}
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            />
          )}

          {/* Sidebar */}
          <aside
              className={`fixed lg:static top-0 left-0 h-screen lg:min-h-screen w-64 lg:w-56
                bg-orange-600 text-white p-4 flex flex-col z-50
                transition-transform duration-300
                ${abierto ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
          >
            {/* Logo + botón cerrar (solo móvil) */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-2">
                <img src="/logo.jpeg" alt="Logo" className="w-10 h-10 rounded-full object-cover" />
                <h1 className="text-xl font-bold">Broastería</h1>
              </div>
              <button onClick={onCerrar} className="lg:hidden text-white text-2xl leading-none">✕</button>
            </div>

            <nav className="flex flex-col gap-1">
                {NAV.map(({ to, icon, label }) => {
                    const activo = location.pathname === to
                      return (
                          <Link
                            key={to}
                            to={to}
                            onClick={onCerrar}
                            className={`flex items-center gap-2 p-2 rounded-lg text-sm font-medium transition
                              ${activo
                                ? 'bg-white text-orange-600 shadow'
                                : 'hover:bg-orange-700 text-white'
                              }`}
                          >
                            <span>{icon}</span>
                            <span>{label}</span>
                            {activo && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-orange-500" />}
                          </Link>
                      )
                })}
            </nav>
          </aside>
      </>
    )
}
