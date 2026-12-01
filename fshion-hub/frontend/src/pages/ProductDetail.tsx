import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ShoppingCart,
  Heart,
  Star,
  Share2,
  Phone,
  Mail,
  Truck,
  ChevronLeft,
} from 'lucide-react'
import { getProduct } from '@/services/products'
import { useCart } from '@/context/CartContext'
import type { Product } from '@/types'
import { Button } from '@/components/ui/Button'
import { BadgeComponent } from '@/components/ui/Badge'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'

export const ProductDetail = () => {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { addItem } = useCart()
  const [product, setProduct] = useState<Product | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [selectedSize, setSelectedSize] = useState<string>('')
  const [selectedColor, setSelectedColor] = useState<string>('')
  const [quantity, setQuantity] = useState(1)
  const [activeImage, setActiveImage] = useState(0)
  const [activeTab, setActiveTab] = useState<'description' | 'specifications' | 'reviews'>('description')
  const [isWishlisted, setIsWishlisted] = useState(false)

  useEffect(() => {
    const loadProduct = async () => {
      try {
        const res = await getProduct(slug!)
        setProduct(res.data)
        const sizes = res.data.available_sizes ? res.data.available_sizes.split(',') : []
        const colors = res.data.available_colors ? res.data.available_colors.split(',') : []
        if (sizes.length > 0) setSelectedSize(sizes[0])
        if (colors.length > 0) setSelectedColor(colors[0])
      } catch (error) {
        console.error('Failed to load product', error)
      } finally {
        setIsLoading(false)
      }
    }
    loadProduct()
  }, [slug])

  if (isLoading || !product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const sizes = product.available_sizes ? product.available_sizes.split(',') : ['S', 'M', 'L']
  const colors = product.available_colors ? product.available_colors.split(',') : ['black', 'white']
  const discount = product.compare_price && product.compare_price > product.price
    ? Math.round(((product.compare_price - product.price) / product.compare_price) * 100)
    : 0

  const handleAddToCart = async (goToCheckout = false) => {
    if (!selectedSize || !selectedColor) {
      alert('Please select size and colour')
      return
    }
    try {
      await addItem(product, selectedSize, selectedColor, quantity)
      navigate(goToCheckout ? '/checkout' : '/cart')
    } catch {
      alert('Failed to add item to cart. Please try again.')
    }
  }

  const handleShare = async () => {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, url })
      } else {
        await navigator.clipboard.writeText(url)
        alert('Product link copied to clipboard!')
      }
    } catch {
      // User cancelled share — no action needed
    }
  }

  const handleQuantityChange = (delta: number) => {
    const newQty = quantity + delta
    if (newQty >= 1) setQuantity(newQty)
  }

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-6">
          {/* Back Button */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 text-gray-600 hover:text-orange-600 text-sm font-medium transition-colors"
            >
              <ChevronLeft className="w-4 h-4" /> Back to Shop
            </button>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-12">
            {/* Product Images */}
            <div className="space-y-6">
              <div className="relative overflow-hidden rounded-2xl shadow-xl bg-gray-50 aspect-video">
                <motion.img
                  src={product.images?.[activeImage]?.image || `https://images.unsplash.com/photo-1523381294911-8d3cead13475?w=600&q=80`}
                  alt={product.name}
                  className="w-full h-full object-cover"
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.5 }}
                />
                {discount > 0 && (
                  <BadgeComponent variant="orange" className="absolute top-4 left-4">
                    -{discount}%
                  </BadgeComponent>
                )}
                <div className="absolute top-4 right-4 flex gap-2">
                  <button
                    onClick={() => setIsWishlisted(!isWishlisted)}
                    aria-label="Add to wishlist"
                    className="w-10 h-10 bg-white/90 backdrop-blur rounded-full flex items-center justify-center hover:bg-white transition-colors"
                  >
                    <Heart
                      className={`w-5 h-5 ${isWishlisted ? 'fill-red-500 text-red-500' : 'text-black'}`}
                    />
                  </button>
                  <button
                    onClick={handleShare}
                    aria-label="Share product"
                    className="w-10 h-10 bg-white/90 backdrop-blur rounded-full flex items-center justify-center hover:bg-white transition-colors"
                  >
                    <Share2 className="w-5 h-5 text-black" />
                  </button>
                </div>
              </div>

              {/* Thumbnails */}
              <div className="grid grid-cols-4 gap-3">
                {[0, 1, 2, 3].map((i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(i)}
                    className={`aspect-video overflow-hidden rounded-xl border-2 ${
                      activeImage === i
                        ? 'border-orange-500'
                        : 'border-transparent hover:border-gray-300'
                    }`}
                  >
                    <img
                      src={product.images?.[i]?.image || `https://images.unsplash.com/photo-1523381294911-8d3cead13475?w=200&q=80`}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Product Info */}
            <div className="space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col lg:flex-row lg:items-start justify-between gap-4"
              >
                <div>
                  <span className="text-orange-600 font-bold text-sm uppercase tracking-wider">
                    {product.category.name}
                  </span>
                  <h1 className="font-display text-3xl md:text-4xl font-bold text-black mt-2 leading-tight">
                    {product.name}
                  </h1>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-bold text-black">
                    KES {product.price.toLocaleString()}
                  </span>
                  {product.compare_price && product.compare_price > product.price && (
                    <span className="text-gray-500 text-lg line-through ml-2">
                      KES {product.compare_price.toLocaleString()}
                    </span>
                  )}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="prose prose-black max-w-none"
              >
                {product.description}
              </motion.div>

              {/* Sizes */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <h3 className="text-sm font-bold text-black uppercase tracking-wider mb-3">Select Size</h3>
                <div className="flex gap-3 flex-wrap">
                  {sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`w-12 h-12 rounded-xl flex items-center justify-center text-sm font-medium transition-all border ${
                        selectedSize === size
                          ? 'bg-black text-white border-black'
                          : 'bg-white border-gray-200 text-gray-700 hover:border-gray-400'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </motion.div>

              {/* Colours */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <h3 className="text-sm font-bold text-black uppercase tracking-wider mb-3">Select Colour</h3>
                <div className="flex gap-3 flex-wrap">
                  {colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`w-12 h-12 rounded-full transition-all border-2 ${
                        selectedColor === color
                          ? 'ring-2 ring-black ring-offset-2'
                          : ''
                      }`}
                      style={{
                        backgroundColor: color,
                        borderColor: color === 'white' ? '#ddd' : color,
                      }}
                    />
                  ))}
                </div>
              </motion.div>

              {/* Stock & Quantity */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="flex items-center justify-between bg-gray-50 p-6 rounded-2xl"
              >
                <div>
                  <span className={`text-sm font-semibold ${
                    product.is_in_stock ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {product.is_in_stock ? 'In Stock' : 'Out of Stock'}
                  </span>
                  <p className="text-xs text-gray-500">
                    {product.stock_quantity} units available
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleQuantityChange(-1)}
                    disabled={quantity <= 1}
                    className="w-10 h-10 rounded-lg bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-100 transition-colors disabled:opacity-50"
                  >
                    <span className="text-black font-bold">−</span>
                  </button>
                  <span className="w-8 text-center font-medium">{quantity}</span>
                  <button
                    onClick={() => handleQuantityChange(1)}
                    disabled={!product.is_in_stock || quantity >= product.stock_quantity}
                    className="w-10 h-10 rounded-lg bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-100 transition-colors disabled:opacity-50"
                  >
                    <span className="text-black font-bold">+</span>
                  </button>
                </div>
              </motion.div>

              {/* Action Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="grid grid-cols-2 gap-4"
              >
                <Button
                  variant="primary"
                  onClick={() => handleAddToCart(false)}
                  disabled={!product.is_in_stock || !selectedSize || !selectedColor}
                  className="py-4"
                >
                  Add to Cart
                  <ShoppingCart className="w-5 h-5 ml-2" />
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleAddToCart(true)}
                  disabled={!product.is_in_stock || !selectedSize || !selectedColor}
                  className="py-4"
                >
                  Buy Now
                </Button>
              </motion.div>

              {/* Delivery Info */}
              <div className="bg-orange-50 rounded-2xl p-6 flex items-center gap-3">
                <Truck className="w-6 h-6 text-orange-500" />
                <div>
                  <p className="text-sm font-bold text-orange-800">Free Delivery</p>
                  <p className="text-xs text-orange-700">
                    On orders over KES 5,000 in Nanyuki & Laikipia
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Product Details Tabs */}
          <div className="mt-16 border-t border-gray-200 pt-8">
            <div className="flex gap-8 mb-8 border-b border-gray-100 pb-4">
              {([
                { key: 'description', label: 'Description' },
                { key: 'specifications', label: 'Specifications' },
                { key: 'reviews', label: `Reviews (${product.review_count ?? 0})` },
              ] as const).map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`pb-1 transition-colors ${
                    activeTab === tab.key
                      ? 'text-black font-bold border-b-2 border-black'
                      : 'text-gray-500 hover:text-black'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="space-y-6">
              {activeTab === 'description' && (
                <div className="bg-gray-50 p-8 rounded-2xl">
                  <h3 className="text-lg font-bold text-black mb-4">About this product</h3>
                  <p className="text-gray-600 leading-relaxed">
                    {product.description}
                  </p>
                </div>
              )}
              {activeTab === 'specifications' && (
                <div className="bg-gray-50 p-8 rounded-2xl">
                  <h3 className="text-lg font-bold text-black mb-4">Specifications</h3>
                  <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><dt className="text-sm text-gray-500">SKU</dt><dd className="font-medium text-black">{product.sku}</dd></div>
                    <div><dt className="text-sm text-gray-500">Category</dt><dd className="font-medium text-black">{product.category.name}</dd></div>
                    <div><dt className="text-sm text-gray-500">Available Sizes</dt><dd className="font-medium text-black">{product.available_sizes}</dd></div>
                    <div><dt className="text-sm text-gray-500">Colours</dt><dd className="font-medium text-black">{product.available_colors}</dd></div>
                    <div><dt className="text-sm text-gray-500">Stock</dt><dd className="font-medium text-black">{product.stock_quantity} units</dd></div>
                    <div><dt className="text-sm text-gray-500">Rating</dt><dd className="font-medium text-black">{(product.average_rating ?? 0).toFixed(1)} / 5</dd></div>
                  </dl>
                </div>
              )}
              {activeTab === 'reviews' && (
                <div className="bg-gray-50 p-8 rounded-2xl">
                  <h3 className="text-lg font-bold text-black mb-4">Customer Reviews</h3>
                  {(product.review_count ?? 0) === 0 ? (
                    <p className="text-gray-600">No reviews yet. Be the first to review this product!</p>
                  ) : (
                    <p className="text-gray-600">This product has {product.review_count} review(s) with an average rating of {(product.average_rating ?? 0).toFixed(1)} / 5.</p>
                  )}
                </div>
              )}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="flex flex-col items-center text-center p-4 bg-white rounded-xl border border-gray-100">
                  <Star className="w-8 h-8 text-yellow-400 mb-2" />
                  <span className="text-sm font-bold text-black">Quality</span>
                </div>
                <div className="flex flex-col items-center text-center p-4 bg-white rounded-xl border border-gray-100">
                  <Phone className="w-8 h-8 text-orange-500 mb-2" />
                  <span className="text-sm font-bold text-black">Support</span>
                </div>
                <div className="flex flex-col items-center text-center p-4 bg-white rounded-xl border border-gray-100">
                  <Mail className="w-8 h-8 text-orange-500 mb-2" />
                  <span className="text-sm font-bold text-black">24/7 Service</span>
                </div>
                <div className="flex flex-col items-center text-center p-4 bg-white rounded-xl border border-gray-100">
                  <Truck className="w-8 h-8 text-orange-500 mb-2" />
                  <span className="text-sm font-bold text-black">Delivery</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
