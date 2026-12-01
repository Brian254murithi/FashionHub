/// <reference types="vite/client" />

declare module 'framer-motion' {
  import type { ComponentType, ReactNode, CSSProperties } from 'react'

  export interface MotionProps {
    children?: ReactNode
    className?: string
    style?: CSSProperties
    initial?: Record<string, unknown> | boolean
    animate?: Record<string, unknown> | string
    exit?: Record<string, unknown>
    transition?: Record<string, unknown>
    whileHover?: Record<string, unknown>
    whileTap?: Record<string, unknown>
    onClick?: any
    onMouseEnter?: any
    onMouseLeave?: any
    [key: string]: unknown
  }

  export const motion: {
    div: ComponentType<MotionProps>
    button: ComponentType<MotionProps>
    span: ComponentType<MotionProps>
    img: ComponentType<MotionProps>
    h1: ComponentType<MotionProps>
    h2: ComponentType<MotionProps>
    h3: ComponentType<MotionProps>
    p: ComponentType<MotionProps>
    section: ComponentType<MotionProps>
    [key: string]: ComponentType<MotionProps>
  }

  export const AnimatePresence: ComponentType<{ children?: ReactNode }>
}
