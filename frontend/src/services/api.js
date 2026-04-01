import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
})

// Request interceptor - attach token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    if (import.meta.env.DEV) {
      console.log(`[API Request] ${config.method.toUpperCase()} ${config.url}`, config.params || config.data)
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor - handle errors
api.interceptors.response.use(
  (response) => {
    if (import.meta.env.DEV) {
      console.log(`[API Response] ${response.config.method.toUpperCase()} ${response.config.url}`, response.data)
    }
    return response
  },
  (error) => {
    if (import.meta.env.DEV) {
      console.error(`[API Error]`, error.response || error)
    }
    // Handling 401 Unauthorized
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }

    // Custom error object for easier handling in components
    const customError = {
      message: 'Une erreur est survenue',
      status: error.response?.status,
      data: error.response?.data,
      isNetworkError: !error.response,
      originalError: error
    }

    if (!error.response) {
      customError.message = "Erreur réseau : Impossible de contacter le serveur. Vérifiez votre connexion ou l'état du serveur."
      // Silent error for background queries if needed, but for now we keep it
    } else if (error.response.status === 404) {
      customError.message = "Ressource non trouvée (404). L'API est peut-être mal configurée."
    } else if (error.response.status >= 500) {
      customError.message = "Erreur serveur (500) : Le serveur a rencontré un problème."
    } else if (error.response.data?.message) {
      customError.message = error.response.data.message
    } else if (error.message) {
      customError.message = error.message
    }

    return Promise.reject(customError)
  }
)

export default api
