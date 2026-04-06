'use client'

import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { ReactNode } from 'react'

interface BalanceCardProps {
	label: string
	amount: number
	icon: ReactNode
	color: 'cyan' | 'green' | 'yellow'
}

const colorStyles = {
	cyan: 'text-neon-cyan shadow-[0_0_30px_rgba(0,245,255,0.3)]',
	green: 'text-neon-green shadow-[0_0_30px_rgba(0,255,136,0.3)]',
	yellow: 'text-yellow-400 shadow-[0_0_30px_rgba(250,204,21,0.3)]'
}

function AnimatedCounter({ value, duration = 1000 }: { value: number; duration?: number }) {
	const [display, setDisplay] = useState(value)

	useEffect(() => {
		const start = display
		const diff = value - start
		const startTime = performance.now()

		const animate = (currentTime: number) => {
			const elapsed = currentTime - startTime
			const progress = Math.min(elapsed / duration, 1)
			const eased = 1 - Math.pow(1 - progress, 3)
			setDisplay(Math.round(start + diff * eased))

			if (progress < 1) {
				requestAnimationFrame(animate)
			}
		}

		requestAnimationFrame(animate)
	}, [value, duration])

	return <>{display.toLocaleString()}</>
}

export default function BalanceCard({ label, amount, icon, color }: BalanceCardProps) {
	return (
		<motion.div
			initial={{ scale: 0.9, opacity: 0 }}
			animate={{ scale: 1, opacity: 1 }}
			className={`
				bg-dark-card/80 backdrop-blur-xl rounded-xl border border-white/10
				p-5 flex flex-col items-center gap-2
			`}
		>
			<div className='text-3xl'>{icon}</div>
			<span className='text-xs text-gray-400 uppercase tracking-wider'>{label}</span>
			<motion.span
				key={amount}
				initial={{ scale: 1.2 }}
				animate={{ scale: 1 }}
				className={`text-2xl font-bold ${colorStyles[color]}`}
			>
				<AnimatedCounter value={amount} />
			</motion.span>
		</motion.div>
	)
}
