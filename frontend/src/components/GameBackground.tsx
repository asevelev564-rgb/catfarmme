'use client'

import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'

interface GameBackgroundProps {
  children: React.ReactNode
  theme?: 'home' | 'kennel' | 'shop' | 'purple'
}

export default function GameBackground({ children, theme = 'home' }: GameBackgroundProps) {
  const [clouds, setClouds] = useState<{ id: number; x: number; speed: number }[]>([])

  useEffect(() => {
    const newClouds = Array.from({ length: 5 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      speed: 10 + Math.random() * 20
    }))
    setClouds(newClouds)
  }, [])

  const backgrounds = {
    home: (
      <div className="min-h-screen">
        <div className="fixed inset-0 bg-gradient-to-b from-sky-300 via-sky-200 to-sky-100" />
        
        <motion.div 
          className="fixed top-8 right-8 w-24 h-24 bg-yellow-300 rounded-full shadow-lg shadow-yellow-400"
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
        />
        
        {clouds.map((cloud) => (
          <motion.div
            key={cloud.id}
            className="fixed top-16 text-6xl opacity-80"
            initial={{ x: '-10%' }}
            animate={{ x: '110%' }}
            transition={{ repeat: Infinity, duration: cloud.speed, ease: 'linear' }}
            style={{ top: `${cloud.id * 15 + 10}%` }}
          >
            ☁️
          </motion.div>
        ))}
        
        <div className="fixed bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-green-400 to-green-300" />
        <div className="fixed bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-green-500/50 to-transparent" />
        
        <motion.div 
          className="fixed bottom-20 left-10 text-3xl"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          🌸
        </motion.div>
        <motion.div 
          className="fixed bottom-16 right-20 text-2xl"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 2.5, delay: 0.5 }}
        >
          🌼
        </motion.div>
        <div className="fixed bottom-24 left-1/3 text-2xl">🌷</div>
        
        {children}
      </div>
    ),
    
    kennel: (
      <div className="min-h-screen">
        <div className="fixed inset-0 bg-gradient-to-b from-amber-100 via-orange-50 to-rose-50" />
        
        <div className="fixed top-8 left-8 w-32 h-32 bg-blue-300 rounded-lg border-4 border-amber-700 overflow-hidden">
          <motion.div 
            className="absolute inset-0 bg-yellow-200"
            animate={{ opacity: [0.3, 0.5, 0.3] }}
            transition={{ repeat: Infinity, duration: 4 }}
          />
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-amber-700" />
          <div className="absolute top-0 bottom-0 left-1/2 w-1 bg-amber-700" />
        </div>
        
        <div className="fixed bottom-32 left-4 right-4 h-4 bg-amber-700 rounded-lg" />
        
        <div className="fixed bottom-20 left-10 text-3xl">🧶</div>
        <div className="fixed bottom-16 right-16 text-2xl">🐟</div>
        
        {children}
      </div>
    ),
    
    shop: (
      <div className="min-h-screen">
        <div className="fixed inset-0 bg-gradient-to-br from-purple-100 via-pink-50 to-yellow-50" />
        
        <div className="fixed top-10 left-10 text-4xl">🎀</div>
        <div className="fixed top-20 right-20 text-3xl">🎀</div>
        <div className="fixed bottom-32 left-20 text-3xl">✨</div>
        <div className="fixed bottom-40 right-10 text-2xl">⭐</div>
        
        <div className="fixed top-0 left-0 right-0 h-16 bg-gradient-to-b from-red-500 to-red-600">
          <div className="absolute inset-0 flex justify-around">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="w-4 h-16 bg-red-400 clip-triangle" />
            ))}
          </div>
        </div>
        
        {children}
      </div>
    ),
    
    purple: (
      <div className="min-h-screen">
        <div className="fixed inset-0 bg-gradient-to-b from-purple-300 via-purple-200 to-purple-100" />
        
        <motion.div 
          className="fixed top-8 right-8 w-24 h-24 bg-pink-300 rounded-full shadow-lg shadow-pink-400"
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
        />
        
        {clouds.map((cloud) => (
          <motion.div
            key={cloud.id}
            className="fixed top-16 text-6xl opacity-80"
            initial={{ x: '-10%' }}
            animate={{ x: '110%' }}
            transition={{ repeat: Infinity, duration: cloud.speed, ease: 'linear' }}
            style={{ top: `${cloud.id * 15 + 10}%` }}
          >
            ✨
          </motion.div>
        ))}
        
        <div className="fixed bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-purple-400 to-purple-300" />
        <div className="fixed bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-purple-500/50 to-transparent" />
        
        <motion.div 
          className="fixed bottom-20 left-10 text-3xl"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          💜
        </motion.div>
        <motion.div 
          className="fixed bottom-16 right-20 text-2xl"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 2.5, delay: 0.5 }}
        >
          💗
        </motion.div>
        <div className="fixed bottom-24 left-1/3 text-2xl">💕</div>
        
        {children}
      </div>
    )
  }

  return backgrounds[theme]
}