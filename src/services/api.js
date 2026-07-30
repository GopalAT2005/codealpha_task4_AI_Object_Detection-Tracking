import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 60000,
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    let message = 'Something went wrong. Please try again.'
    if (error.code === 'ECONNABORTED') {
      message = 'Request timed out. The server took too long to respond.'
    } else if (error.response) {
      message = error.response.data?.detail || `Server error (${error.response.status}).`
    } else if (error.request) {
      message = 'Cannot reach the server. Is the backend running?'
    }
    return Promise.reject({ ...error, friendlyMessage: message })
  }
)

export const detectImage = (file, onUploadProgress) => {
  const formData = new FormData()
  formData.append('file', file)
  return api.post('/detect-image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress,
  })
}

export const detectVideo = (file, onUploadProgress) => {
  const formData = new FormData()
  formData.append('file', file)
  return api.post('/detect-video', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress,
    timeout: 15 * 60 * 1000,
  })
}

export const startLiveSession = () => api.post('/live-session/start')
export const stopLiveSession = (sessionId) => api.post(`/live-session/stop?session_id=${sessionId}`)
export const sendLiveFrame = (sessionId, imageBase64) =>
  api.post('/live-frame', { session_id: sessionId, image: imageBase64 })

export const getHistory = () => api.get('/history')
export const deleteHistory = (id) => api.delete(`/history/${id}`)
export const getStats = () => api.get('/stats')
export const downloadUrl = (filename) => `${BASE_URL}/download/${filename}`

export default api
