'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useGameStore } from '@/stores/gameStore'
import BalanceCard from '@/components/BalanceCard'
import ExchangeWidget from '@/components/ExchangeWidget'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { toast } from '@/components/ui/Toast'
import GameBackground from '@/components/GameBackground'

const typeIcons: Record<string, string> = {
	buy: '🐱',
	feed: '🍖',
	collect: '💎',
	exchange: '💱',
	ad_reward: '📺',
	withdraw: '💸'
}

const typeColors: Record<string, string> = {
	buy: 'text-pink-500',
	feed: 'text-purple-500',
	collect: 'text-green-500',
	exchange: 'text-cyan-500',
	ad_reward: 'text-green-500',
	withdraw: 'text-cyan-500'
}

export default function BalancePage() {
	const {
		starsBalance,
		coinsBalance,
		totalEarned,
		hourlyIncome,
		transactions,
		transactionsPage,
		transactionsPages,
		fetchTransactions,
		exchangeCoins
	} = useGameStore()
	const [page, setPage] = useState(1)

	useEffect(() => {
		fetchTransactions(page)
	}, [fetchTransactions, page])

	const handleExchange = async (amount: number, idempotencyKey?: string) => {
		try {
			await exchangeCoins(amount, idempotencyKey)
			toast('success', 'Обмен успешен! ')
		} catch (err) {
			const message = err instanceof Error ? err.message : 'Ошибка обмена'
			toast('error', message)
		}
	}

	return (
		<GameBackground theme="purple">
			<div className="p-4 pt-20 pb-28 relative z-10">
				<motion.div
					initial={{ opacity: 0, y: -20 }}
					animate={{ opacity: 1, y: 0 }}
					className="mb-6"
				>
					<div className="flex items-center justify-between">
						<div>
							<h1 className="text-2xl font-bold text-purple-800">Баланс</h1>
							<p className="text-purple-600">Управление доходами</p>
						</div>
						<div className="bg-white/80 rounded-2xl p-3 shadow-lg">
							💰
						</div>
					</div>
				</motion.div>

				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ delay: 0.1 }}
					className="grid grid-cols-2 gap-4 mb-6"
				>
					<BalanceCard label='Stars' amount={starsBalance} icon={<span>⭐</span>} color='yellow' />
					<BalanceCard label='Coins' amount={coinsBalance} icon={<span>🪙</span>} color='green' />
				</motion.div>

				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ delay: 0.15 }}
					className="mb-6"
				>
					<Card className="p-4 grid grid-cols-2 gap-4">
						<div className="text-center">
							<p className="text-green-600 text-lg font-bold">
								{hourlyIncome.toLocaleString()}
							</p>
							<p className="text-purple-500 text-xs">Доход/час</p>
						</div>
						<div className="text-center">
							<p className="text-purple-600 text-lg font-bold">
								{totalEarned.toLocaleString()}
							</p>
							<p className="text-purple-500 text-xs">Всего заработано</p>
						</div>
					</Card>
				</motion.div>

				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ delay: 0.2 }}
					className="mb-6"
				>
					<ExchangeWidget
						coinsBalance={coinsBalance}
						onExchange={handleExchange}
						exchangeRate={100}
					/>
				</motion.div>

				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ delay: 0.25 }}
				>
					<h2 className="text-lg font-bold text-purple-800 mb-3">Транзакции</h2>

					<div className="flex flex-col gap-2 mb-4">
						{transactions.map((tx, index) => (
							<motion.div
								key={tx.id}
								initial={{ opacity: 0, x: -20 }}
								animate={{ opacity: 1, x: 0 }}
								transition={{ delay: index * 0.05 }}
								className="bg-white/80 backdrop-blur rounded-xl p-3 flex items-center gap-3 shadow-md"
							>
								<div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
									{typeIcons[tx.type] || '🐱'}
								</div>
								<div className="flex-1 min-w-0">
									<p className="text-purple-800 text-sm font-medium truncate">
										{tx.description}
									</p>
									<p className="text-purple-500 text-xs">
										{new Date(tx.created_at).toLocaleString()}
									</p>
								</div>
								<div className="text-right">
									{tx.amount_stars !== 0 && (
										<p className={`text-sm font-bold ${tx.amount_stars > 0 ? 'text-yellow-600' : 'text-pink-500'}`}>
											{tx.amount_stars > 0 ? '+' : ''}{tx.amount_stars} ⭐
										</p>
									)}
									{tx.amount_coins !== 0 && (
										<p className={`text-sm font-bold ${tx.amount_coins > 0 ? 'text-green-600' : 'text-pink-500'}`}>
											{tx.amount_coins > 0 ? '+' : ''}{tx.amount_coins} 🪙
										</p>
									)}
								</div>
							</motion.div>
						))}
					</div>

					{transactions.length === 0 && (
						<div className="text-center py-8 bg-white/50 rounded-2xl">
							<p className="text-purple-500 text-sm">Пока нет транзакций</p>
						</div>
					)}

					{transactionsPages > 1 && (
						<div className="flex items-center justify-center gap-2 mt-4">
							<Button
								size='sm'
								variant='secondary'
								onClick={() => setPage(p => Math.max(1, p - 1))}
								disabled={page === 1}
								className="bg-purple-200 text-purple-800 hover:bg-purple-300"
							>
								← Назад
							</Button>
							<span className="text-purple-600 text-sm">
								{page}/{transactionsPages}
							</span>
							<Button
								size='sm'
								variant='secondary'
								onClick={() => setPage(p => Math.min(transactionsPages, p + 1))}
								disabled={page === transactionsPages}
								className="bg-purple-200 text-purple-800 hover:bg-purple-300"
							>
								Далее →
							</Button>
						</div>
					)}
				</motion.div>
			</div>
		</GameBackground>
	)
}