'use client'

import { motion } from 'framer-motion'
import { ReactNode } from 'react'

interface CardProps {
	children: ReactNode
	className?: string
	neonBorder?: 'cyan' | 'pink' | 'purple' | 'green' | 'none'
	hoverEffect?: boolean
	onClick?: () => void
}

const borderStyles = {
	cyan: 'border-neon-cyan/50 shadow-[0_0_20px_rgba(0,245,255,0.15)]',
	pink: 'border-neon-pink/50 shadow-[0_0_20px_rgba(255,0,255,0.15)]',
	purple: 'border-neon-purple/50 shadow-[0_0_20px_rgba(139,92,246,0.15)]',
	green: 'border-neon-green/50 shadow-[0_0_20px_rgba(0,255,136,0.15)]',
	none: 'border-white/10'
}

export default function Card({
	children,
	className = '',
	neonBorder = 'none',
	hoverEffect = true,
	onClick
}: CardProps) {
	return (
		<motion.div
			initial={{ opacity: 0, y: 20 }}
			animate={{ opacity: 1, y: 0 }}
			whileHover={hoverEffect ? { scale: 1.02, y: -2 } : undefined}
			onClick={onClick}
			className={`
				bg-dark-card/80 backdrop-blur-xl rounded-xl border
				${borderStyles[neonBorder]}
				${onClick ? 'cursor-pointer' : ''}
				${className}
			`}
		>
			{children}
		</motion.div>
	)
}
