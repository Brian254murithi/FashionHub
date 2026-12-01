import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Home } from '@/pages/Home'
import { Shop } from '@/pages/Shop'
import { ProductDetail } from '@/pages/ProductDetail'
import { Cart } from '@/pages/Cart'
import { Checkout } from '@/pages/Checkout'
import { Login, Register } from '@/pages/Auth'
import { About } from '@/pages/About'
import { Contact } from '@/pages/Contact'
import { Categories } from '@/pages/Categories'
import { NewArrivals } from '@/pages/NewArrivals'
import { Profile } from '@/pages/Profile'
import { ForgotPassword } from '@/pages/ForgotPassword'
import { InfoPage } from '@/pages/InfoPage'
import { ResetPassword } from '@/pages/ResetPassword'
import { AdminDashboard } from '@/pages/AdminDashboard'
import { AIChatbot } from '@/components/AIChatbot'
import { useAuth, AuthProvider } from '@/context/AuthContext'
import { CartProvider } from '@/context/CartContext'
import type { ReactNode } from 'react'

const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  const { isAuthenticated, isLoading } = useAuth()
  if (isLoading) return null
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <>{children}</>
}

const AdminRoute = ({ children }: { children: ReactNode }) => {
  const { user, isLoading } = useAuth()
  if (isLoading) return null
  if (!user || (!user.is_staff_member && !user.is_staff)) {
    return <Navigate to="/login" replace />
  }
  return <>{children}</>
}

export const App = () => (
  <AuthProvider>
    <CartProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-white text-black">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/new-arrivals" element={<NewArrivals />} />
            <Route path="/product/:slug" element={<ProductDetail />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/info/:page" element={<InfoPage />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <AIChatbot />
        </div>
      </BrowserRouter>
    </CartProvider>
  </AuthProvider>
)
