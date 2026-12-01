import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ShoppingBag, Star } from 'lucide-react'
import { useCart } from '@/context/CartContext'
import type { Product } from '@/types'
import { BadgeComponent } from '@/components/ui/Badge'

interface NewArrivalCardProps {
  product: Product
}

export const NewArrivalCard: React.FC<NewArrivalCardProps> = ({ product }) => {
  const { addItem } = useCart()
  const discount = product.compare_price && product.compare_price > product.price
    ? Math.round(((product.compare_price - product.price) / product.compare_price) * 100)
    : 0

  const primaryImage = product.primary_image || product.images?.[0]?.image || `https://images.unsplash.com/photo-1523381294911-8d3cead13475?w=400&q=80`

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault()
    const size = product.available_sizes?.split(',')[0] || ''
    const color = product.available_colors?.split(',')[0] || ''
    addItem(product, size, color, 1)
  }

  return (
    <motion.div
      whileHover={{ x: -10 }}
      className="flex-shrink-0 w-64 group"
    >
      <div className="relative overflow-hidden rounded-2xl mb-4 aspect-video">
        <img
          src={primaryImage}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        {discount > 0 && (
          <BadgeComponent variant="orange" className="absolute top-3 left-3">
            -{discount}%
          </BadgeComponent>
        )}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <button
            onClick={handleAdd}
            aria-label={`Add ${product.name} to cart`}
            className="w-10 h-10 bg-orange-500 text-white rounded-full flex items-center justify-center hover:bg-orange-600 transition-colors"
          >
            <ShoppingBag className="w-5 h-5" />
          </button>
        </div>
      </div>
      <Link to={`/product/${product.slug}`} className="block">
        <h3 className="font-bold text-black text-lg mb-1">{product.name}</h3>
        <p className="text-gray-600 text-sm mb-2">KES {product.price.toLocaleString()}</p>
        <div className="flex items-center gap-2">
          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
          <span className="text-xs font-medium text-gray-600">
            {(product.average_rating ?? 0).toFixed(1)} ({product.review_count ?? 0})
          </span>
        </div>
      </Link>
    </motion.div>
  )
}
