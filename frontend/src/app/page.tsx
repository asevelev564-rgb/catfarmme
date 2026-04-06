'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '@/stores/gameStore'
import PixelCat from '@/components/PixelCat'
import GameBackground from '@/components/GameBackground'
import Link from 'next/link'

function generateUUID() {
	return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
		const r = Math.random() * 16 | 0
		const v = c === 'x' ? r : (r & 0x3 | 0x8)
		return v.toString(16)
	})
}

export default function HomePage() {
	const { 
		starsBalance, 
		coinsBalance, 
		totalEarned, 
		hourlyIncome, 
		totalKittens, 
		kittens,
		accumulateIncome,
		fetchKittens
	} = useGameStore()

	const [catState, setCatState] = useState<'idle' | 'happy' | 'sleep'>('idle')
	const [showBonus, setShowBonus] = useState(false)
	const [lastClaim, setLastClaim] = useState<Date | null>(null)

	useEffect(() => {
		fetchKittens()
		const interval = setInterval(() => {
			accumulateIncome()
		}, 1000)
		return () => clearInterval(interval)
	}, [])

	useEffect(() => {
		if (!lastClaim) return
		const timer = setTimeout(() => setCatState('idle'), 2000)
		return () => clearTimeout(timer)
	}, [lastClaim])

	const handleCatClick = () => {
		if (kittens.some(k => (k.accumulated_income || 0) > 0)) {
			setCatState('happy')
			setLastClaim(new Date())
		}
	}

	

	return (
		<GameBackground theme="home">
			<div className="p-4 pt-20 pb-28 relative z-10">
				{/* Header with Logo */}
				<motion.div 
					initial={{ opacity: 0, y: -20 }}
					animate={{ opacity: 1, y: 0 }}
					className="mb-6"
				>
					<div className="bg-white/95 backdrop-blur rounded-3xl p-4 shadow-xl border-2 border-purple-100">
						<div className="flex items-center justify-between">
							<div className="flex items-center gap-3">
								<div className="relative">
									<div className="bg-gradient-to-br from-yellow-300 to-orange-400 rounded-2xl p-2.5 shadow-lg">
										🐱
									</div>
									<motion.div
										animate={{ scale: [1, 1.2, 1] }}
										transition={{ repeat: Infinity, duration: 2 }}
										className="absolute -top-1 -right-1"
									>
										⭐
									</motion.div>
								</div>
								<div>
									<h1 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">
										Kitten Empire
									</h1>
									<p className="text-purple-500 text-sm font-medium">Разбогатей вместе с котиками! 💸</p>
								</div>
							</div>
							<div className="flex items-center gap-1">
								<Link href="/tasks">
									<motion.button
										whileHover={{ scale: 1.05 }}
										whileTap={{ scale: 0.95 }}
										className="bg-gradient-to-r from-green-400 to-emerald-500 text-white rounded-xl px-3 py-2 font-bold text-sm shadow-lg"
									>
										🎁
									</motion.button>
								</Link>
							</div>
						</div>
					</div>
				</motion.div>

				{/* Hero with Main Cat */}
				<motion.div 
					initial={{ opacity: 0, scale: 0.9 }}
					animate={{ opacity: 1, scale: 1 }}
					className="mb-6"
				>
					<div className="relative bg-gradient-to-r from-purple-500 via-pink-500 to-purple-500 rounded-3xl p-6 shadow-xl overflow-hidden">
						<div className="absolute inset-0 opacity-20">
							<div className="absolute top-4 left-4 animate-pulse">✨</div>
							<div className="absolute bottom-4 right-4 animate-pulse delay-100">✨</div>
							<div className="absolute top-1/2 right-1/4 animate-pulse delay-200">⭐</div>
						</div>
						
						<div className="relative flex items-center justify-center gap-4">
							<motion.button
								onClick={handleCatClick}
								whileHover={{ scale: 1.05 }}
								whileTap={{ scale: 0.95 }}
								className="relative"
							>
								<div className="bg-white/20 backdrop-blur rounded-3xl p-5 shadow-xl">
									<PixelCat 
										state={catState === 'happy' ? 'happy' : kittens.some(k => k.is_fed) ? 'idle' : 'sleep'} 
										size={80} 
										level={kittens[0]?.breed?.level || 1} 
									/>
								</div>
								<motion.div
									animate={{ scale: [1, 1.2, 1] }}
									transition={{ repeat: Infinity, duration: 1.5 }}
									className="absolute -top-2 -right-2"
								>
									🐱
								</motion.div>
							</motion.button>
							
							<div className="text-white">
								<h2 className="text-2xl font-black mb-1">
									{totalKittens > 0 ? 'Твой питомник' : 'Начни играть!'}
								</h2>
								<p className="text-white/80 text-sm font-medium">
									{totalKittens > 0 
										? <>🪙 +${hourlyIncome.toLocaleString()}/час</> 
										: 'Купи своего первого котика'}
								</p>
							</div>
						</div>
					</div>
				</motion.div>

				{/* Balance Cards - Prominent */}
				<motion.div 
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					className="grid grid-cols-2 gap-4 mb-6"
				>
					<motion.div 
						whileHover={{ scale: 1.02 }}
						className="bg-gradient-to-br from-amber-300 via-yellow-400 to-orange-400 rounded-2xl p-4 shadow-lg relative overflow-hidden"
					>
						<div className="absolute top-0 right-0 w-16 h-16 bg-white/10 rounded-full -translate-y-8 translate-x-8" />
						<div className="absolute bottom-0 left-0 w-12 h-12 bg-white/10 rounded-full translate-y-6 -translate-x-6" />
						<div className="relative">
							<div className="flex items-center gap-2 mb-1">
								⭐
								<span className="text-yellow-900/80 font-bold text-sm">Stars</span>
							</div>
							<p className="text-3xl font-black text-yellow-900">
								{starsBalance.toLocaleString()}
							</p>
							<p className="text-yellow-900/60 text-xs mt-1">валюта магазина</p>
						</div>
					</motion.div>
					
					<motion.div 
						whileHover={{ scale: 1.02 }}
						className="bg-gradient-to-br from-green-400 via-emerald-500 to-teal-500 rounded-2xl p-4 shadow-lg relative overflow-hidden"
					>
						<div className="absolute top-0 right-0 w-16 h-16 bg-white/10 rounded-full -translate-y-8 translate-x-8" />
						<div className="absolute bottom-0 left-0 w-12 h-12 bg-white/10 rounded-full translate-y-6 -translate-x-6" />
						<div className="relative">
							<div className="flex items-center gap-2 mb-1">
								🪙
								<span className="text-green-900/80 font-bold text-sm">Coins</span>
							</div>
							<p className="text-3xl font-black text-green-900">
								{Math.floor(coinsBalance).toLocaleString()}
							</p>
							<p className="text-green-900/60 text-xs mt-1">ежедневный доход</p>
						</div>
					</motion.div>
				</motion.div>

				{/* Daily Bonus Banner */}
				<AnimatePresence>
					{showBonus && (
						<motion.div
							initial={{ opacity: 0, height: 0 }}
							animate={{ opacity: 1, height: 'auto' }}
							exit={{ opacity: 0, height: 0 }}
							className="mb-6"
						>
							<div className="bg-gradient-to-r from-yellow-400 via-amber-500 to-yellow-400 rounded-2xl p-4 shadow-lg">
								<div className="flex items-center justify-between">
									<div className="flex items-center gap-3">
										🎁
										<div>
											<p className="text-yellow-900 font-bold">Ежедневный бонус!</p>
											<p className="text-yellow-800 text-sm">+50 Stars</p>
										</div>
									</div>
									<motion.button
										whileHover={{ scale: 1.05 }}
										whileTap={{ scale: 0.95 }}
										className="bg-yellow-500 text-yellow-900 font-bold px-4 py-2 rounded-xl shadow"
									>
										Забрать
									</motion.button>
								</div>
							</div>
						</motion.div>
					)}
				</AnimatePresence>

				{/* Quick Stats */}
				<motion.div 
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					className="bg-white/80 backdrop-blur rounded-2xl p-4 shadow-lg mb-6"
				>
					<div className="grid grid-cols-3 gap-4 text-center">
						<div className="bg-purple-50 rounded-xl p-3">
							🐱
							<p className="text-xl font-black text-purple-700">{totalKittens}</p>
							<p className="text-purple-400 text-xs">Котиков</p>
						</div>
						<div className="bg-green-50 rounded-xl p-3">
							📊
							<p className="text-xl font-black text-green-600">+{hourlyIncome}</p>
							<p className="text-green-400 text-xs">Доход/час</p>
						</div>
						<div className="bg-amber-50 rounded-xl p-3">
							💎
							<p className="text-xl font-black text-amber-600">
								{Math.floor(totalEarned).toLocaleString()}
							</p>
							<p className="text-amber-400 text-xs">Всего</p>
						</div>
					</div>
				</motion.div>

				{/* Your Cats */}
				{kittens.length > 0 && (
					<motion.div 
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						className="mb-6"
					>
						<h2 className="text-lg font-bold text-purple-800 mb-3 flex items-center gap-2">
							🐱 Твои котики
							<span className="bg-purple-200 text-purple-700 text-xs px-2 py-0.5 rounded-full font-bold">
								{kittens.length}
							</span>
						</h2>
						<div className="flex gap-3 overflow-x-auto pb-2">
							{kittens.map((kitten, index) => (
								<motion.div
									initial={{ opacity: 0, scale: 0.8 }}
									animate={{ opacity: 1, scale: 1 }}
									transition={{ delay: index * 0.1 }}
									whileHover={{ scale: 1.05 }}
									className="flex-shrink-0 bg-white rounded-2xl p-3 shadow-lg"
								>
									<div className="bg-gradient-to-br from-pink-100 to-purple-100 rounded-xl p-2">
										<PixelCat 
											state={kitten.is_fed ? 'idle' : 'sleep'} 
											size={48} 
											level={kitten.breed?.level || 1} 
										/>
									</div>
									<p className="text-center text-purple-700 text-xs mt-1 font-bold truncate w-16">
										{kitten.nickname || kitten.breed?.name}
									</p>
									<p className="text-center text-green-500 text-xs font-bold">
										+{kitten.income_per_hour}/ч
									</p>
								</motion.div>
							))}
						</div>
					</motion.div>
				)}

				{/* Quick Actions - Enhanced */}
				<motion.div 
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ delay: 0.3 }}
				>
					<h2 className="text-lg font-bold text-purple-800 mb-3">⚡ Меню</h2>
					<div className="grid grid-cols-2 gap-3">
						<Link href="/kennel" className="block">
							<motion.div
								whileHover={{ scale: 1.03, y: -2 }}
								whileTap={{ scale: 0.97 }}
								className="bg-gradient-to-r from-pink-400 to-rose-500 rounded-2xl p-4 shadow-lg hover:shadow-xl text-white text-center"
							>
								🏠
								<span className="font-bold">Питомник</span>
								<p className="text-white/70 text-xs mt-1">управление</p>
							</motion.div>
						</Link>
						<Link href="/shop" className="block">
							<motion.div
								whileHover={{ scale: 1.03, y: -2 }}
								whileTap={{ scale: 0.97 }}
								className="bg-gradient-to-r from-purple-400 to-pink-500 rounded-2xl p-4 shadow-lg hover:shadow-xl text-white text-center"
							>
								🛒
								<span className="font-bold">Магазин</span>
								<p className="text-white/70 text-xs mt-1">новые котики</p>
							</motion.div>
						</Link>
						<Link href="/tasks" className="block">
							<motion.div
								whileHover={{ scale: 1.03, y: -2 }}
								whileTap={{ scale: 0.97 }}
								className="bg-gradient-to-r from-green-400 to-emerald-500 rounded-2xl p-4 shadow-lg hover:shadow-xl text-white text-center"
							>
								📊
								<span className="font-bold">Задания</span>
								<p className="text-white/70 text-xs mt-1">заработай</p>
							</motion.div>
						</Link>
						<Link href="/balance" className="block">
							<motion.div
								whileHover={{ scale: 1.03, y: -2 }}
								whileTap={{ scale: 0.97 }}
								className="bg-gradient-to-r from-yellow-400 to-orange-500 rounded-2xl p-4 shadow-lg hover:shadow-xl text-white text-center"
							>
								💰
								<span className="font-bold">Баланс</span>
								<p className="text-white/70 text-xs mt-1">обмен</p>
							</motion.div>
						</Link>
					</div>
				</motion.div>
			</div>
		</GameBackground>
	)
}