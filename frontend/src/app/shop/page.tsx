'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '@/stores/gameStore'
import PixelCat from '@/components/PixelCat'
import { toast } from '@/components/ui/Toast'
import GameBackground from '@/components/GameBackground'

export default function ShopPage() {
	const { breeds, starsBalance, fetchShop, buyKitten, kittens: storeKittens } = useGameStore()
	const [buyingId, setBuyingId] = useState<number | null>(null)
	const [justBought, setJustBought] = useState<number | null>(null)

	useEffect(() => {
		fetchShop()
	}, [fetchShop])

	const handleBuy = async (breedId: number) => {
		setBuyingId(breedId)
		try {
			await buyKitten(breedId)
			setJustBought(breedId)
			toast('success', 'Котик успешно куплен! ')
			setTimeout(() => setJustBought(null), 1500)
		} catch (err) {
			toast('error', 'Не удалось купить котика')
		} finally {
			setBuyingId(null)
		}
	}

	const availableBreeds = breeds.sort((a, b) => a.level - b.level)
	const ownedBreedIds = new Set(storeKittens.map(k => k.breed_id))

	return (
		<GameBackground theme="shop">
			<div className="p-4 pt-20 pb-28 relative z-10">
				<motion.div
					initial={{ opacity: 0, y: -20 }}
					animate={{ opacity: 1, y: 0 }}
					className="mb-6"
				>
					<div className="flex items-center justify-between bg-white/80 backdrop-blur rounded-2xl p-4 shadow-lg">
						<div>
							<h1 className="text-2xl font-bold text-purple-700">Магазин 🛒</h1>
							<p className="text-purple-500 text-sm">Выбери себе котика</p>
						</div>
						<div className="flex items-center gap-2 bg-yellow-100 px-4 py-2 rounded-xl">
							⭐
							<span className="text-xl font-bold text-yellow-700">{starsBalance}</span>
						</div>
					</div>
				</motion.div>

				<AnimatePresence>
					{justBought && (
						<motion.div
							initial={{ opacity: 0, scale: 0.5 }}
							animate={{ opacity: 1, scale: 1 }}
							exit={{ opacity: 0, scale: 0.5 }}
							className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none"
						>
							<div className="bg-white rounded-3xl p-8 shadow-2xl">
								<PixelCat state="happy" size={120} level={justBought} />
								<p className="text-center text-purple-700 font-bold mt-4">Поздравляем! 🎁</p>
							</div>
						</motion.div>
					)}
				</AnimatePresence>

				<div className="grid grid-cols-2 gap-4">
					{availableBreeds.map((breed, index) => {
						const isOwned = ownedBreedIds.has(breed.id)
						return (
							<motion.div
							key={breed.id}
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: index * 0.05 }}
							className={`bg-white/90 backdrop-blur rounded-2xl p-4 shadow-lg hover:shadow-xl transition-shadow ${
								starsBalance < breed.price_stars ? 'opacity-60' : ''
							}`}
						>
							<div className="flex justify-center mb-3 -mt-8">
								<div className="bg-gradient-to-b from-yellow-100 to-pink-100 rounded-full p-2">
									<PixelCat state="idle" size={72} level={breed.level} />
								</div>
							</div>
							<h3 className="font-bold text-purple-800 text-center text-sm mb-1">{breed.name}</h3>
							<p className="text-center text-purple-500 text-xs mb-2">Уровень {breed.level}</p>
							<div className="flex justify-center items-center gap-2 mb-3">
								⭐ <span className="text-yellow-600 font-bold">{breed.price_stars}</span>
								<span className="text-green-500 text-xs">+{breed.income_multiplier}/час</span>
							</div>
							{breed.special_ability && (
								<p className="text-center text-pink-500 text-xs mb-2">✨ {breed.special_ability}</p>
							)}
							<button
								onClick={() => handleBuy(breed.id)}
								disabled={starsBalance < breed.price_stars || buyingId === breed.id || isOwned}
								className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl text-white font-bold hover:from-purple-600 hover:to-pink-600 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed transition-all active:scale-95 shadow-md"
							>
								{isOwned ? <>✅ Уже есть</> : buyingId === breed.id ? <>⏳ Покупка...</> : <>🛒 Купить</>}
							</button>
						</motion.div>
					)})}
				</div>

				{breeds.length === 0 && (
					<div className="flex flex-col items-center justify-center py-20">
						<PixelCat state="sleep" size={64} level={1} />
						<p className="text-purple-600 mt-4">Загрузка магазина...</p>
					</div>
				)}
			</div>
		</GameBackground>
	)
}