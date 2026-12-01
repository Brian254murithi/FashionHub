import api from './api'
import type {
  User,
  Category,
  Product,
  Cart,
  CartItem,
  Order,
  Address,
  Payment,
  DashboardStats,
  AuthResponse,
} from '@/types'

// DRF paginates list endpoints ({ count, next, previous, results }) while some
// custom actions return plain arrays. Normalize everything to arrays for callers.
const unwrap = <T,>(payload: T[] | { results: T[] }): T[] =>
  Array.isArray(payload) ? payload : (payload?.results ?? [])

const listRequest = <T,>(url: string, params?: Record<string, string>) =>
  api.get<T[] | { results: T[] }>(url, { params }).then((res) => ({
    ...res,
    data: unwrap<T>(res.data),
  }))

// Auth
export const registerUser = (data: {
  email: string
  username: string
  first_name: string
  last_name: string
  password: string
  phone?: string
}) => api.post<AuthResponse>('/auth/register/', data)

export const loginUser = (data: { email: string; password: string }) =>
  api.post<{ user: User; tokens: AuthResponse['tokens'] }>('/auth/login/', data)

export const logoutUser = (data: { refresh?: string }) =>
  api.post('/auth/logout/', data)

export const getProfile = () => api.get<User>('/auth/profile/')

// Categories
export const getCategories = () => listRequest<Category>('/categories/')
export const getCategory = (slug: string) => api.get<Category>(`/categories/${slug}/`)

// Products
export const getProducts = (params?: {
  category?: string
  search?: string
  featured?: string
  new_arrivals?: string
}) => listRequest<Product>('/products/', params)

export const getProduct = (slug: string) => api.get<Product>(`/products/${slug}/`)
export const getFeaturedProducts = () => listRequest<Product>('/products/featured/')
export const getNewArrivals = () => listRequest<Product>('/products/new_arrivals/')

// Cart
export const getCart = () => api.get<Cart>('/cart/')
export const addToCart = (data: {
  product: number
  size?: string
  color?: string
  quantity?: number
}) => api.post<Cart>('/cart/add/', data)
export const updateCartItem = (data: {
  item_id: number
  quantity: number
}) => api.post<Cart>('/cart/update-item/', data)
export const removeCartItem = (data: { item_id: number }) =>
  api.post<Cart>('/cart/remove-item/', data)
export const clearCart = () => api.post<{ message: string }>('/cart/clear/')

// Orders
export const getOrders = () => listRequest<Order>('/orders/')
export const getOrder = (id: number) => api.get<Order>(`/orders/${id}/`)
export const createOrder = (data: {
  customer_name: string
  customer_phone: string
  customer_email: string
  delivery_location: string
  order_notes?: string
  subtotal: number
  delivery_fee: number
  total_amount: number
}) => api.post<Order>('/orders/', data)
export const cancelOrder = (id: number) =>
  api.post(`/orders/${id}/cancel/`)

// Addresses
export const getAddresses = () => listRequest<Address>('/addresses/')
export const createAddress = (data: {
  name: string
  phone: string
  location: string
  is_default?: boolean
}) => api.post<Address>('/addresses/', data)
export const updateAddress = (id: number, data: Partial<Address>) =>
  api.put<Address>(`/addresses/${id}/`, data)
export const deleteAddress = (id: number) =>
  api.delete(`/addresses/${id}/`)

// Payments
export const initiatePayment = (data: {
  order_id: number
  phone_number: string
}) => api.post('/payments/initiate/', data)
export const checkPaymentStatus = (paymentId: number) =>
  api.get<Payment>(`/payments/status/${paymentId}/`)

// Dashboard stats (admin)
export const getDashboardStats = () => api.get<DashboardStats>('/dashboard/stats/')

// Admin
export const getAdminProducts = () => listRequest<Product>('/admin/products/')
export const createProduct = (data: FormData) =>
  api.post<Product>('/admin/products/', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
export const updateProduct = (id: number, data: FormData) =>
  api.put<Product>(`/admin/products/${id}/`, data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
export const deleteProduct = (id: number) =>
  api.delete(`/admin/products/${id}/`)
export const getAdminCategories = () => listRequest<Category>('/admin/categories/')
export const createCategory = (data: FormData) =>
  api.post<Category>('/admin/categories/', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
export const getAdminOrders = () => listRequest<Order>('/admin/orders/')
export const updateOrderStatus = (id: number, status: string) =>
  api.post(`/admin/orders/${id}/update_status/`, { status })
export const updatePaymentStatus = (id: number, payment_status: string) =>
  api.post(`/admin/orders/${id}/update_payment_status/`, { payment_status })
export const getAdminUsers = () => listRequest<User>('/admin/users/')
export const deleteCategory = (id: number) => api.delete(`/admin/categories/${id}/`)
export const deleteUser = (id: number) => api.delete(`/admin/users/${id}/`)

// AI Shopping Assistant
export const aiChat = (message: string) =>
  api.post<{ response: string; source: string }>('/ai/chat/', { message })

// Newsletter
export const subscribeNewsletter = (email: string) =>
  api.post<{ message: string; subscribed: boolean }>('/newsletter/subscribe/', { email })
