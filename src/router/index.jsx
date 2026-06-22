import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Menu from '../pages/Menu'
import Login from '../pages/Login'
import AdminLayout from '../pages/admin/Layout'
import Pedidos from '../pages/admin/Pedidos'
import Productos from '../pages/admin/Productos'
import useAuthStore from '../store/authStore'
import Inventario from '../pages/admin/Inventario'
import Caja from '../pages/admin/Caja'
import Venta from '../pages/admin/Venta'
import Reportes from '../pages/admin/Reportes'

function RutaProtegida({ children }) {
    const { token } = useAuthStore()
    return token ? children : <Navigate to="/login" />
}

function RutaAdmin({ children }) {
  const { rol } = useAuthStore()
  return rol === 'admin' ? children : <Navigate to="/admin/pedidos" />
}


export default function Router() {
    return (
        <BrowserRouter>
        <Routes>

            // Rutas solo admin:
            <Route path="productos"  element={<RutaAdmin><Productos /></RutaAdmin>} />
            <Route path="inventario" element={<RutaAdmin><Inventario /></RutaAdmin>} />
            <Route path="reportes"   element={<RutaAdmin><Reportes /></RutaAdmin>} />

            <Route path="/" element={<Menu />} />
            <Route path="/login" element={<Login />} />
            <Route path="/admin" element={
            <RutaProtegida>
                <AdminLayout />
            </RutaProtegida>
            }>
            <Route path="pedidos" element={<Pedidos />} />
            <Route path="productos" element={<Productos />} />
            <Route path="inventario" element={<Inventario />} />
            <Route path="caja" element={<Caja />} />
            <Route path="venta" element={<Venta />} />
            <Route path="reportes" element={<Reportes />} />
            </Route>
        </Routes>
        </BrowserRouter>
    )
}
