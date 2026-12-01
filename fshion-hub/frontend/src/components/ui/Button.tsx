import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'orange' | 'ghost' | 'black'
  size?: 'sm' | 'md' | 'lg'
  isLoading?: boolean
  asChild?: boolean
  children: ReactNode
}

export const Button = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  asChild = false,
  className = '',
  children,
  disabled,
  ...props
}: ButtonProps) => {
  const baseStyles = 'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-300 active:scale-95 disabled:opacity-50 disabled:pointer-events-none'

  const variants = {
    primary: 'bg-black text-white hover:bg-orange-600 hover:shadow-[0_0_20px_rgba(249,115,22,0.4)]',
    outline: 'border-2 border-black text-black hover:bg-black hover:text-white',
    orange: 'bg-orange-500 text-white hover:bg-orange-600 shadow-[0_4px_15px_rgba(249,115,22,0.3)]',
    ghost: 'text-black hover:bg-gray-100',
    black: 'bg-black text-white hover:bg-orange-600',
  }

  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3',
    lg: 'px-8 py-4 text-lg',
  }

  if (asChild) {
    return (
      <div className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`} {...(props as any)}>
        {children}
      </div>
    )
  }

  return (
    <motion.button
      whileHover={{ scale: isLoading ? 1 : 1.02 }}
      whileTap={{ scale: 0.95 }}
      disabled={disabled || isLoading}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {isLoading ? (
        <>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
            className="w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"
          />
          {children}
        </>
      ) : (
        children
      )}
    </motion.button>
  )
}
