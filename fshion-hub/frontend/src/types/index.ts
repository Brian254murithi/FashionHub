export interface User {
  id: number
  email: string
  username: string
  first_name: string
  last_name: string
  full_name?: string
  phone: string
  is_customer: boolean
  is_staff_member: boolean
  is_staff?: boolean
  created_at: string
}

export interface Category {
  id: number
  name: string
  slug: string
  description: string
  banner_image: string | null
  icon: string
  is_active: boolean
  sort_order: number
  product_count: number
}

export interface Product {
  id: number
  name: string
  slug: string
  description: string
  short_description: string
  price: number
  compare_price: number | null
  sku: string
  stock_quantity: number
  available_sizes: string
  available_colors: string
  category: Category
  images: ProductImage[]
  average_rating: number
  review_count: number
  discount_percentage: number
  is_in_stock: boolean
  is_active?: boolean
  is_featured: boolean
  is_new_arrival: boolean
  primary_image?: string | null
  created_at: string
}

export interface ProductImage {
  id: number
  image: string
  alt_text: string
  is_primary: boolean
  sort_order: number
}

export interface CartItem {
  id: number
  product: Product
  size: string
  color: string
  quantity: number
  total_price: number
}

export interface Cart {
  id: number
  items: CartItem[]
  subtotal: number
  delivery_fee: number
  total: number
  item_count: number
  updated_at: string
}

export interface Order {
  id: number
  order_number: string
  status: string
  payment_status: string
  customer_name: string
  customer_phone: string
  customer_email: string
  delivery_location: string
  order_notes: string
  subtotal: number
  delivery_fee: number
  total_amount: number
  transaction_reference: string | null
  mpesa_checkout_request_id: string | null
  created_at: string
  items: OrderItem[]
}

export interface OrderItem {
  id: number
  product: number
  product_name: string
  size: string
  color: string
  quantity: number
  price: number
  total_price: number
}

export interface Address {
  id: number
  name: string
  phone: string
  location: string
  is_default: boolean
  created_at: string
}

export interface Payment {
  id: number
  order: number
  amount: number
  transaction_id: string
  payment_method: string
  status: string
  mpesa_receipt_number: string | null
  phone_number: string | null
  created_at: string
}

export interface DashboardStats {
  total_sales: number
  total_orders: number
  total_customers: number
  total_products: number
  low_stock_products: number
  recent_orders: Order[]
  best_sellers: Array<{ product_name: string; total_sold: number }>
  monthly_sales: Array<{ created_at__month: number; total: number }>
}

export interface Review {
  id: number
  user_name: string
  rating: number
  comment: string
  is_approved: boolean
  created_at: string
}

export interface AuthTokens {
  access: string
  refresh: string
}

export interface AuthResponse {
  user: User
  tokens: AuthTokens
}
