import { useState, useEffect, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ChevronLeft,
  CreditCard,
  Phone,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Clock,
} from 'lucide-react'
import { useCart } from '@/context/CartContext'
import { useAuth } from '@/context/AuthContext'
import { createOrder, initiatePayment, checkPaymentStatus } from '@/services/products'
import { Button } from '@/components/ui/Button'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'

type Step = 'details' | 'payment' | 'confirmation'

interface CheckoutForm {
  customer_name: string
  customer_phone: string
  customer_email: string
  delivery_location: string
  order_notes: string
  phone_number: string
}

export const Checkout = () => {
  const navigate = useNavigate()
  const { cart, clearCart } = useCart()
  const { user } = useAuth()
  const [step, setStep] = useState<Step>('details')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [orderNumber, setOrderNumber] = useState('')
  const [paidAmount, setPaidAmount] = useState(0)
  const [paymentId, setPaymentId] = useState<number | null>(null)
  const [paymentStage, setPaymentStage] = useState<'idle' | 'sending' | 'waiting' | 'confirmed' | 'pending' | 'failed'>('idle')
  const [form, setForm] = useState<CheckoutForm>({
    customer_name: user ? `${user.first_name} ${user.last_name}`.trim() : '',
    customer_phone: user?.phone || '',
    customer_email: user?.email || '',
    delivery_location: '',
    order_notes: '',
    phone_number: user?.phone || '',
  })
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current)
    }
  }, [])

  const updateField = (key: keyof CheckoutForm, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const handleDetailsSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.customer_name.trim() || !form.customer_phone.trim() || !form.customer_email.trim() || !form.delivery_location.trim()) {
      setError('Please fill in all required fields')
      return
    }
    setError(null)
    setStep('payment')
  }

  const pollPaymentStatus = (id: number) => {
    let attempts = 0
    const maxAttempts = 30 // 30 x 2s = 60 seconds

    if (pollingRef.current) clearInterval(pollingRef.current)

    pollingRef.current = setInterval(async () => {
      attempts++
      try {
        const res = await checkPaymentStatus(id)
        const status = res.data.status
        if (status === 'completed') {
          if (pollingRef.current) clearInterval(pollingRef.current)
          setPaymentStage('confirmed')
          await clearCart()
          setStep('confirmation')
        } else if (status === 'failed') {
          if (pollingRef.current) clearInterval(pollingRef.current)
          setPaymentStage('failed')
          setError('Payment failed. Please try again or check your M-Pesa balance.')
        } else if (attempts >= maxAttempts) {
          if (pollingRef.current) clearInterval(pollingRef.current)
          setPaymentStage('pending')
          setError('Payment is still processing. Check your order status in your account shortly.')
        }
      } catch {
        // Network hiccup — keep polling
      }
    }, 2000)
  }

  const handlePlaceOrder = async () => {
    if (!cart || cart.item_count === 0) return

    setIsLoading(true)
    setError(null)
    setPaymentStage('sending')

    try {
      const orderRes = await createOrder({
        customer_name: form.customer_name.trim(),
        customer_phone: form.customer_phone.trim(),
        customer_email: form.customer_email.trim(),
        delivery_location: form.delivery_location.trim(),
        order_notes: form.order_notes.trim(),
        subtotal: cart.subtotal,
        delivery_fee: cart.delivery_fee,
        total_amount: cart.total,
      })

      setOrderNumber(orderRes.data.order_number)
      setPaidAmount(cart.total)

      const paymentRes = await initiatePayment({
        order_id: orderRes.data.id,
        phone_number: form.phone_number.trim() || form.customer_phone.trim(),
      })

      setPaymentId(paymentRes.data.payment_id as number)
      setPaymentStage('waiting')

      // Start polling for server-verified payment confirmation
      pollPaymentStatus(paymentRes.data.payment_id as number)
    } catch (err: any) {
      setPaymentStage('failed')
      const detail = err.response?.data?.error || err.response?.data?.detail
      setError(typeof detail === 'string' ? detail : 'Failed to place order. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleRetry = () => {
    if (pollingRef.current) clearInterval(pollingRef.current)
    setPaymentStage('idle')
    setError(null)
    setPaymentId(null)
    setStep('details')
    navigate('/cart')
  }

  if (!cart || cart.item_count === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="pt-24 pb-12">
          <div className="max-w-2xl mx-auto px-6 text-center py-20">
            <h2 className="text-2xl font-bold text-black mb-4">Your cart is empty</h2>
            <p className="text-gray-600 mb-8">Add some items to your cart before checking out.</p>
            <Link to="/shop" className="btn-primary px-8 py-3">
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
        {step === 'details' && (
          <div className="max-w-4xl mx-auto px-6">
            <div className="flex justify-between items-center mb-10">
              <Link to="/cart" className="text-gray-500 hover:text-orange-600 flex items-center gap-2">
                <ChevronLeft className="w-4 h-4" /> Back to Cart
              </Link>
              <div className="flex gap-2">
                <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center text-sm font-bold">1</div>
                <div className="w-8 h-8 rounded-full bg-gray-200 text-black flex items-center justify-center text-sm font-bold">2</div>
                <div className="w-8 h-8 rounded-full bg-gray-200 text-black flex items-center justify-center text-sm font-bold">3</div>
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl p-8 md:p-12 shadow-sm border border-gray-100"
            >
              <h2 className="text-2xl font-bold text-black mb-8">Delivery Details</h2>
              <form onSubmit={handleDetailsSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                    <input
                      type="text"
                      value={form.customer_name}
                      onChange={(e) => updateField('customer_name', e.target.value)}
                      className="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none"
                      placeholder="John Doe"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number *</label>
                    <input
                      type="tel"
                      value={form.customer_phone}
                      onChange={(e) => updateField('customer_phone', e.target.value)}
                      className="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none"
                      placeholder="+254 700 000 000"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email Address *</label>
                  <input
                    type="email"
                    value={form.customer_email}
                    onChange={(e) => updateField('customer_email', e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none"
                    placeholder="john@example.com"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Delivery Location *</label>
                  <textarea
                    value={form.delivery_location}
                    onChange={(e) => updateField('delivery_location', e.target.value)}
                    rows={3}
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none"
                    placeholder="Estate, Street, Nanyuki, Laikipia County"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Order Notes (Optional)</label>
                  <textarea
                    value={form.order_notes}
                    onChange={(e) => updateField('order_notes', e.target.value)}
                    rows={3}
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none"
                    placeholder="Any special instructions for your order..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">M-Pesa Phone Number</label>
                  <input
                    type="tel"
                    value={form.phone_number}
                    onChange={(e) => updateField('phone_number', e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none"
                    placeholder="+254 700 000 000"
                  />
                  <p className="text-xs text-gray-500 mt-1">STK Push will be sent to this number. Leave blank to use your phone number above.</p>
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                    {error}
                  </div>
                )}

                <Button type="submit" variant="primary" className="w-full py-4 text-lg">
                  Continue to Payment <CreditCard className="ml-2 w-5 h-5" />
                </Button>
              </form>
            </motion.div>
          </div>
        )}

        {step === 'payment' && (
          <div className="max-w-2xl mx-auto px-6 text-center py-12">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl p-8 md:p-12 shadow-sm border border-gray-100"
            >
              <div className="flex justify-center gap-2 mb-8">
                <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center text-sm font-bold">1</div>
                <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center text-sm font-bold">2</div>
                <div className="w-8 h-8 rounded-full bg-gray-200 text-black flex items-center justify-center text-sm font-bold">3</div>
              </div>

              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Phone className="w-8 h-8 text-orange-600" />
              </div>
              <h2 className="text-2xl font-bold text-black mb-4">Pay with M-Pesa</h2>

              {paymentStage === 'idle' && (
                <>
                  <p className="text-gray-600 mb-8">
                    Click the button below to place your order and send an STK Push to{' '}
                    <span className="font-bold text-black">{form.phone_number || form.customer_phone}</span>.
                    You'll then enter your M-Pesa PIN on your phone to complete the payment of{' '}
                    <span className="font-bold text-black">KES {cart.total.toLocaleString()}</span>.
                  </p>
                  <div className="space-y-4 mb-10 text-left">
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center">
                          <CreditCard className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <p className="font-medium text-black">M-Pesa STK Push</p>
                          <p className="text-sm text-gray-500">Pay via Safaricom</p>
                        </div>
                      </div>
                      <span className="font-bold text-black">KES {cart.total.toLocaleString()}</span>
                    </div>
                  </div>
                  <Button
                    variant="primary"
                    onClick={handlePlaceOrder}
                    className="w-full py-4 text-lg"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" /> Placing order...
                      </>
                    ) : (
                      'Place Order & Send STK Push'
                    )}
                  </Button>
                </>
              )}

              {paymentStage === 'waiting' && (
                <>
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                  </div>
                  <p className="text-gray-600 mb-4">
                    STK Push sent to <span className="font-bold text-black">{form.phone_number || form.customer_phone}</span>.
                  </p>
                  <p className="text-gray-600 mb-8">
                    Check your phone, enter your M-Pesa PIN, then wait here. We'll automatically confirm your payment.
                  </p>
                  {orderNumber && (
                    <div className="p-4 bg-gray-50 rounded-xl mb-6">
                      <p className="text-sm text-gray-500">Order Number</p>
                      <p className="font-bold text-black">{orderNumber}</p>
                    </div>
                  )}
                  <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
                    <Clock className="w-4 h-4" /> Waiting for payment confirmation...
                  </div>
                </>
              )}

              {paymentStage === 'failed' && (
                <>
                  <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <AlertCircle className="w-8 h-8 text-red-600" />
                  </div>
                  <p className="text-gray-600 mb-8">{error}</p>
                  <div className="flex gap-3 justify-center">
                    <Button variant="primary" onClick={handlePlaceOrder}>
                      Retry Payment
                    </Button>
                    <Button variant="outline" onClick={handleRetry}>
                      Back to Cart
                    </Button>
                  </div>
                </>
              )}

              {paymentStage === 'pending' && (
                <>
                  <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Clock className="w-8 h-8 text-yellow-600" />
                  </div>
                  <p className="text-gray-600 mb-8">{error}</p>
                  <Link to="/profile" className="btn-primary px-8 py-3">
                    Check Order Status
                  </Link>
                </>
              )}

              {error && paymentStage === 'idle' && (
                <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-start gap-2 text-left">
                  <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  {error}
                </div>
              )}
            </motion.div>
          </div>
        )}

        {step === 'confirmation' && (
          <div className="max-w-2xl mx-auto px-6 text-center py-20">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl p-8 md:p-12 shadow-sm border border-gray-100"
            >
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-black mb-4">Payment Confirmed!</h2>
              <p className="text-gray-600 mb-10">
                Thank you for shopping with FSHION HUB. Your payment has been verified and your order is confirmed.
              </p>
              <div className="space-y-4 mb-10 text-left">
                <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600">Order Number</span>
                  <span className="font-bold text-black">{orderNumber}</span>
                </div>
                <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600">Order Status</span>
                  <span className="font-bold text-green-600">Confirmed</span>
                </div>
                <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600">Payment Method</span>
                  <span className="font-bold text-black">M-Pesa (Verified)</span>
                </div>
                <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600">Total Paid</span>
                  <span className="font-bold text-black">KES {paidAmount.toLocaleString()}</span>
                </div>
              </div>
              <div className="flex gap-3 justify-center">
                <Link to="/shop" className="btn-outline px-8 py-3">
                  Continue Shopping
                </Link>
                <Link to="/profile" className="btn-primary px-8 py-3">
                  Track Order
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}
