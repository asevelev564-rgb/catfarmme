'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useGameStore } from '@/stores/gameStore'
import GameBackground from '@/components/GameBackground'
import { toast } from '@/components/ui/Toast'

const initialTasks = [
    { id: 1, title: 'Подпишись на канал', channel: '@kitten_news', reward: 50 },
    { id: 2, title: 'Поставь лайк посту', channel: '@crypto_cats', reward: 25 },
    { id: 3, title: 'Пригласи друга', channel: 'Реферал', reward: 100 },
    { id: 4, title: 'Подпишись на новости', channel: '@cat_empire', reward: 30 },
    { id: 5, title: 'Посмотри видео', channel: 'YouTube', reward: 20 }
]

export default function TasksPage() {
    const { coinsBalance, starsBalance, set } = useGameStore()
    const [tasks, setTasks] = useState(initialTasks)
    const [completedTasks, setCompletedTasks] = useState<number[]>([])
    const [verifying, setVerifying] = useState<number | null>(null)

    useEffect(() => {
        const saved = localStorage.getItem('completed_tasks')
        if (saved) {
            setCompletedTasks(JSON.parse(saved))
        }
    }, [])

    const saveCompleted = (taskId: number) => {
        const newCompleted = [...completedTasks, taskId]
        setCompletedTasks(newCompleted)
        localStorage.setItem('completed_tasks', JSON.stringify(newCompleted))
    }

    const handleVerify = (taskId: number) => {
        if (completedTasks.includes(taskId)) {
            toast('error', 'Задание уже выполнено!')
            return
        }
        
        setVerifying(taskId)
        
        setTimeout(() => {
            const task = initialTasks.find(t => t.id === taskId)
            if (task) {
                saveCompleted(taskId)
                set({ coinsBalance: coinsBalance + task.reward })
                toast('success', `Задание выполнено! +${task.reward} `)
            }
            setVerifying(null)
        }, 1500)
    }

    const isCompleted = (taskId: number) => completedTasks.includes(taskId)

    return (
        <GameBackground theme="home">
            <div className="p-4 pt-20 pb-28 relative z-10">
                <div className="bg-white/80 backdrop-blur rounded-2xl p-4 shadow-lg mb-4">
                    <h1 className="text-2xl font-bold text-purple-700">Задания 📊</h1>
                    <p className="text-purple-500 text-sm">Выполни каждое задание 1 раз!</p>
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
                    {tasks.map((task, index) => (
                        <motion.div
                            key={task.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="bg-white/90 backdrop-blur rounded-2xl p-4 shadow-lg"
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="font-bold text-purple-800">{task.title}</h3>
                                    <p className="text-xs text-purple-500">{task.channel}</p>
                                    <p className="text-sm font-bold text-green-600 mt-1">+{task.reward} 🪙</p>
                                </div>
                                {isCompleted(task.id) ? (
                                    <div className="px-4 py-2 bg-green-500 rounded-xl text-white font-bold">
                                        ✅ Готово
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => handleVerify(task.id)}
                                        disabled={verifying === task.id}
                                        className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl text-white font-bold"
                                    >
                                        {verifying === task.id ? <>⏳...</> : 'Проверить'}
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </GameBackground>
    )
}