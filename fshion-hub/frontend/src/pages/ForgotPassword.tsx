import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import api from '@/services/api'

export const ForgotPassword = () => {
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isSent, setIsSent] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)
    try {
      await api.post('/auth/password-reset/', { email })
      setIsSent(true)
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to send reset link')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="pt-20 pb-12">
        <div className="max-w-md mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl p-8 md:p-12 shadow-sm border border-gray-100"
          >
            {isSent ? (
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 className="w-8 h-8 text-green-600 mx-auto" />
                </div>
                <h2 className="text-2xl font-bold text-black mb-4">Check your email</h2>
                <p className="text-gray-600 mb-8">
                  If an account exists for <strong>{email}</strong>, we've sent a password reset link.
                </p>
                <Link to="/login" className="btn-primary px-8 py-3">
                  Back to Login
                </Link>
              </div>
            ) : (
              <>
                <div className="text-center mb-10">
                  <div className="w-12 h-12 bg-black rounded-lg flex items-center justify-center mx-auto mb-4">
                    <span className="text-white font-bold text-lg">FH</span>
                  </div>
                  <h2 className="text-2xl font-bold text-black mb-2">Forgot Password?</h2>
                  <p className="text-gray-600">
                    Enter your email and we'll send you a reset link.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none"
                        placeholder="you@example.com"
                        required
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                      {error}
                    </div>
                  )}

                  <Button type="submit" variant="primary" className="w-full py-4" disabled={isLoading}>
                    {isLoading ? 'Sending...' : 'Send Reset Link'}
                  </Button>
                </form>

                <Link
                  to="/login"
                  className="mt-8 flex items-center justify-center gap-2 text-sm text-gray-600 hover:text-orange-600"
                >
                  <ArrowLeft className="w-4 h-4" /> Back to Login
                </Link>
              </>
            )}
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
