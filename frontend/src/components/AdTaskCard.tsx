'use client'

import { motion } from 'framer-motion'
import type { AdTask } from '@/types'
import Card from './ui/Card'
import Button from './ui/Button'

interface AdTaskCardProps {
	task: AdTask
	onSubscribe: (url: string) => void
	onVerify: (taskId: number) => void
	onClaim: (taskId: number) => void
	index: number
}

const statusConfig = {
	pending: {
		label: 'Not started',
		step: 1,
		color: 'text-gray-400',
		bgColor: 'bg-gray-400/10'
	},
	subscribed: {
		label: 'Subscribed',
		step: 2,
		color: 'text-neon-cyan',
		bgColor: 'bg-neon-cyan/10'
	},
	verified: {
		label: 'Verified',
		step: 3,
		color: 'text-neon-green',
		bgColor: 'bg-neon-green/10'
	},
	claimed: {
		label: 'Claimed',
		step: 4,
		color: 'text-neon-green',
		bgColor: 'bg-neon-green/10'
	}
}

export default function AdTaskCard({
	task,
	onSubscribe,
	onVerify,
	onClaim,
	index
}: AdTaskCardProps) {
	const config = statusConfig[task.status]
	const isClaimed = task.status === 'claimed'

	return (
		<motion.div
			initial={{ opacity: 0, x: -20 }}
			animate={{ opacity: 1, x: 0 }}
			transition={{ delay: index * 0.08 }}
		>
			<Card
				className={`p-4 ${isClaimed ? 'opacity-60' : ''}`}
				neonBorder={task.status === 'verified' ? 'green' : 'none'}
			>
				<div className='flex items-start gap-3 mb-3'>
					<div className='w-12 h-12 rounded-xl bg-dark-surface flex items-center justify-center text-xl border border-white/5'>
						📢
					</div>
					<div className='flex-1'>
						<h3 className='text-white font-bold text-sm'>{task.channel_name}</h3>
						<div className='flex items-center gap-2 mt-1'>
							<span className='text-neon-green text-xs font-medium'>
								+{task.reward_amount.toLocaleString()} coins
							</span>
							<span className={`text-[10px] font-medium ${config.color}`}>
								{config.label}
							</span>
						</div>
					</div>
				</div>

				<div className='flex items-center gap-1.5 mb-3'>
					{[1, 2, 3].map((step) => (
						<div key={step} className='flex items-center gap-1.5'>
							<div
								className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border ${
									step <= config.step
										? 'bg-neon-cyan/20 border-neon-cyan text-neon-cyan'
										: 'bg-dark-surface border-white/10 text-gray-600'
								}`}
							>
								{step <= config.step - 1 ? '✓' : step}
							</div>
							{step < 3 && (
								<div
									className={`w-6 h-0.5 ${
										step < config.step ? 'bg-neon-cyan' : 'bg-white/10'
									}`}
								/>
							)}
						</div>
					))}
				</div>

				{!isClaimed && (
					<div className='flex gap-2'>
						{task.status === 'pending' && (
							<Button
								size='sm'
								variant='primary'
								onClick={() => onSubscribe(task.channel_url)}
								className='flex-1'
							>
								Subscribe →
							</Button>
						)}
						{task.status === 'subscribed' && (
							<Button
								size='sm'
								variant='secondary'
								onClick={() => onVerify(task.id)}
								className='flex-1'
							>
								Verify ✓
							</Button>
						)}
						{task.status === 'verified' && (
							<Button
								size='sm'
								variant='primary'
								onClick={() => onClaim(task.id)}
								className='flex-1'
							>
								Claim Reward 🎉
							</Button>
						)}
					</div>
				)}

				{isClaimed && (
					<div className='text-center text-neon-green text-xs font-medium py-2'>
						✓ Reward claimed
					</div>
				)}
			</Card>
		</motion.div>
	)
}
