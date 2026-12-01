import { motion } from 'framer-motion'
import { Badge } from 'lucide-react'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'outline' | 'orange' | 'black'
  className?: string
}

export const BadgeComponent = ({
  children,
  variant = 'default',
  className = '',
}: BadgeProps) => {
  const variants = {
    default: 'bg-gray-100 text-gray-700',
    outline: 'border border-gray-300 text-gray-700',
    orange: 'bg-orange-100 text-orange-700',
    black: 'bg-black text-white',
  }

  return (
    <motion.span
      whileTap={{ scale: 0.95 }}
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[variant]} ${className}`}
    >
      {children}
    </motion.span>
  )
}
