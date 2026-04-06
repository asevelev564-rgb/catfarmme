'use client'

import { motion, HTMLMotionProps } from 'framer-motion'
import { forwardRef } from 'react'

interface ButtonProps extends HTMLMotionProps<'button'> {
	variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
	size?: 'sm' | 'md' | 'lg'
	isLoading?: boolean
}

const variantStyles = {
	primary: 'bg-neon-cyan/20 border-neon-cyan text-neon-cyan hover:bg-neon-cyan/30 shadow-[0_0_15px_rgba(0,245,255,0.3)]',
	secondary: 'bg-neon-purple/20 border-neon-purple text-neon-purple hover:bg-neon-purple/30 shadow-[0_0_15px_rgba(139,92,246,0.3)]',
	danger: 'bg-neon-pink/20 border-neon-pink text-neon-pink hover:bg-neon-pink/30 shadow-[0_0_15px_rgba(255,0,255,0.3)]',
	ghost: 'bg-transparent border-transparent text-gray-300 hover:bg-white/10'
}

const sizeStyles = {
	sm: 'px-3 py-1.5 text-sm',
	md: 'px-4 py-2 text-base',
	lg: 'px-6 py-3 text-lg'
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
	({ variant = 'primary', size = 'md', isLoading, children, className = '', disabled, ...props }, ref) => {
		return (
			<motion.button
				ref={ref}
				whileTap={{ scale: 0.95 }}
				whileHover={{ scale: 1.02 }}
				disabled={disabled || isLoading}
				className={`
					rounded-lg border font-semibold transition-all duration-200
					disabled:opacity-50 disabled:cursor-not-allowed
					flex items-center justify-center gap-2
					${variantStyles[variant]}
					${sizeStyles[size]}
					${className}
				`}
				{...props}
			>
				{isLoading ? (
					<div className='w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin' />
				) : (
					children
				)}
			</motion.button>
		)
	}
)

Button.displayName = 'Button'

export default Button
