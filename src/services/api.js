import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL
    ? `${import.meta.env.VITE_API_URL}/api`
    : '/api',
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('kyc_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('kyc_token')
      localStorage.removeItem('kyc_user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export const authAPI = {
  register : (data) => api.post('/auth/register', data),
  login    : (data) => api.post('/auth/login',    data),
  me       : ()     => api.get('/auth/me'),
}

export const kycAPI = {
  submit   : (formData) => api.post('/kyc/submit',         formData),
  getAll   : (params)   => api.get('/kyc',                 { params }),
  getById  : (id)       => api.get(`/kyc/${id}`),
  review   : (id, data) => api.put(`/kyc/${id}/review`,    data),
  getStats : ()         => api.get('/kyc/stats'),
}

export default api