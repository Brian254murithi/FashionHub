import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Play,
  ArrowRight,
  ShoppingBag,
  Heart,
  Star,
  Tag,
  Package,
  Flame,
} from 'lucide-react'
import { getFeaturedProducts, getNewArrivals, getCategories } from '@/services/products'
import type { Product, Category } from '@/types'
import { Button } from '@/components/ui/Button'
import { BadgeComponent } from '@/components/ui/Badge'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { FlippingProductCard } from '@/components/products/FlippingProductCard'
import { NewArrivalCard } from '@/components/products/NewArrivalCard'

const HERO_IMAGES = [
  'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1920&q=80',
  'https://images.unsplash.com/photo-1523381294911-8d3cead13475?w=1920&q=80',
  'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1920&q=80',
]

const CATEGORY_DATA: Array<{
  name: string
  slug: string
  image: string
  description: string
}> = [
  {
    name: 'Caps',
    slug: 'caps',
    image: 'https://images.unsplash.com/photo-1585487574081-4b70a6f9bb5b?w=600&q=80',
    description: 'Premium headwear for every streetwear look.',
  },
  {
    name: 'Hoodies',
    slug: 'hoodies',
    image: 'https://images.unsplash.com/photo-1556821840-3a63f7290a31?w=600&q=80',
    description: 'Cozy, oversized, and effortlessly cool.',
  },
  {
    name: 'Sneakers',
    slug: 'shoes-and-sneakers',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80',
    description: 'Fresh kicks for every occasion.',
  },
  {
    name: 'T-Shirts',
    slug: 't-shirts',
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80',
    description: 'Classic fits, bold prints, premium cotton.',
  },
  {
    name: 'Trousers',
    slug: 'trousers',
    image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=600&q=80',
    description: 'Tailored for smart-casual elegance.',
  },
]

export const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([])
  const [newArrivals, setNewArrivals] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [activeHeroIndex, setActiveHeroIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      try {
        const [featuredRes, arrivalsRes, catsRes] = await Promise.all([
          getFeaturedProducts(),
          getNewArrivals(),
          getCategories(),
        ])
        setFeaturedProducts(featuredRes.data)
        setNewArrivals(arrivalsRes.data)
        setCategories(catsRes.data)
      } catch (error) {
        console.error('Failed to load homepage data', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveHeroIndex((prev) => (prev + 1) % HERO_IMAGES.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Hero Background */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="absolute inset-0 z-0"
      >
        <img
          src={HERO_IMAGES[activeHeroIndex]}
          alt="Fashion background"
          className="w-full h-[70vh] object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-transparent" />
      </motion.div>

      {/* Navbar */}
      <Navbar />

      <main className="relative z-10 pt-20 pb-12">
        {/* Hero Section */}
        <section className="relative max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center pt-20 md:pt-32 pb-16 max-w-3xl mx-auto"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 bg-orange-500/10 text-orange-600 text-sm font-medium rounded-full mb-6"
            >
              <Flame className="w-4 h-4" /> New Collection Drop
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="font-display text-5xl md:text-7xl font-bold text-white leading-tight mb-6 text-balance"
            >
              DEFINE YOUR STYLE. OWN YOUR LOOK.
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.6 }}
              className="text-xl md:text-2xl text-gray-200 mb-10 max-w-lg mx-auto font-light"
            >
              Discover the latest fashion trends at Fshion Hub. From streetwear to everyday
              essentials, find your style in one place.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.6 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Button size="lg" className="w-full sm:w-auto" asChild>
                <Link to="/shop" className="flex items-center">
                  Shop Now <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link to="/shop">Explore Collections</Link>
              </Button>
            </motion.div>
          </motion.div>
        </section>

        {/* Featured Categories */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-12">
              <div>
                <h2 className="font-display text-3xl font-bold text-black mb-2">Featured Categories</h2>
                <p className="text-gray-600">Shop our premium collections</p>
              </div>
              <Link
                to="/categories"
                className="text-orange-600 font-medium text-sm hover:text-orange-800 transition-colors flex items-center gap-1"
              >
                View all <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
              {CATEGORY_DATA.map((cat, index) => (
                <motion.div
                  key={cat.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                  whileHover={{ y: -8 }}
                  className="group relative overflow-hidden rounded-2xl cursor-pointer aspect-video"
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-end p-8">
                    <h3 className="text-2xl font-bold text-white mb-1">{cat.name}</h3>
                    <p className="text-orange-200 text-sm font-medium mb-6">
                      {cat.description}
                    </p>
                    <Link
                      to={`/shop?category=${cat.slug}`}
                      className="bg-white text-black px-6 py-2 rounded-lg text-sm font-bold hover:bg-gray-100 transition-colors"
                    >
                      Explore
                    </Link>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Products */}
        <section className="py-20 bg-gray-50">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-12">
              <div>
                <h2 className="font-display text-3xl font-bold text-black mb-2">Featured Products</h2>
                <p className="text-gray-600">Our most loved pieces</p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <FlippingProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>

        {/* New Arrivals - Horizontal Scroll */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="font-display text-3xl font-bold text-black mb-2">New Arrivals</h2>
                <p className="text-gray-600">Fresh drops just landed</p>
              </div>
            </div>

            <div className="overflow-x-auto pb-4 scrollbar-hide">
              <div className="flex gap-6 min-w-[calc(100vw-2rem)]">
                {newArrivals.map((product) => (
                  <NewArrivalCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Promotional Banner */}
        <section className="py-24 relative overflow-hidden">
          <div className="absolute inset-0 bg-orange-500/10" />
          <div className="max-w-7xl mx-auto px-6 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center py-16"
            >
              <h2 className="font-display text-4xl md:text-5xl font-bold text-black mb-6">
                YOUR STYLE. YOUR RULES.
              </h2>
              <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
                Express yourself with our premium fashion collection. Free delivery on orders
                over KES 5,000 across Nanyuki and Laikipia County.
              </p>
              <Button size="lg" asChild>
                <Link to="/shop">Shop Collection</Link>
              </Button>
            </motion.div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
