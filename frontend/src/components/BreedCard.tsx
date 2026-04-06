'use client'

import { motion } from 'framer-motion'
import type { Breed } from '@/types'
import Card from './ui/Card'
import Button from './ui/Button'

interface BreedCardProps {
	breed: Breed
	userStars: number
	onBuy: (breedId: number) => void
	isLoading?: boolean
	index: number
}

export default function BreedCard({
	breed,
	userStars,
	onBuy,
	isLoading,
	index
}: BreedCardProps) {
	const canAfford = userStars >= breed.price_stars
	const isLocked = !breed.is_available

	return (
		<motion.div
			initial={{ opacity: 0, y: 30 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ delay: index * 0.05, type: 'spring', damping: 20 }}
		>
			<Card
				className={`p-4 relative overflow-hidden ${isLocked ? 'opacity-60' : ''}`}
				neonBorder={isLocked ? 'none' : 'purple'}
			>
				{isLocked && (
					<div className='absolute inset-0 bg-dark-bg/40 backdrop-blur-[2px] z-10 flex flex-col items-center justify-center gap-2'>
						<span className='text-3xl'>🔒</span>
						{breed.unlock_requirement && (
							<span className='text-xs text-gray-400 text-center px-4'>
								{breed.unlock_requirement}
							</span>
						)}
					</div>
				)}

				<div className='flex items-start gap-3 mb-3'>
					<div className='w-14 h-14 rounded-xl bg-dark-surface flex items-center justify-center text-2xl border border-white/5'>
						🐱
					</div>
					<div className='flex-1'>
						<div className='flex items-center gap-2'>
							<h3 className='text-white font-bold text-sm'>{breed.name}</h3>
							<span className='bg-neon-purple/20 text-neon-purple text-[10px] font-bold px-1.5 py-0.5 rounded'>
								Lv.{breed.level}
							</span>
						</div>
						<p className='text-neon-cyan text-xs font-medium mt-1'>
							x{breed.income_multiplier} income
						</p>
					</div>
				</div>

				{breed.special_ability && (
					<div className='bg-neon-purple/10 border border-neon-purple/30 rounded-lg px-3 py-2 mb-3'>
						<p className='text-neon-purple text-xs'>
							⚡ {breed.special_ability}
						</p>
					</div>
				)}

				<div className='flex items-center justify-between'>
					<div className='flex items-center gap-1'>
						<span className='text-yellow-400'>⭐</span>
						<span className='text-white font-bold text-sm'>
							{breed.price_stars.toLocaleString()}
						</span>
					</div>
					{!isLocked && (
						<Button
							size='sm'
							variant={canAfford ? 'primary' : 'ghost'}
							onClick={() => onBuy(breed.id)}
							disabled={!canAfford || isLoading}
							isLoading={isLoading}
						>
							{canAfford ? 'Buy' : 'Need more ⭐'}
						</Button>
					)}
				</div>
			</Card>
		</motion.div>
	)
}
