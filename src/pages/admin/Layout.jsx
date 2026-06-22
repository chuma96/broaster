import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from '../../components/admin/Sidebar'
import Header from '../../components/admin/Header'

export default function AdminLayout() {
    const [sidebarAbierto, setSidebarAbierto] = useState(false)

    return (
        <div className="min-h-screen bg-gray-100 flex">
            <Sidebar abierto={sidebarAbierto} onCerrar={() => setSidebarAbierto(false)} />

            <div className="flex-1 flex flex-col min-w-0">
                <Header onMenuClick={() => setSidebarAbierto(true)} />
                <main className="flex-1 p-3 sm:p-6 overflow-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}
