import { useLocation, useNavigate } from 'react-router-dom'
import useAuthStore from '../../store/authStore'

const TITULOS = {
    '/admin/pedidos':    'Pedidos',
    '/admin/venta':      'Venta',
    '/admin/productos':  'Productos',
    '/admin/inventario': 'Inventario',
    '/admin/caja':       'Caja',
    '/admin/reportes':   'Reportes',
}

export default function Header({ onMenuClick }) {
    const { username, logout } = useAuthStore()
    const location = useLocation()
    const navigate = useNavigate()

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

  const titulo = TITULOS[location.pathname] || 'Admin'

  return (
      <header className="bg-white shadow-sm px-3 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
              {/* Botón hamburguesa, solo móvil */}
              <button
                onClick={onMenuClick}
                className="lg:hidden text-gray-600 text-2xl leading-none px-1"
              >
              ☰
              </button>
              <h2 className="text-base sm:text-lg font-bold text-gray-800 truncate">{titulo}</h2>
          </div>

        <div className="flex items-center gap-2 sm:gap-4">
            <div className="flex items-center gap-2 bg-orange-50 px-2 sm:px-3 py-1.5 rounded-lg">
              <span className="text-orange-600 text-xs sm:text-sm font-semibold truncate max-w-[80px] sm:max-w-none">
                {username || 'Admin'}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="text-xs sm:text-sm text-gray-500 hover:text-red-500 font-medium transition whitespace-nowrap"
            >
              Salir
            </button>
        </div>
      </header>
  )
}
