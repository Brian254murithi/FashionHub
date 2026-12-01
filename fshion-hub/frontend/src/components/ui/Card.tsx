import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
  hover?: boolean
}

export const Card = ({ children, className = '', hover = false }: CardProps) => {
  const base = 'bg-white rounded-2xl overflow-hidden border border-gray-100 transition-all duration-300'
  const hoverStyle = hover ? 'hover:shadow-[0_20px_40px_-10px_rgba(0,0,0,0.1)] hover:-translate-y-2' : ''

  return (
    <motion.div
      whileHover={{ y: hover ? -5 : 0 }}
      className={`${base} ${hoverStyle} ${className}`}
    >
      {children}
    </motion.div>
  )
}

interface CardHeaderProps {
  children: ReactNode
  className?: string
}

export const CardHeader = ({ children, className = '' }: CardHeaderProps) => (
  <div className={`p-6 ${className}`}>{children}</div>
)

interface CardContentProps {
  children: ReactNode
  className?: string
}

export const CardContent = ({ children, className = '' }: CardContentProps) => (
  <div className={`p-6 ${className}`}>{children}</div>
)

interface CardFooterProps {
  children: ReactNode
  className?: string
}

export const CardFooter = ({ children, className = '' }: CardFooterProps) => (
  <div className={`p-6 border-t border-gray-100 ${className}`}>{children}</div>
)
