import { motion } from 'framer-motion'
import { Loader2 } from 'lucide-react'

interface SpinnerProps {
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

export const Spinner = ({ className = '', size = 'md' }: SpinnerProps) => {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
  }

  return (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
      className={`inline-block animate-spin ${sizes[size]} ${className}`}
    >
      <Loader2 className="w-full h-full text-orange-500" />
    </motion.div>
  )
}

interface LoadingOverlayProps {
  isLoading: boolean
}

export const LoadingOverlay = ({ isLoading }: LoadingOverlayProps) => {
  if (!isLoading) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center"
    >
      <Spinner size="lg" className="mb-4" />
      <p className="text-gray-600 font-medium">Loading...</p>
    </motion.div>
  )
}
