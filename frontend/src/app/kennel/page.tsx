'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useGameStore } from '@/stores/gameStore'
import PixelCat from '@/components/PixelCat'
import { toast } from '@/components/ui/Toast'
import GameBackground from '@/components/GameBackground'

export default function KennelPage() {
    const { 
        kittens, 
        feedKitten, 
        collectIncome, 
        hourlyIncome, 
        coinsBalance,
        starsBalance,
        accumulateIncome
    } = useGameStore()

    const [localKittens, setLocalKittens] = useState(kittens)

    useEffect(() => {
        const interval = setInterval(() => {
            accumulateIncome()
            setLocalKittens([...useGameStore.getState().kittens])
        }, 1000)
        return () => clearInterval(interval)
    }, [])

    useEffect(() => {
        setLocalKittens(kittens)
    }, [kittens])

    const handleFeed = (kittenId: number, incomePerHour: number) => {
        const feedCost = Math.ceil(incomePerHour * 9.6)
        
        if (coinsBalance < feedCost) {
            toast('error', 'Недостаточно Coins для корма!')
            return
        }
        
        feedKitten(kittenId, feedCost)
        toast('success', `Котик накормлен за ${feedCost} `)
    }

    const handleCollect = async (kittenId: number, accumulated: number) => {
        if (accumulated <= 0) {
            toast('error', 'Нечего собирать!')
            return
        }
        await collectIncome(kittenId)
        toast('success', `Собрано ${Math.floor(accumulated * 100) / 100} `)
    }

    const displayKittens = localKittens.length > 0 ? localKittens : [
        {
            id: 1,
            breed_id: 1,
            nickname: 'Васька',
            is_fed: true,
            fed_until: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
            breed: { id: 1, level: 1, name: 'Дворовый Васька', price_stars: 5, income_multiplier: 1.0 },
            income_per_hour: 1,
            accumulated_income: 0
        }
    ]

    return (
        <GameBackground theme="kennel">
            <div className="p-4 pt-20 pb-28 relative z-10">
                <div className="flex items-center justify-between bg-white/80 backdrop-blur rounded-2xl p-4 shadow-lg mb-4">
                    <div>
                        <h1 className="text-2xl font-bold text-purple-700">Питомник 🐱</h1>
                        <p className="text-purple-500 text-sm">Котиков: {displayKittens.length}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-green-600 text-xs">Доход/час</p>
                        <p className="text-xl font-bold text-green-600">+{hourlyIncome}</p>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-yellow-300/80 rounded-xl p-3 flex items-center gap-2">
                        ⭐
                        <span className="font-bold text-yellow-800">{starsBalance}</span>
                    </div>
                    <div className="bg-green-300/80 rounded-xl p-3 flex items-center gap-2">
                        🪙
                        <span className="font-bold text-green-800">{Math.floor(coinsBalance)}</span>
                    </div>
                </div>

                <div className="space-y-3">
                    {displayKittens.map((kitten, index) => {
                        const feedCost = Math.ceil((kitten.income_per_hour || 0) * 9.6)
                        const level = kitten.breed?.level || kitten.breed_id || 1
                        const accumulated = kitten.accumulated_income || 0
                        
                        return (
                            <motion.div
                                key={kitten.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.1 }}
                                className="bg-white/90 backdrop-blur rounded-2xl p-4 shadow-lg"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="bg-gradient-to-br from-pink-100 to-purple-100 rounded-xl p-2">
                                        <PixelCat 
                                            state={kitten.is_fed ? 'idle' : 'sleep'} 
                                            size={56} 
                                            level={level}
                                        />
                                    </div>
                                    
                                    <div className="flex-1">
                                        <h3 className="font-bold text-purple-800">
                                            {kitten.nickname || kitten.breed?.name || 'Котик'}
                                        </h3>
                                        <p className="text-xs text-purple-500">
                                            {kitten.is_fed ? <>✅ Накормлен</> : <>🍖 Голоден</>}
                                        </p>
                                        <p className="text-sm font-bold text-green-600">
                                            +{kitten.income_per_hour || 0}/час
                                        </p>
                                        {accumulated > 0 && (
                                            <p className="text-xs text-green-500">
                                                Накоплено: {Math.floor(accumulated * 100) / 100} 🪙
                                            </p>
                                        )}
                                    </div>
                                    
                                    <div className="flex flex-col gap-2">
                                        {/* Feed button - show when hungry, gray when fed */}
                                        {!kitten.is_fed ? (
                                            <button
                                                onClick={() => handleFeed(kitten.id, kitten.income_per_hour || 0)}
                                                className="px-3 py-2 bg-gradient-to-r from-pink-400 to-rose-500 rounded-lg text-white text-xs font-bold"
                                            >
                                                🍖 Кормить
                                                <span className="block text-[10px] opacity-80">-{feedCost} 🪙</span>
                                            </button>
                                        ) : (
                                            <button
                                                disabled
                                                className="px-3 py-2 bg-gray-300 rounded-lg text-gray-500 text-xs font-bold cursor-not-allowed"
                                            >
                                                ✅ Накормлен
                                            </button>
                                        )}
                                        <button
                                            onClick={() => handleCollect(kitten.id, accumulated)}
                                            className={`px-3 py-2 rounded-lg text-xs font-bold ${
                                                accumulated > 0 
                                                    ? 'bg-gradient-to-r from-green-400 to-emerald-500 text-white' 
                                                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                            }`}
                                            disabled={accumulated <= 0}
                                        >
                                            💰 Собрать
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        )
                    })}
                </div>

                {displayKittens.length === 0 && (
                    <div className="text-center py-16">
                        <PixelCat state="sleep" size={80} level={1} />
                        <p className="text-purple-600 mt-4 font-bold">Нет котиков 🐱</p>
                        <p className="text-purple-400">Купи в магазине!</p>
                    </div>
                )}
            </div>
        </GameBackground>
    )
}