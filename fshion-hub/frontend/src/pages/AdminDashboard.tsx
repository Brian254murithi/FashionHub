import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  ShoppingCart,
  Users,
  Package,
  DollarSign,
  Plus,
  Edit2,
  Trash2,
  Search as SearchIcon,
  AlertTriangle,
  X,
  Image as ImageIcon,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import {
  getDashboardStats,
  getAdminProducts,
  getAdminOrders,
  getAdminCategories,
  getAdminUsers,
  createProduct,
  updateProduct,
  deleteProduct,
  createCategory,
  deleteCategory,
  updateOrderStatus,
  updatePaymentStatus,
} from '@/services/products'
import type { Product, Order, Category, User, DashboardStats } from '@/types'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'

const tabItems = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'products', label: 'Products' },
  { key: 'orders', label: 'Orders' },
  { key: 'customers', label: 'Customers' },
  { key: 'categories', label: 'Categories' },
]

interface ProductFormState {
  name: string
  short_description: string
  description: string
  price: string
  compare_price: string
  category_id: string
  sku: string
  stock_quantity: string
  available_sizes: string
  available_colors: string
  is_active: boolean
  is_featured: boolean
  is_new_arrival: boolean
}

const EMPTY_PRODUCT: ProductFormState = {
  name: '', short_description: '', description: '', price: '', compare_price: '',
  category_id: '', sku: '', stock_quantity: '0', available_sizes: '', available_colors: '',
  is_active: true, is_featured: false, is_new_arrival: false,
}

export const AdminDashboard = () => {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState<string>('dashboard')
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [productModal, setProductModal] = useState<{ open: boolean; editing: Product | null }>({ open: false, editing: null })
  const [categoryModal, setCategoryModal] = useState(false)
  const [viewOrder, setViewOrder] = useState<Order | null>(null)
  const [form, setForm] = useState<ProductFormState>(EMPTY_PRODUCT)
  const [images, setImages] = useState<File[]>([])
  const [catForm, setCatForm] = useState({ name: '', description: '' })
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [search, setSearch] = useState('')

  const loadData = async () => {
    try {
      const [statsRes, productsRes, ordersRes, catsRes, usersRes] = await Promise.all([
        getDashboardStats(), getAdminProducts(), getAdminOrders(), getAdminCategories(), getAdminUsers(),
      ])
      setStats(statsRes.data)
      setProducts(productsRes.data)
      setOrders(ordersRes.data)
      setCategories(catsRes.data)
      setUsers(usersRes.data)
    } catch (error) {
      console.error('Failed to load admin data', error)
    }
  }

  useEffect(() => {
    if (user && (user.is_staff_member || user.is_staff)) loadData()
  }, [user])

  if (!user || (!user.is_staff_member && !user.is_staff)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-black mb-4">Access Denied</h2>
          <p className="text-gray-600">Admin access required.</p>
        </div>
      </div>
    )
  }

  const flash = (text: string) => {
    setMessage(text)
    setTimeout(() => setMessage(''), 4000)
  }

  const openProductModal = (product?: Product) => {
    if (product) {
      setForm({
        name: product.name,
        short_description: product.short_description || '',
        description: product.description || '',
        price: String(product.price),
        compare_price: product.compare_price ? String(product.compare_price) : '',
        category_id: String(product.category?.id || categories.find((c) => c.name === (product as any).category_name)?.id || ''),
        sku: product.sku || '',
        stock_quantity: String(product.stock_quantity),
        available_sizes: product.available_sizes || '',
        available_colors: product.available_colors || '',
        is_active: (product as any).is_active ?? true,
        is_featured: product.is_featured,
        is_new_arrival: product.is_new_arrival,
      })
    } else {
      setForm(EMPTY_PRODUCT)
    }
    setImages([])
    setProductModal({ open: true, editing: product || null })
  }

  const handleSaveProduct = async () => {
    if (!form.name.trim() || !form.price || !form.category_id) {
      flash('Please fill in name, price, and category.')
      return
    }
    setIsSaving(true)
    const fd = new FormData()
    Object.entries(form).forEach(([key, value]) => {
      if (typeof value === 'boolean') fd.append(key, value ? 'true' : 'false')
      else fd.append(key, String(value))
    })
    images.forEach((img) => fd.append('uploaded_images', img))

    try {
      if (productModal.editing) {
        await updateProduct(productModal.editing.id, fd)
        flash('Product updated successfully')
      } else {
        await createProduct(fd)
        flash('Product created successfully')
      }
      setProductModal({ open: false, editing: null })
      await loadData()
    } catch (err: any) {
      flash(err.response?.data?.detail || 'Failed to save product. Check the fields and try again.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteProduct = async (id: number) => {
    if (!confirm('Are you sure you want to delete this product?')) return
    try {
      await deleteProduct(id)
      setProducts((prev) => prev.filter((p) => p.id !== id))
      flash('Product deleted')
    } catch {
      flash('Failed to delete product')
    }
  }

  const handleSaveCategory = async () => {
    if (!catForm.name.trim()) return flash('Category name is required')
    setIsSaving(true)
    const fd = new FormData()
    fd.append('name', catForm.name.trim())
    fd.append('description', catForm.description.trim())
    try {
      await createCategory(fd)
      setCategoryModal(false)
      setCatForm({ name: '', description: '' })
      await loadData()
      flash('Category created')
    } catch (err: any) {
      flash(err.response?.data?.name?.[0] || 'Failed to create category')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteCategory = async (id: number) => {
    if (!confirm('Delete this category? Products in it will be removed too.')) return
    try {
      await deleteCategory(id)
      setCategories((prev) => prev.filter((c) => c.id !== id))
      flash('Category deleted')
    } catch {
      flash('Failed to delete category')
    }
  }

  const handleUpdateOrderStatus = async (orderId: number, status: string) => {
    try {
      await updateOrderStatus(orderId, status)
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)))
      flash('Order status updated')
    } catch {
      flash('Failed to update order status')
    }
  }

  const handleUpdatePaymentStatus = async (orderId: number, paymentStatus: string) => {
    try {
      await updatePaymentStatus(orderId, paymentStatus)
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, payment_status: paymentStatus } : o)))
      flash('Payment status updated')
    } catch {
      flash('Failed to update payment status')
    }
  }

  const filteredProducts = products.filter((p) =>
    `${p.name} ${p.sku}`.toLowerCase().includes(search.toLowerCase())
  )
  const filteredOrders = orders.filter((o) =>
    `${o.order_number} ${o.customer_name} ${o.customer_email}`.toLowerCase().includes(search.toLowerCase())
  )
  const filteredUsers = users.filter((u) =>
    `${u.first_name} ${u.last_name} ${u.email}`.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-6">
          {message && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 bg-black text-white px-5 py-3 rounded-xl text-sm flex items-center justify-between"
            >
              <span>{message}</span>
              <button onClick={() => setMessage('')}><X className="w-4 h-4" /></button>
            </motion.div>
          )}

          <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
            <div>
              <h1 className="text-3xl font-bold text-black mb-2">Admin Dashboard</h1>
              <p className="text-gray-600">Manage your FSHION HUB store</p>
            </div>
            <Button variant="outline" onClick={() => openProductModal()}>
              <Plus className="w-4 h-4 mr-2" /> Add Product
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
            {[
              { label: 'Total Sales', value: stats?.total_sales || 0, prefix: 'KES ', color: 'text-orange-600', icon: DollarSign },
              { label: 'Total Orders', value: stats?.total_orders || 0, prefix: '', color: 'text-blue-600', icon: ShoppingCart },
              { label: 'Customers', value: stats?.total_customers || 0, prefix: '', color: 'text-green-600', icon: Users },
              { label: 'Products', value: stats?.total_products || 0, prefix: '', color: 'text-purple-600', icon: Package },
            ].map((stat) => (
              <div key={stat.label} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 uppercase">{stat.label}</p>
                    <p className={`text-2xl font-bold ${stat.color}`}>
                      {stat.prefix}{Number(stat.value).toLocaleString()}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">
                    <stat.icon className="w-5 h-5 text-gray-600" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-8 mb-8 border-b border-gray-200 pb-4 overflow-x-auto">
            {tabItems.map((tab) => (
              <button
                key={tab.key}
                onClick={() => { setActiveTab(tab.key); setSearch('') }}
                className={`text-sm font-medium py-2 whitespace-nowrap ${
                  activeTab === tab.key
                    ? 'text-black border-b-2 border-black'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {(activeTab === 'products' || activeTab === 'orders' || activeTab === 'customers') && (
            <div className="relative mb-6 max-w-sm">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Search ${activeTab}...`}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-orange-500 outline-none"
              />
            </div>
          )}

          <div className="space-y-8">
            {activeTab === 'dashboard' && (
              <div className="grid md:grid-cols-2 gap-8">
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                  <h3 className="font-bold text-black mb-6">Recent Orders</h3>
                  {stats?.recent_orders?.length ? (
                    <div className="space-y-4">
                      {stats.recent_orders.map((order) => (
                        <button
                          key={order.id}
                          onClick={() => setViewOrder(order)}
                          className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 text-left"
                        >
                          <div>
                            <p className="font-medium text-black text-sm">{order.order_number}</p>
                            <p className="text-xs text-gray-500">{order.customer_name}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-black text-sm">KES {Number(order.total_amount).toLocaleString()}</p>
                            <span className="text-xs text-orange-600">{order.status}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm">No orders yet.</p>
                  )}
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                  <h3 className="font-bold text-black mb-6">Best Sellers</h3>
                  {stats?.best_sellers?.length ? (
                    <div className="space-y-4">
                      {stats.best_sellers.map((item, i) => (
                        <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                          <div className="flex items-center gap-3">
                            <span className="w-7 h-7 bg-orange-500 text-white rounded-full flex items-center justify-center text-xs font-bold">{i + 1}</span>
                            <span className="font-medium text-black text-sm">{item.product_name}</span>
                          </div>
                          <span className="text-sm text-gray-600">{item.total_sold} sold</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm">No sales data yet.</p>
                  )}
                </div>

                {stats && stats.low_stock_products > 0 && (
                  <div className="md:col-span-2 bg-red-50 border border-red-200 rounded-2xl p-6 flex items-center gap-4">
                    <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0" />
                    <p className="text-red-700 text-sm">
                      <strong>{stats.low_stock_products} product(s)</strong> are running low on stock (under 10 units). Restock soon.
                    </p>
                  </div>
                )}

                {stats?.monthly_sales && stats.monthly_sales.length > 0 && (
                  <div className="md:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                    <h3 className="font-bold text-black mb-6">Monthly Sales</h3>
                    <div className="flex items-end gap-3 h-40">
                      {stats.monthly_sales.map((sale, i) => {
                        const max = Math.max(...stats.monthly_sales.map((s) => Number(s.total)))
                        const height = max > 0 ? (Number(sale.total) / max) * 100 : 0
                        return (
                          <div key={i} className="flex-1 flex flex-col items-center gap-2">
                            <div
                              className="w-full bg-orange-500 rounded-t-lg min-h-[4px] transition-all"
                              style={{ height: `${Math.max(height, 4)}%` }}
                              title={`KES ${Number(sale.total).toLocaleString()}`}
                            />
                            <span className="text-xs text-gray-500">Month {sale.created_at__month}</span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'products' && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-black">Product Inventory ({products.length})</h3>
                  <Button size="sm" onClick={() => openProductModal()}><Plus className="w-4 h-4 mr-1" /> Add</Button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left min-w-[700px]">
                    <thead>
                      <tr className="border-b border-gray-200">
                        {['Product', 'Category', 'Price', 'Stock', 'Status', 'Actions'].map((h) => (
                          <th key={h} className="pb-3 text-sm font-semibold text-gray-600">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProducts.map((product) => (
                        <tr key={product.id} className="border-b border-gray-100">
                          <td className="py-4">
                            <div className="flex items-center gap-3">
                              <img src={product.primary_image || 'https://images.unsplash.com/photo-1523381294911-8d3cead13475?w=100&q=60'} alt="" className="w-10 h-10 rounded-lg object-cover" />
                              <span className="font-medium text-black text-sm">{product.name}</span>
                            </div>
                          </td>
                          <td className="py-4 text-gray-600 text-sm">{product.category?.name || (product as any).category_name || '—'}</td>
                          <td className="py-4 font-medium text-black text-sm">KES {Number(product.price).toLocaleString()}</td>
                          <td className="py-4">
                            <span className={`px-2 py-1 rounded-full text-xs ${product.stock_quantity < 10 ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                              {product.stock_quantity}
                            </span>
                          </td>
                          <td className="py-4">
                            <span className={`px-2 py-1 rounded-full text-xs ${(product as any).is_active !== false ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'}`}>
                              {(product as any).is_active !== false ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="py-4 flex gap-2">
                            <button onClick={() => openProductModal(product)} className="p-2 text-blue-600 hover:text-blue-800" title="Edit"><Edit2 className="w-4 h-4" /></button>
                            <button onClick={() => handleDeleteProduct(product.id)} className="p-2 text-red-600 hover:text-red-800" title="Delete"><Trash2 className="w-4 h-4" /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredProducts.length === 0 && <p className="text-center text-gray-500 py-10 text-sm">No products found.</p>}
                </div>
              </div>
            )}

            {activeTab === 'orders' && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h3 className="font-bold text-black mb-6">Order Management ({orders.length})</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left min-w-[750px]">
                    <thead>
                      <tr className="border-b border-gray-200">
                        {['Order #', 'Customer', 'Total', 'Status', 'Payment', 'Actions'].map((h) => (
                          <th key={h} className="pb-3 text-sm font-semibold text-gray-600">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredOrders.map((order) => (
                        <tr key={order.id} className="border-b border-gray-100">
                          <td className="py-4 font-mono text-sm">{order.order_number}</td>
                          <td className="py-4 text-sm">{order.customer_name}</td>
                          <td className="py-4 font-medium text-black text-sm">KES {Number(order.total_amount).toLocaleString()}</td>
                          <td className="py-4">
                            <select value={order.status} onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)} className="text-sm border border-gray-200 rounded px-2 py-1">
                              {['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map((s) => <option key={s} value={s}>{s}</option>)}
                            </select>
                          </td>
                          <td className="py-4">
                            <select value={order.payment_status} onChange={(e) => handleUpdatePaymentStatus(order.id, e.target.value)} className="text-sm border border-gray-200 rounded px-2 py-1">
                              {['pending', 'paid', 'failed', 'refunded'].map((s) => <option key={s} value={s}>{s}</option>)}
                            </select>
                          </td>
                          <td className="py-4">
                            <Button variant="outline" size="sm" onClick={() => setViewOrder(order)}>View</Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredOrders.length === 0 && <p className="text-center text-gray-500 py-10 text-sm">No orders found.</p>}
                </div>
              </div>
            )}

            {activeTab === 'customers' && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h3 className="font-bold text-black mb-6">Customers ({users.length})</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left min-w-[600px]">
                    <thead>
                      <tr className="border-b border-gray-200">
                        {['Name', 'Email', 'Phone', 'Role', 'Joined'].map((h) => <th key={h} className="pb-3 text-sm font-semibold text-gray-600">{h}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map((u) => (
                        <tr key={u.id} className="border-b border-gray-100">
                          <td className="py-4 text-sm font-medium text-black">{u.first_name} {u.last_name}</td>
                          <td className="py-4 text-sm text-gray-600">{u.email}</td>
                          <td className="py-4 text-sm text-gray-600">{u.phone || '—'}</td>
                          <td className="py-4">
                            <span className={`px-2 py-1 rounded-full text-xs ${u.is_staff_member || u.is_staff ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'}`}>
                              {u.is_staff_member || u.is_staff ? 'Admin' : 'Customer'}
                            </span>
                          </td>
                          <td className="py-4 text-sm text-gray-500">{new Date(u.created_at).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'categories' && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-black">Categories ({categories.length})</h3>
                  <Button size="sm" onClick={() => setCategoryModal(true)}><Plus className="w-4 h-4 mr-1" /> Add Category</Button>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {categories.map((cat) => (
                    <div key={cat.id} className="border border-gray-100 rounded-xl p-5 flex items-start justify-between">
                      <div>
                        <h4 className="font-bold text-black">{cat.name}</h4>
                        <p className="text-xs text-gray-500 mt-1">{cat.product_count} products</p>
                        <p className="text-xs text-gray-600 mt-2 line-clamp-2">{cat.description}</p>
                      </div>
                      <button onClick={() => handleDeleteCategory(cat.id)} className="text-red-500 hover:text-red-700" title="Delete"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Product Modal */}
      <Modal isOpen={productModal.open} onClose={() => setProductModal({ open: false, editing: null })} title={productModal.editing ? 'Edit Product' : 'Add New Product'}>
        <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">SKU</label>
              <input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 outline-none" placeholder="Auto-generated if blank" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Short Description</label>
            <input value={form.short_description} onChange={(e) => setForm({ ...form, short_description: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 outline-none" />
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price (KES) *</label>
              <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Compare Price</label>
              <input type="number" value={form.compare_price} onChange={(e) => setForm({ ...form, compare_price: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Stock *</label>
              <input type="number" value={form.stock_quantity} onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 outline-none" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
            <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 outline-none">
              <option value="">Select category</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Sizes (comma-separated)</label>
              <input value={form.available_sizes} onChange={(e) => setForm({ ...form, available_sizes: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 outline-none" placeholder="S,M,L,XL" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Colours (comma-separated)</label>
              <input value={form.available_colors} onChange={(e) => setForm({ ...form, available_colors: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 outline-none" placeholder="black,white,navy" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Product Images</label>
            <label className="flex items-center justify-center gap-2 w-full py-4 border-2 border-dashed border-gray-200 rounded-lg cursor-pointer hover:border-orange-500 text-sm text-gray-500 hover:text-orange-600">
              <ImageIcon className="w-5 h-5" />
              {images.length ? `${images.length} image(s) selected` : 'Click to select images'}
              <input type="file" accept="image/*" multiple onChange={(e) => setImages(Array.from(e.target.files || []))} className="hidden" />
            </label>
          </div>
          <div className="flex flex-wrap gap-6">
            {[
              { key: 'is_active', label: 'Active' },
              { key: 'is_featured', label: 'Featured' },
              { key: 'is_new_arrival', label: 'New Arrival' },
            ].map(({ key, label }) => (
              <label key={key} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form[key as keyof ProductFormState] as boolean}
                  onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
                  className="w-4 h-4 accent-orange-500"
                />
                {label}
              </label>
            ))}
          </div>
          <div className="flex gap-3 pt-4">
            <Button variant="outline" onClick={() => setProductModal({ open: false, editing: null })} className="flex-1">Cancel</Button>
            <Button onClick={handleSaveProduct} disabled={isSaving} className="flex-1">{isSaving ? 'Saving...' : productModal.editing ? 'Update Product' : 'Create Product'}</Button>
          </div>
        </div>
      </Modal>

      {/* Category Modal */}
      <Modal isOpen={categoryModal} onClose={() => setCategoryModal(false)} title="Add New Category">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
            <input value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea rows={3} value={catForm.description} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 outline-none" />
          </div>
          <div className="flex gap-3 pt-2">
            <Button variant="outline" onClick={() => setCategoryModal(false)} className="flex-1">Cancel</Button>
            <Button onClick={handleSaveCategory} disabled={isSaving} className="flex-1">{isSaving ? 'Saving...' : 'Create Category'}</Button>
          </div>
        </div>
      </Modal>

      {/* Order Detail Modal */}
      <Modal isOpen={!!viewOrder} onClose={() => setViewOrder(null)} title={`Order ${viewOrder?.order_number || ''}`}>
        {viewOrder && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><p className="text-gray-500">Customer</p><p className="font-medium text-black">{viewOrder.customer_name}</p></div>
              <div><p className="text-gray-500">Phone</p><p className="font-medium text-black">{viewOrder.customer_phone}</p></div>
              <div><p className="text-gray-500">Email</p><p className="font-medium text-black">{viewOrder.customer_email}</p></div>
              <div><p className="text-gray-500">Date</p><p className="font-medium text-black">{new Date(viewOrder.created_at).toLocaleDateString()}</p></div>
            </div>
            <div className="bg-gray-50 rounded-xl p-4">
              <p className="text-sm text-gray-500 mb-1">Delivery Location</p>
              <p className="text-sm text-black">{viewOrder.delivery_location}</p>
            </div>
            {viewOrder.order_notes && (
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-sm text-gray-500 mb-1">Notes</p>
                <p className="text-sm text-black">{viewOrder.order_notes}</p>
              </div>
            )}
            <div>
              <p className="font-bold text-black mb-3 text-sm">Items</p>
              <div className="space-y-2">
                {viewOrder.items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm border-b border-gray-100 pb-2">
                    <span>{item.quantity}x {item.product_name} {item.size && `(${item.size})`}</span>
                    <span className="font-medium">KES {Number(item.total_price).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex justify-between text-lg font-bold pt-3 border-t border-gray-200">
              <span>Total</span><span className="text-orange-600">KES {Number(viewOrder.total_amount).toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm pt-2">
              <span className="text-gray-500">M-Pesa Reference</span>
              <span className="font-medium">{viewOrder.transaction_reference || '—'}</span>
            </div>
          </div>
        )}
      </Modal>

      <Footer />
    </div>
  )
}
