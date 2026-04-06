'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from '@/components/ui/Toast'

interface ExchangeWidgetProps {
	coinsBalance: number
	onExchange: (amount: number, idempotencyKey?: string) => Promise<void>
	exchangeRate?: number
}

export default function ExchangeWidget({
	coinsBalance,
	onExchange,
	exchangeRate = 100
}: ExchangeWidgetProps) {
	const [amount, setAmount] = useState('')
	const [isLoading, setIsLoading] = useState(false)
	const [error, setError] = useState<string | null>(null)
	const [success, setSuccess] = useState(false)

	const parsedAmount = parseInt(amount) || 0
	const previewStars = Math.floor(parsedAmount / exchangeRate)
	const isValid = parsedAmount > 0 && parsedAmount <= coinsBalance && parsedAmount >= 100

	const generateIdempotencyKey = () => {
		return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
			const r = Math.random() * 16 | 0
			const v = c === 'x' ? r : (r & 0x3 | 0x8)
			return v.toString(16)
		})
	}

	const handleExchange = async () => {
		if (!isValid) return
		setIsLoading(true)
		setError(null)
		setSuccess(false)
		try {
			const idempotencyKey = generateIdempotencyKey()
			await onExchange(parsedAmount, idempotencyKey)
			setAmount('')
			setSuccess(true)
			toast('success', 'Обмен успешен! ')
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Ошибка обмена')
			toast('error', err instanceof Error ? err.message : 'Ошибка обмена')
		} finally {
			setIsLoading(false)
		}
	}

	return (
		<div className="bg-white/90 backdrop-blur rounded-2xl p-5 shadow-lg">
			<h3 className="text-purple-800 font-bold text-lg mb-4 text-center">
				💱 Обмен Coins → Stars
			</h3>

			<div className="bg-purple-50 rounded-xl p-3 mb-4">
				<div className="flex items-center justify-between text-sm">
					<span className="text-purple-600">Курс обмена</span>
					<span className="text-purple-800 font-bold">
						{exchangeRate} 🪙 = 1 ⭐
					</span>
				</div>
			</div>

			<div className="mb-4">
				<label className="text-purple-600 text-xs mb-1.5 block">Количество Coins</label>
				<input
					type="number"
					value={amount}
					onChange={(e) => {
						setAmount(e.target.value)
						setError(null)
						setSuccess(false)
					}}
					placeholder="Введите количество"
					min={0}
					max={coinsBalance}
					className="w-full bg-purple-50 border-2 border-purple-200 rounded-xl px-4 py-3 text-purple-800 placeholder-purple-400 focus:outline-none focus:border-purple-400 transition-colors"
				/>
				<button
					onClick={() => setAmount(coinsBalance.toString())}
					className="text-purple-600 text-xs mt-1.5 hover:underline"
				>
					Max: {coinsBalance.toLocaleString()}
				</button>
			</div>

			{error && (
				<motion.div
					initial={{ height: 0, opacity: 0 }}
					animate={{ height: 'auto', opacity: 1 }}
					className="bg-red-50 border-2 border-red-200 rounded-xl p-3 mb-4"
				>
					<div className="flex items-center gap-2 text-sm text-red-600">
						<span>⚠️</span>
						<span>{error}</span>
					</div>
				</motion.div>
			)}

			{success && (
				<motion.div
					initial={{ height: 0, opacity: 0 }}
					animate={{ height: 'auto', opacity: 1 }}
					className="bg-green-50 border-2 border-green-200 rounded-xl p-3 mb-4"
				>
					<div className="flex items-center gap-2 text-sm text-green-600">
						✅
						<span>Обмен успешно выполнен!</span>
					</div>
				</motion.div>
			)}

			{parsedAmount > 0 && !error && (
				<motion.div
					initial={{ height: 0, opacity: 0 }}
					animate={{ height: 'auto', opacity: 1 }}
					className="bg-green-50 border-2 border-green-200 rounded-xl p-3 mb-4"
				>
					<div className="flex items-center justify-between text-sm">
						<span className="text-green-700">Вы получите</span>
						<span className="text-green-700 font-bold text-lg">
							⭐ {previewStars.toLocaleString()} Stars
						</span>
					</div>
				</motion.div>
			)}

			<button
				onClick={handleExchange}
				disabled={!isValid || isLoading}
				className={`w-full py-3 rounded-xl font-bold text-white transition-all active:scale-95 ${
					isValid && !isLoading
						? 'bg-gradient-to-r from-green-400 to-emerald-500 shadow-lg hover:shadow-xl'
						: 'bg-gray-300 cursor-not-allowed'
				}`}
			>
				{isLoading ? <>⏳ Обмен...</> : <>💱 Обменять</>}
			</button>
		</div>
	)
}