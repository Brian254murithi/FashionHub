import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Truck, Shield } from 'lucide-react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Button } from '@/components/ui/Button'

export const About = () => (
  <div className="min-h-screen bg-white">
    <Navbar />
    <main className="pt-20 pb-12">
      <section className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="font-display text-4xl md:text-5xl font-bold text-black mb-6">About FSHION HUB</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Premium fashion for the modern Nanyuki streetwear enthusiast.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-12 mb-16">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative overflow-hidden rounded-2xl shadow-xl aspect-video"
          >
            <img
              src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&q=80"
              alt="Fashion store"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold">FH</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-2xl font-bold text-black mb-6">Our Story</h2>
            <p className="text-gray-600 leading-relaxed mb-6">
              FSHION HUB was founded in Nanyuki, Laikipia County, with a simple mission:
              to bring premium, affordable fashion to the streets of Kenya.
            </p>
            <p className="text-gray-600 leading-relaxed mb-6">
              We believe that great style shouldn't come with a premium price tag.
              From caps and hoodies to sneakers, t-shirts, and trousers, every piece
              in our collection is carefully curated for quality, comfort, and style.
            </p>
            <div className="flex gap-4">
              <Button variant="outline" asChild>
                <Link to="/contact">Visit our store</Link>
              </Button>
              <Button asChild>
                <Link to="/shop">Shop Now</Link>
              </Button>
            </div>
          </motion.div>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="p-6 bg-gray-50 rounded-2xl text-center">
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Truck className="w-6 h-6 text-orange-600" />
            </div>
            <h3 className="font-bold text-black mb-2">Free Delivery</h3>
            <p className="text-sm text-gray-600">Free delivery on orders over KES 5,000 across Nanyuki.</p>
          </div>
          <div className="p-6 bg-gray-50 rounded-2xl text-center">
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-6 h-6 text-orange-600" />
            </div>
            <h3 className="font-bold text-black mb-2">Secure Payment</h3>
            <p className="text-sm text-gray-600">Safe and secure M-Pesa payments through Daraja API.</p>
          </div>
          <div className="p-6 bg-gray-50 rounded-2xl text-center">
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-6 h-6 text-orange-600" />
            </div>
            <h3 className="font-bold text-black mb-2">Quality Guaranteed</h3>
            <p className="text-sm text-gray-600">Premium materials with quality you can feel.</p>
          </div>
        </div>
      </section>
    </main>
    <Footer />
  </div>
)
