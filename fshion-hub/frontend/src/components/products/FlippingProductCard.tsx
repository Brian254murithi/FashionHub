import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ShoppingCart, Plus, Minus, X, ChevronRight } from 'lucide-react'
import { useCart } from '@/context/CartContext'
import type { Product } from '@/types'
import { Button } from '@/components/ui/Button'
import { BadgeComponent } from '@/components/ui/Badge'

interface FlippingProductCardProps {
  product: Product
}

export const FlippingProductCard: React.FC<FlippingProductCardProps> = ({ product }) => {
  const [isFlipped, setIsFlipped] = useState(false)
  const [hovered, setHovered] = useState(false)
  const { addItem } = useCart()

  const sizes = product.available_sizes ? product.available_sizes.split(',') : ['S', 'M', 'L']
  const colors = product.available_colors ? product.available_colors.split(',') : ['black', 'white']
  const discount = product.compare_price && product.compare_price > product.price
    ? Math.round(((product.compare_price - product.price) / product.compare_price) * 100)
    : 0

  const handleFlip = () => setIsFlipped(!isFlipped)
  const handleCardClick = (e: React.MouseEvent) => {
    // Don't flip if clicking on buttons/links
    if ((e.target as HTMLElement).closest('button, a')) return
    handleFlip()
  }

  const handleAddToCartWithSize = (size: string, color: string) => {
    addItem(product, size, color, 1)
    setIsFlipped(false)
  }

  const primaryImage = product.primary_image || product.images?.[0]?.image || `https://images.unsplash.com/photo-1523381294911-8d3cead13475?w=400&q=80`

  return (
    <motion.div
      whileHover={{ y: hovered ? 0 : -5 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="perspective-1000 w-full aspect-video group"
    >
      <motion.div
        animate={{
          rotateY: isFlipped ? 180 : 0,
        }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        style={{
          transformStyle: 'preserve-3d',
          backfaceVisibility: 'hidden',
        }}
        className="w-full h-full relative"
        onClick={handleCardClick}
      >
        {/* FRONT SIDE */}
        <motion.div
          className="absolute w-full h-full rounded-2xl overflow-hidden shadow-lg bg-white backface-hidden"
          style={{ backfaceVisibility: 'hidden' }}
        >
          <div className="relative w-full h-full">
            <img
              src={primaryImage}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center">
              <div className="flex gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleFlip()
                  }}
                  className="w-10 h-10 bg-white text-black rounded-lg flex items-center justify-center hover:bg-gray-100 transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            {discount > 0 && (
              <div className="absolute top-4 left-4">
                <BadgeComponent variant="orange">
                  -{discount}%
                </BadgeComponent>
              </div>
            )}

            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-white font-bold text-lg">{product.name}</h3>
                  <p className="text-orange-300 text-sm mt-1">KES {product.price.toLocaleString()}</p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleFlip()
                  }}
                  className="w-10 h-10 bg-white/20 backdrop-blur text-white rounded-lg flex items-center justify-center hover:bg-white/40 transition-colors"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* BACK SIDE */}
        <motion.div
          className="absolute w-full h-full rounded-2xl overflow-hidden shadow-lg bg-white backface-hidden"
          style={{
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
        >
          <div className="relative w-full h-full">
            {/* Product image on back side too, smaller */}
            <div className="h-1/3 overflow-hidden">
              <img
                src={primaryImage}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-5 h-2/3 overflow-y-auto">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-black font-bold text-lg">{product.name}</h3>
                  <p className="text-gray-500 text-sm mt-1">{product.short_description}</p>
                </div>
                <span className="text-orange-600 font-bold">
                  KES {product.price.toLocaleString()}
                </span>
              </div>

              <div className="mb-4">
                <p className="text-sm font-semibold text-black mb-2">Description</p>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {product.description}
                </p>
              </div>

              <div className="mb-4">
                <p className="text-sm font-semibold text-black mb-2">Available Sizes</p>
                <div className="flex gap-2 flex-wrap">
                  {sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => handleAddToCartWithSize(size, colors[0])}
                      className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg hover:bg-black hover:text-white transition-colors"
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-4">
                <p className="text-sm font-semibold text-black mb-2">Available Colours</p>
                <div className="flex gap-2 flex-wrap">
                  {colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => handleAddToCartWithSize(sizes[0], color)}
                      className="w-8 h-8 rounded-full transition-all border-2"
                      style={{
                        backgroundColor: color,
                        borderColor: color === 'white' ? '#ddd' : color,
                      }}
                    />
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <span className={`font-semibold ${product.is_in_stock ? 'text-green-600' : 'text-red-600'}`}>
                  {product.is_in_stock ? 'In Stock' : 'Out of Stock'}
                </span>
              </div>

              <div className="space-y-3">
                <Button
                  variant="primary"
                  onClick={() => handleAddToCartWithSize(sizes[0], colors[0])}
                  className="w-full"
                >
                  Add to Cart <ShoppingCart className="ml-2 w-4 h-4" />
                </Button>
                <Link
                  to={`/product/${product.slug}`}
                  className="w-full py-2 bg-black text-white text-center rounded-lg text-sm font-bold hover:bg-orange-600 transition-colors"
                >
                  View Details <ChevronRight className="ml-1 w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}
