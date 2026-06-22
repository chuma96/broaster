import axios from 'axios'

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api/',
})

// Instancia pública sin token
const apiPublica = axios.create({
  baseURL: 'http://127.0.0.1:8000/api/',
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('isAdmin')
      localStorage.removeItem('username')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Públicas (sin token, sin interceptor 401)
export const getCategorias = () => apiPublica.get('categorias/')
export const getProductos = () => apiPublica.get('productos/?disponible=true')
export const crearPedido = (data) => apiPublica.post('pedidos/', data)

// Admin (con token)
// export const getProductos = () => api.get('productos/')
export const getPedidos = () => api.get('pedidos/')
export const actualizarPedido = (id, data) => api.patch(`pedidos/${id}/`, data)
export const login = (username, password) => api.post('token/', { username, password })

export default api
