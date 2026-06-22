import { create } from 'zustand'
import { jwtDecode } from 'jwt-decode'

const useAuthStore = create((set) => ({
    token: localStorage.getItem('token') || null,
    username: localStorage.getItem('username') || null,
    rol: localStorage.getItem('rol') || null,

    login: (token) => {
        const decoded = jwtDecode(token)
        const username = decoded.username
        const rol = decoded.rol
        localStorage.setItem('token', token)
        localStorage.setItem('username', username)
        localStorage.setItem('rol', rol)
        set({ token, username, rol })
    },

    logout: () => {
        localStorage.removeItem('token')
        localStorage.removeItem('username')
        localStorage.removeItem('rol')
        set({ token: null, username: null, rol: null })
    },
}))

export default useAuthStore
