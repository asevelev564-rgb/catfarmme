'use client'

import { motion } from 'framer-motion'
import type { Kitten } from '@/types'
import Card from './ui/Card'
import Button from './ui/Button'

interface KittenCardProps {
	kitten: Kitten
	onFeed: (id: number) => void
	onCollect: (id: number) => void
	index: number
}

export default function KittenCard({ kitten, onFeed, onCollect, index }: KittenCardProps) {
	const canCollect = kitten.accumulated_income > 0

	return (
		<motion.div
			initial={{ opacity: 0, y: 30 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ delay: index * 0.08, type: 'spring', damping: 20 }}
		>
			<Card className='p-4 relative overflow-hidden'>
				{kitten.breed.special_ability && (
					<div className='absolute top-2 right-2 bg-neon-purple/20 border border-neon-purple/50 rounded-full px-2 py-0.5'>
						<span className='text-[10px] text-neon-purple font-medium'>
							{kitten.breed.special_ability}
						</span>
					</div>
				)}

				<div className='flex items-start gap-3 mb-3'>
					<div className='w-14 h-14 rounded-xl bg-dark-surface flex items-center justify-center text-2xl border border-white/5'>
						🐱
					</div>
					<div className='flex-1 min-w-0'>
						<h3 className='text-white font-bold text-sm truncate'>
							{kitten.nickname || kitten.breed.name}
						</h3>
						<p className='text-gray-400 text-xs'>{kitten.breed.name}</p>
						<div className='flex items-center gap-2 mt-1'>
							<span className='text-neon-cyan text-xs font-medium'>
								+{kitten.income_per_hour.toLocaleString()}/hr
							</span>
							<span
								className={`w-2 h-2 rounded-full ${kitten.is_fed ? 'bg-neon-green' : 'bg-neon-pink'}`}
							/>
						</div>
					</div>
				</div>

				{kitten.accumulated_income > 0 && (
					<div className='bg-neon-green/10 border border-neon-green/30 rounded-lg px-3 py-2 mb-3'>
						<span className='text-neon-green text-xs font-medium'>
							Ready: +{kitten.accumulated_income.toLocaleString()} coins
						</span>
					</div>
				)}

				<div className='flex gap-2'>
					<Button
						size='sm'
						variant={kitten.is_fed ? 'ghost' : 'secondary'}
						onClick={() => onFeed(kitten.id)}
						disabled={kitten.is_fed}
						className='flex-1'
					>
						{kitten.is_fed ? 'Fed ✓' : 'Feed 🍖'}
					</Button>
					<Button
						size='sm'
						variant='primary'
						onClick={() => onCollect(kitten.id)}
						disabled={!canCollect}
						className='flex-1'
					>
						Collect 💎
					</Button>
				</div>
			</Card>
		</motion.div>
	)
}
