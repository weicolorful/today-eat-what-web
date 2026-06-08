import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 15000
})

// 请求拦截器：自动附加 token
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// 响应拦截器：处理 401
api.interceptors.response.use(
  res => res.data,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('userInfo')
      window.location.href = '/login'
    }
    return Promise.reject(err.response?.data || err)
  }
)

// ===== Auth =====
export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me')
}

// ===== Users =====
export const userApi = {
  getInfo: (id) => api.get(`/users/${id}`),
  updateProfile: (data) => api.put('/users/profile', data),
  getMyPosts: (id, params) => api.get(`/users/${id}/posts`, { params })
}

// ===== Posts =====
export const postApi = {
  create: (data) => api.post('/posts', data),
  getDetail: (id) => api.get(`/posts/${id}`),
  delete: (id) => api.delete(`/posts/${id}`),
  like: (id) => api.post(`/posts/${id}/like`)
}

// ===== Community =====
export const communityApi = {
  getList: (params) => api.get('/community', { params })
}

// ===== Upload =====
export const uploadApi = {
  single: (file) => {
    const formData = new FormData()
    formData.append('image', file)
    return api.post('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  },
  batch: (files) => {
    const formData = new FormData()
    files.forEach(f => formData.append('images', f))
    return api.post('/upload/batch', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  }
}

export default api
