import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Trash2, Plus, Minus, AlertTriangle, Loader2 } from 'lucide-react'
import { useCart } from '@/context/CartContext'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'

export const Cart = () => {
  const navigate = useNavigate()
  const { cart, isLoading, itemCount, updateItem, removeItem, clearCart } = useCart()
  const [isClearing, setIsClearing] = useState(false)

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
      </div>
    )
  }

  if (!cart || cart.item_count === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="pt-24 pb-12">
          <div className="max-w-2xl mx-auto px-6 text-center py-20">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingCartEmpty className="w-10 h-10 text-gray-400 mx-auto" />
            </div>
            <h2 className="text-2xl font-bold text-black mb-4">Your cart is empty</h2>
            <p className="text-gray-600 mb-10">
              Looks like you haven't added any items to your cart yet. Start shopping!
            </p>
            <Link to="/shop" className="btn-primary">
              Start Shopping
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Cart Items */}
            <div className="lg:w-2/3">
              <h2 className="text-2xl font-bold text-black mb-8">Shopping Cart ({itemCount})</h2>
              <div className="space-y-6">
                {cart.items.map((item) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col lg:flex-row gap-6"
                  >
                    <div className="relative w-full lg:w-48 h-48 overflow-hidden rounded-xl flex-shrink-0">
                      <img
                        src={item.product.primary_image || 'https://images.unsplash.com/photo-1523381294911-8d3cead13475?w=300&q=80'}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-lg font-bold text-black">{item.product.name}</h3>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                      {item.size && (
                        <p className="text-sm text-gray-600 mb-1">Size: {item.size}</p>
                      )}
                      {item.color && (
                        <p className="text-sm text-gray-600 mb-4">Colour: {item.color}</p>
                      )}
                      <p className="text-xl font-bold text-black mb-6">
                        KES {item.total_price.toLocaleString()}
                      </p>

                      <div className="flex items-center gap-4">
                        <button
                          onClick={() => updateItem(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="w-10 h-10 rounded-lg bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-100 transition-colors disabled:opacity-50"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-8 text-center font-medium">{item.quantity}</span>
                        <button
                          onClick={() => updateItem(item.id, item.quantity + 1)}
                          className="w-10 h-10 rounded-lg bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-100 transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="mt-8 flex justify-end">
                <button
                  onClick={() => setIsClearing(true)}
                  className="text-red-500 font-medium hover:text-red-700 transition-colors text-sm"
                >
                  Clear Cart
                </button>
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:w-1/3">
              <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 sticky top-24">
                <h3 className="text-lg font-bold text-black mb-6">Order Summary</h3>
                <div className="space-y-4 mb-8">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-medium">KES {cart.subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Delivery Fee</span>
                    <span className="font-medium">
                      {cart.delivery_fee === 0 ? 'Free' : `KES ${cart.delivery_fee.toLocaleString()}`}
                    </span>
                  </div>
                  <div className="flex justify-between text-lg font-bold pt-4 border-t border-gray-100">
                    <span className="text-black">Total</span>
                    <span className="text-orange-600">KES {cart.total.toLocaleString()}</span>
                  </div>
                </div>

                {cart.delivery_fee > 0 && cart.subtotal < 5000 && (
                  <div className="bg-orange-50 p-4 rounded-xl mb-6 text-sm text-orange-700">
                    Add KES {(5000 - cart.subtotal).toLocaleString()} more for free delivery
                  </div>
                )}

                <Button
                  variant="primary"
                  onClick={() => navigate('/checkout')}
                  className="w-full py-4 text-lg"
                  disabled={cart.item_count === 0}
                >
                  Proceed to Checkout
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Modal
        isOpen={isClearing}
        onClose={() => setIsClearing(false)}
        title="Clear your cart?"
      >
        <div className="text-center py-4">
          <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-5">
            <AlertTriangle className="w-7 h-7 text-red-600" />
          </div>
          <p className="text-gray-600 mb-8">
            This will remove all {itemCount} item{itemCount !== 1 ? 's' : ''} from your cart. This action cannot be undone.
          </p>
          <div className="flex gap-3 justify-center">
            <Button variant="outline" onClick={() => setIsClearing(false)}>
              Keep Items
            </Button>
            <Button
              variant="primary"
              onClick={async () => {
                await clearCart()
                setIsClearing(false)
              }}
              className="bg-red-600 hover:bg-red-700"
            >
              Yes, Clear Cart
            </Button>
          </div>
        </div>
      </Modal>

      <Footer />
    </div>
  )
}

const ShoppingCartEmpty = ({ className = '' }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className={className}>
    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>
)
