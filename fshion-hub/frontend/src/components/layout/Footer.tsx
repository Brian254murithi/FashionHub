import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, Phone, MapPin, Clock, Instagram, Twitter, Facebook, Youtube, CheckCircle2 } from 'lucide-react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/Button'
import { subscribeNewsletter } from '@/services/products'

const quickLinks = [
  { name: 'Home', path: '/' },
  { name: 'Shop', path: '/shop' },
  { name: 'Categories', path: '/categories' },
  { name: 'New Arrivals', path: '/new-arrivals' },
  { name: 'About Us', path: '/about' },
  { name: 'Contact', path: '/contact' },
]

const categories = [
  { name: 'Caps', slug: 'caps' },
  { name: 'Hoodies', slug: 'hoodies' },
  { name: 'Shoes and Sneakers', slug: 'shoes-and-sneakers' },
  { name: 'T-Shirts', slug: 't-shirts' },
  { name: 'Trousers', slug: 'trousers' },
]

export const Footer = () => {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    setStatus('loading')
    try {
      const res = await subscribeNewsletter(email.trim())
      setMessage(res.data.message)
      setStatus('success')
      setEmail('')
    } catch (err: any) {
      setMessage(err.response?.data?.error || 'Subscription failed. Please try again.')
      setStatus('error')
    }
  }

  return (
    <footer className="bg-black text-white">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div className="col-span-1 lg:col-span-1">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">FH</span>
              </div>
              <span className="font-display font-bold text-xl tracking-tight">FSHION HUB</span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed mb-6">
              Premium fashion for the modern Nanyuki streetwear enthusiast. Discover the latest trends
              in caps, hoodies, sneakers, t-shirts, and trousers. Quality you can wear, prices you can love.
            </p>
            <div className="flex gap-4">
              {[
                { icon: Instagram, href: '/contact', label: 'Instagram' },
                { icon: Youtube, href: '/contact', label: 'YouTube' },
                { icon: Twitter, href: '/contact', label: 'Twitter' },
                { icon: Facebook, href: '/contact', label: 'Facebook' },
              ].map(({ icon: Icon, href, label }) => (
                <Link
                  key={label}
                  to={href}
                  aria-label={label}
                  className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-orange-500 transition-colors"
                >
                  <Icon className="w-5 h-5" />
                </Link>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 mb-6">Quick Links</h3>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.path}
                    className="text-sm text-gray-300 hover:text-white transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 mb-6">Categories</h3>
            <ul className="space-y-3">
              {categories.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    to={`/shop?category=${cat.slug}`}
                    className="text-sm text-gray-300 hover:text-white transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 mb-6">Contact Us</h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3 text-sm text-gray-300">
                <MapPin className="w-4 h-4 mt-0.5 text-orange-500 flex-shrink-0" />
                <div>
                  <p className="text-sm">Nanyuki, Laikipia County</p>
                  <p className="text-sm">Kenya 10400</p>
                </div>
              </li>
              <li className="flex items-center gap-3 text-sm text-gray-300">
                <Phone className="w-4 h-4 text-orange-500 flex-shrink-0" />
                <a href="tel:+254700000000" className="hover:text-white transition-colors">
                  +254 700 000 000
                </a>
              </li>
              <li className="flex items-center gap-3 text-sm text-gray-300">
                <Mail className="w-4 h-4 text-orange-500 flex-shrink-0" />
                <a href="mailto:hello@fshionhub.co.ke" className="hover:text-white transition-colors">
                  hello@fshionhub.co.ke
                </a>
              </li>
              <li className="flex items-center gap-3 text-sm text-gray-300">
                <Clock className="w-4 h-4 text-orange-500 flex-shrink-0" />
                <p className="text-sm">Mon - Sat: 9AM - 8PM</p>
              </li>
            </ul>
          </div>
        </div>

        {/* Newsletter */}
        <div className="bg-orange-500 rounded-2xl p-8 mb-12 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-white rounded-full blur-3xl" />
          </div>
          <h3 className="text-white font-bold text-2xl mb-4 relative z-10">Join our newsletter</h3>
          <p className="text-white/90 text-sm mb-6 relative z-10 max-w-md">
            Get the latest drops, exclusive offers, and style tips straight to your inbox.
          </p>
          {status === 'success' ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3 relative z-10 max-w-md bg-white/20 rounded-xl px-5 py-4"
            >
              <CheckCircle2 className="w-5 h-5 text-white flex-shrink-0" />
              <p className="text-white text-sm font-medium">{message}</p>
            </motion.div>
          ) : (
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 max-w-md relative z-10">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className="flex-1 px-4 py-3 rounded-xl text-black focus:outline-none focus:ring-2 focus:ring-black"
              />
              <Button type="submit" variant="black" size="sm" disabled={status === 'loading'}>
                {status === 'loading' ? 'Subscribing...' : 'Subscribe'}
              </Button>
            </form>
          )}
          {status === 'error' && (
            <p className="text-white text-sm mt-3 relative z-10">{message}</p>
          )}
        </div>

        {/* Copyright */}
        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-gray-500">
          <p>© {new Date().getFullYear()} FSHION HUB. All rights reserved.</p>
          <div className="flex gap-6">
            <Link to="/info/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/info/terms" className="hover:text-white transition-colors">Terms of Service</Link>
            <Link to="/info/shipping" className="hover:text-white transition-colors">Shipping & Returns</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
