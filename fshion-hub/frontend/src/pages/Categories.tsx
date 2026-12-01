import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { getCategories } from '@/services/products'
import type { Category } from '@/types'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Link } from 'react-router-dom'

export const Categories = () => {
  const [categories, setCategories] = useState<Category[]>([])

  useEffect(() => {
    getCategories()
      .then((res) => setCategories(res.data))
      .catch((err) => console.error(err))
  }, [])

  const bannerImages: Record<string, string> = {
    caps: 'https://images.unsplash.com/photo-1585487574081-4b70a6f9bb5b?w=1200&q=80',
    hoodies: 'https://images.unsplash.com/photo-1556821840-3a63f7290a31?w=1200&q=80',
    'shoes-and-sneakers': 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1200&q=80',
    't-shirts': 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=1200&q=80',
    trousers: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=1200&q=80',
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h1 className="font-display text-4xl md:text-5xl font-bold text-black mb-4">Shop by Category</h1>
            <p className="text-gray-600">
              Find your perfect style in our curated collections.
            </p>
          </motion.div>

          <div className="space-y-12">
            {categories.map((cat, i) => (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="relative h-64 md:h-80 rounded-2xl overflow-hidden group"
              >
                <img
                  src={bannerImages[cat.slug] || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&q=80'}
                  alt={cat.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
                <div className="absolute inset-0 flex flex-col justify-center px-8 md:px-16">
                  <h2 className="font-display text-3xl md:text-5xl font-bold text-white mb-3">
                    {cat.name}
                  </h2>
                  <p className="text-white/80 mb-6 max-w-md">
                    {cat.description}
                  </p>
                  <Link
                    to={`/shop?category=${cat.slug}`}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-white text-black rounded-lg font-bold w-fit hover:bg-orange-500 hover:text-white transition-colors"
                  >
                    Explore {cat.name}
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
