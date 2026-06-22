import { useState } from 'react'
import { login } from '../services/api'
import useAuthStore from '../store/authStore'
import { useNavigate } from 'react-router-dom'

export default function Login() {
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const { login: setToken } = useAuthStore()
    const navigate = useNavigate()

    const handleLogin = async () => {
        try {
        const res = await login(username, password)
        // setToken(res.data.access)
        setToken(res.data.access)
        navigate('/admin/pedidos')
        } catch {
        setError('Usuario o contraseña incorrectos')
        }
    }

    return (
        <div className="min-h-screen bg-orange-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-sm">
            <h1 className="text-2xl font-bold text-orange-600 text-center mb-6">🍗 Panel Admin</h1>

            {error && <p className="text-red-500 text-sm mb-4 text-center">{error}</p>}

            <input
            type="text"
            placeholder="Usuario"
            value={username}
            onChange={e => setUsername(e.target.value)}
            className="w-full border rounded-lg p-3 mb-3"
            />
            <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="w-full border rounded-lg p-3 mb-4"
            />
            <button
            onClick={handleLogin}
            className="w-full bg-orange-600 text-white py-3 rounded-lg font-bold"
            >
            Ingresar
            </button>
        </div>
        </div>
    )
}
